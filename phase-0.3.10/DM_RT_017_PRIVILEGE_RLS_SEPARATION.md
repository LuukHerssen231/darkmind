# DM-RT-017 — Privilege vs RLS Verification Before Remediation

Дата: 2026-12-04 · Метод: runtime-измерения в изолированной тестовой БД (`docker-compose.test.yml`), только диагностика.
Исправления исходников: **не выполнялись**. Гипотеза DM-RT-016 (нехватка GRANT для `darkmind_identity_owner`) **опровергнута**.

---

## 0. Исправление вывода DM-RT-016

Вывод DM-RT-016 о «отсутствии GRANT для `darkmind_identity_owner` на `darkmind.operations`» **неверен** и основывался
на предположении, а не на измерении. Фактически `register_operation()` принадлежит `darkmind_function_owner`
(подтверждено `pg_proc` ниже), базовые права внутри SECURITY DEFINER проверяются по владельцу функции, и у
`darkmind_function_owner` все нужные права есть. Реальная причина падения тестов 1 и 2 — **RLS WITH CHECK из-за
очистки GUC `darkmind.actor_context` после COMMIT** (доказано живым воспроизведением, раздел 4).

---

## 1. Реальные владельцы функций (pg_proc, живые измерения)

| Функция | Владелец (proowner) | SECDEF | EXECUTE выдан |
|---|---|---|---|
| `register_operation(uuid,uuid,uuid,char,char,text,text,text)` | **darkmind_function_owner** | t | darkmind_app, darkmind_worker |
| `claim_operation(uuid,text,integer)` | darkmind_function_owner | t | darkmind_worker |
| `finalize_operation(...)` | darkmind_function_owner | t | darkmind_worker |
| `requeue_operation(uuid,boolean)` | darkmind_function_owner | t | darkmind_worker |
| `write_audit_event(...)` | darkmind_function_owner | t | darkmind_app, darkmind_worker |
| `current_user_id()` | darkmind_identity_owner | t | app, worker, admin, function_owner |

Категория: **RUNTIME** (прямой замер `pg_proc`, не из старых отчётов).

Тело `register_operation()` **не вызывает `current_user_id()` напрямую** — изоляция целиком через RLS-политики.
`current_user_id()` вызывается по имени только в `write_audit_event()` (миграция 003, строка 428).

### Фактический `current_user` внутри вызова (живое подтверждение)

Трейс вложенного вызова `current_user_id()` (SECURITY DEFINER) из соединения приложения:

```
step=entry, sess_user=darkmind_runtime_login, curr_user=darkmind_identity_owner
step=hmac_result, message=test-v1|<user_id>|1796377722|darkmind_runtime_login, match=t
step=success
```

То есть: `session_user` = логин-роль (`darkmind_runtime_login`), `current_user` внутри SECDEF = владелец функции —
соответствует документации PostgreSQL 17 (https://www.postgresql.org/docs/17/functions-info.html).
Для `register_operation()` по тем же правилам `current_user` внутри = `darkmind_function_owner`.

---

## 2. Матрица привилегий (has_table_privilege, живой замер)

| Роль \ Таблица | operations S/I/U/D | idempotency_keys S/I/U/D | projects S/I/U/D | identity_context_keys S/I/U/D | audit_log S/I/U/D |
|---|---|---|---|---|---|
| darkmind_function_owner | t t t f | t t t f | t f f f | f f f f | t t f f |
| darkmind_identity_owner | f f f f | f f f f | f f f f | **t t t t** (владелец) | f f f f |
| darkmind_runtime_login | t f f f | t f f f | t t t f | f f f f | f f f f |
| darkmind_app | t f f f | t f f f | t t t f | f f f f | f f f f |

Владельцы таблиц (`pg_class.relowner`): `operations`, `idempotency_keys`, `projects`, `audit_log` → `darkmind_owner`;
`identity_context_keys` → `darkmind_identity_owner`.

Членство ролей (`pg_auth_members`): единственная запись — `darkmind_runtime_login` ∈ `darkmind_app` (без admin option).

RLS-флаги: все пять таблиц — `relrowsecurity = t`, `relforcerowsecurity = t` (кроме `identity_context_keys`: RLS off —
доступ только через владение и точечные GRANT INSERT provisioner'у).

**Ключевые выводы из матрицы:**
- `darkmind_function_owner` имеет INSERT/UPDATE/SELECT на `operations` и `idempotency_keys` → базовый ACL внутри
  SECURITY DEFINER **удовлетворён**. Гипотеза «не хватает GRANT» опровергнута.
- `darkmind_identity_owner` действительно не имеет прав на `operations` — но это **нерелевантно**: роль не участвует
  в пути выполнения `register_operation()` (см. раздел 4, ответ на вопрос DM-RT-017 §4).
- `darkmind_app` не имеет **никаких** прав на `audit_log` → падение теста 3 (см. раздел 5).

---

## 3. Точная ошибка падающего теста: ACL vs RLS

Живое воспроизведение точной последовательности теста
`test_multiple_attempts_reuse_one_operation_and_enforce_composite_fk` (tests/test_operations.py:22–48):

| Шаг | Действие | Результат |
|---|---|---|
| 1 | `set_actor(app, u1)` → INSERT task → register#1 → register#2 | успех: `replayed=False`, затем `replayed=True` — HMAC и identity полностью работоспособны |
| 2 | `app_conn.commit()` | **`current_setting('darkmind.actor_context', true)` → `''` (пустая строка)** |
| 3 | register#3 (тот же ключ, другой payload) | **sqlstate=42501**, `new row violates row-level security policy for table "operations"`, constraint=NULL, context: `SQL statement "INSERT INTO darkmind.operations(...) ON CONFLICT (project_id,caller_idempotency_key) DO NOTHING RETURNING ..." / PL/pgSQL function darkmind.register_operation(...) line 12` |
| 4 | rollback → `set_actor` заново → register#4 (тот же ключ, другой payload) | **sqlstate=23505** `idempotency key reused with different request fingerprint` — ровно то, что ожидает тест (`pytest.raises(UniqueViolation)`) |
| 5 | register#5 с новым ключом без восстановления контекста (после rollback) | снова 42501 RLS — механизм воспроизводится на каждом новом транзакции без GUC |

**Отклонённый SQL** (контекст ошибки, дословно):
```sql
INSERT INTO darkmind.operations(project_id,task_id,task_step_id,caller_idempotency_key,
    request_fingerprint,tool_name,tool_version,tool_schema_version,status)
VALUES (p_project_id,p_task_id,p_task_step_id,p_idempotency_key,p_request_fingerprint,p_tool_name,p_tool_version,p_tool_schema_version,'CREATED')
ON CONFLICT (project_id,caller_idempotency_key) DO NOTHING
RETURNING darkmind.operations.operation_id
```
— `darkmind.register_operation()` line 12.

**Применимая RLS-политика** (`pg_policy`, живой замер):
- `operations_owner`, polcmd `*` (ALL), роли: `darkmind_app, darkmind_worker, darkmind_function_owner`
- `WITH CHECK`: `EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id = operations.project_id AND p.owner_id = darkmind.current_user_id())`
- Внутри SECDEF `current_user` = `darkmind_function_owner` → политика применима; при пустом GUC
  `current_user_id()` возвращает NULL → предикат не TRUE → **WITH CHECK отвергает строку**.

### Ответ на вопрос §3: что именно отклоняет операцию

**B. RLS `WITH CHECK`.** Не A (базовые права владельца функции есть — матрица §2), не C (`current_user_id()` не
обращается к `operations`/`projects`; читает только `identity_context_keys`, которой владеет `darkmind_identity_owner`).

### Контроль: три ошибки SQLSTATE 42501 — три разных механизма

| Проба | SQLSTATE | Сообщение | Механизм |
|---|---|---|---|
| register#3 через SECDEF (GUC пуст после commit) | 42501 | `new row violates row-level security policy for table "operations"` | **RLS WITH CHECK** |
| `SELECT count(*) FROM audit_log` от имени app | 42501 | `permission denied for table audit_log` | **ACL**: нет базового GRANT |
| Прямой `INSERT INTO operations` от имени app (мимо функции) | 42501 | `permission denied for table operations` | **ACL**: app имеет только SELECT |

Текст ошибки надёжно различает механизмы: «violates row-level security policy» = RLS; «permission denied for table» = ACL.

---

## 4. Ответ на особый вопрос §4 (перенос прав между ролями)

> Если `register_operation()` принадлежит `darkmind_function_owner`, объяснить, почему предлагается выдавать права на
> `operations` роли `darkmind_identity_owner`.

Предложение DM-RT-016 было **ошибочным** — прав на `operations` роли `darkmind_identity_owner` выдавать **не нужно**:
1. Роль не фигурирует в пути выполнения: `register_operation()` исполняется как её владелец
   `darkmind_function_owner` (SECDEF), чьи права на `operations`/`idempotency_keys` полны (матрица §2).
2. RLS-политики ссылаются на `current_user_id()` **по OID** (замер дерева политики: `:funcid 17152` =
   `darkmind.current_user_id()`); владелец этой функции — `darkmind_identity_owner`, и она читает только
   `identity_context_keys`, которой владеет и на которую имеет полные права.
3. Выдача INSERT/SELECT на `operations` роли `darkmind_identity_owner` расширила бы поверхность атаки без какого-либо
   эффекта на тесты. Права одной роли на другую не переносятся.

Отдельно проверено право `darkmind_identity_owner` на таблицу ключей: владелец `identity_context_keys`, полные права
(t/t/t/t), SELECT/INSERT другим ролям не выданы (кроме точечного INSERT-гранта provisioner'у в миграции 002).

---

## 5. Отдельный вывод по audit_log (тест 3)

- Политика `audit_user_events` (`FOR SELECT TO darkmind_app, darkmind_worker, darkmind_admin USING (user_id = current_user_id())`)
  существует, но **недостижима для app/worker**: у обеих ролей нет базового SELECT на `audit_log`
  (миграция 002, строки 165–166 выдают SELECT только `darkmind_admin` и `darkmind_function_owner`).
- Живой замер от имени runtime-логина: 42501 `permission denied for table audit_log` — отказ на этапе базового ACL,
  до проверки RLS. `has_table_privilege('darkmind_app','darkmind.audit_log','SELECT') = f`.
- Оценка достаточности RLS: сам предикат `user_id = current_user_id()` безопасен (изоляция по пользователю), но
  безопасность здесь не исчерпывается политикой: без базового GRANT политика мертва, а с GRANT'ом — останется
  единственным барьером. Минимальная рекомендация (без реализации): `GRANT SELECT ON darkmind.audit_log TO darkmind_app, darkmind_worker;`
  — политика `audit_user_events` при этом продолжает ограничивать видимость строк своим user_id.

---

## 6. Минимальные рекомендации (БЕЗ реализации, миграция 005 не создаётся)

1. **Тесты 1 и 2** (категория RUNTIME, причина подтверждена): причина — очистка транзакционно-локального GUC после
   `COMMIT`. `conftest.set_actor()` использует `set_config(..., is_local := true)` (SET LOCAL-семантика); после
   `app_conn.commit()` в тестах (строки 34 и 133) контекст исчезает. Вариант A (тестовый): повторно вызывать
   `set_actor()` после каждого commit/rollback перед следующим привилегированным вызовом. Вариант B (продуктовый,
   семантическое решение): выдавать контекст сессионно (`set_config(..., false)` / `SET`) — но это меняет модель
   доверия и требует отдельного решения. Рекомендация без реализации: зафиксировать требуемое время жизни
   контекста в документации и привести тесты в соответствие.
2. **Тест 3** (категория RUNTIME): добавить недостающий базовый `GRANT SELECT ON darkmind.audit_log TO darkmind_app, darkmind_worker;`
   — RLS-политика `audit_user_events` уже спроектирована для этих ролей и останется единственным фильтром строк.
3. Никаких GRANT для `darkmind_identity_owner` на `operations`/`idempotency_keys` — опровергнуто (§4).

---

## 7. Верификация неизменности

- SHA-256 исходников **до** диагностики и **после** — идентичны (18 файлов: tests/*.py, migrations/*.sql, scripts/*.py, docker-compose.test.yml):
  `68DF84A0… conftest.py`, `C0B8C552… test_operations.py`, `103C6DF2… test_security_rls.py`, `DA5DF2F9… 002_security_rls.sql`,
  `53DCAA9C… 003_operation_lifecycle.sql`, `CC6B288D… docker-compose.test.yml` и др. — полные значения совпадают попарно.
- Диагностические объекты БД **удалены**: `dmrt016_trace_current_user_id()`, `dmrt016_trace_register_operation(…)`,
  `current_user_id_trace()`, обёртка `current_user_id()`; оригинальная `current_user_id()` восстановлена
  (имя, тело, ACL), политики вновь ссылаются на `darkmind.current_user_id()` (проверено `pg_get_expr`).
- `ALTER SYSTEM log_min_messages` сброшен к дефолту (`warning`), конфиг перечитан.
- Диагностические файлы удалены из каталога проекта: `dmrt016_diag.sql`, `dmrt016_wrap.sql`, `trace_func.sql`,
  `wrap_func.sql`, `trace_fix.sql`, `cleanup_dmrt017.sql`; временные скрипты воспроизведения удалены.
- Примечание: в корне проекта остаются файлы `test_func.sql…test_func8.sql` — артефакты более ранних диагностик
  (датированы 03.12.2026, до настоящего цикла); не тронуты, вне периметра DM-RT-017.
- Тестовые данные, созданные воспроизведением, остались в изолированной тестовой БД (временные пользователи/проекты
  с UUID-идентификаторами) — на исходники и другие БД не влияют.

---

## 8. Итоговая категоризация

| Пункт | Категория | Статус |
|---|---|---|
| Владельцы функций и матрица привилегий | RUNTIME | Подтверждено замерами |
| Причина падения тестов 1–2 (GUC очищен COMMIT → RLS WITH CHECK) | RUNTIME | Подтверждено воспроизведением: [A] GUC='' после commit; [B] 42501 RLS; [D] 23505 после восстановления контекста |
| Гипотеза DM-RT-016 (GRANT для darkmind_identity_owner) | — | **ОПРОВЕРГНУТА** |
| Причина падения теста 3 (audit_log) | RUNTIME | Подтверждено: базовый ACL (GRANT SELECT отсутствует) |
| Гипотезы DM-RT-015 (истёкшие токены, HMAC-миссматч, замена actor_context) | — | **ОПРОВЕРГНУТЫ**: при живом контексте HMAC match=t на всех шагах, replay-детекция работает |
| Неопределённости | — | Нет по поставленным вопросам |
