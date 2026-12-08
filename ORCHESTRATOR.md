# DARKMIND — Orchestrator (Phase 0.3.10)

**Роль:** центральный координатор задач, планирования, маршрутизации, исполнения агентов и внешних инструментов. Orchestrator управляет lifecycle задач; PostgreSQL Operation Registry — единственный владелец durable identity внешнего side effect.

**Граница ответственности:** Model Gateway генерирует ответы моделей; MCP/Skills адаптируют инструменты. Ни Gateway, ни MCP adapter не создают собственную durable operation identity и не управляют retry, lease, fencing или reconciliation.

## 1. Task lifecycle

```text
PENDING → ANALYZING → PLANNING → DECOMPOSING → ROUTING → IN_PROGRESS → REVIEWING → SUCCEEDED
   └────────────── нетерминальный статус ───────────────→ FAILED
   └────────────── запрос отмены → CANCELLING → CANCELLED
```

`tasks.status` содержит только верхнеуровневые состояния. Подстатусы принадлежат `task_steps.status`: `PENDING`, `RUNNING`, `WAITING_TOOL`, `WAITING_MODEL`, `WAITING_USER_CONFIRMATION`, `RETRYING`, `WAITING_RECONCILIATION`, `RECONCILIATION_NEEDED`, `COMPLETED`, `PARTIAL`, `FAILED`, `CANCELLED`.

Новые task/step создаются только в PENDING. BEFORE-триггеры в `migrations/003_operation_lifecycle.sql` проверяют разрешённые переходы и устанавливают `started_at`/`finished_at`. Изменение набора состояний требует новой миграции, обновления этого документа и тестов.

## 2. Обработка задачи

1. **Accept:** проверить подписанный actor context, проект и входной payload; создать Task в PENDING.
2. **Analyze:** классифицировать запрос, ограничения, риск, capabilities и необходимые подтверждения.
3. **Plan:** сформировать DAG шагов и записать их в `task_steps`.
4. **Decompose:** определить зависимости и безопасный параллелизм.
5. **Route:** выбрать агента/модель через Model Gateway с учётом capability, бюджета, доступности и политики проекта.
6. **Execute:** исполнять шаги через Permission Enforcement и sandbox. Внешние side effects — только через Operation Registry.
7. **Review:** проверить результат и доказательства выполнения; при необходимости повторить внутренний шаг, запросить пользователя или запустить reconciliation.
8. **Complete:** только после успешного Review перевести Task в SUCCEEDED, сохранить результат и обновить Memory.

## 3. Operation Registry

### Идентификаторы

| Идентификатор | Назначение | Правило |
|---|---|---|
| `task_id` | верхнеуровневая задача | постоянен весь lifecycle Task |
| `operation_id` | одна логическая внешняя операция | не меняется при retry/restart/reconciliation |
| `attempt_id` | одна попытка | новый UUID для каждого claim |
| `attempt_number` | порядковый номер попытки | увеличивается при каждом claim |
| `fencing_token` | поколение lease | монотонно увеличивается на operation; источник истины — `operations.fencing_token` |

Tenant boundary — только `project_id`. `tenant_scope` не используется.

### Idempotency

- Backend вычисляет `caller_idempotency_key = SHA256(project_id || ':' || client_key)`.
- Backend вычисляет `request_fingerprint = SHA256(canonical_json({project_id, tool_name, tool_version, tool_schema_version, normalized_parameters}))`; `tool_version` и `tool_schema_version` сохраняются в `operations`.
- Секреты/credentials исключаются до канонизации; fingerprint не принимается от клиента.
- Уникальность — `(project_id, caller_idempotency_key)`.
- `idempotency_keys` имеет три составных FK: `(operation_id, project_id)`, `(operation_id, idempotency_key)` и `(operation_id, project_id, idempotency_key, request_fingerprint)` → `(operations.operation_id, operations.project_id)`, `(operations.operation_id, operations.caller_idempotency_key)` и `(operations.operation_id, operations.project_id, operations.caller_idempotency_key, operations.request_fingerprint)`. Это transactional index, а не второй источник состояния.
- Одинаковый key + fingerprint возвращает ту же operation без нового side effect; другой fingerprint даёт `OPERATION_IDENTITY_CONFLICT`.
- Разные ключи + одинаковые параметры — независимые операции.
- Регистрация operation и idempotency row происходит в одной транзакции. `ON CONFLICT DO UPDATE` не перезаписывает fingerprint.

### Регистрация

Исполняемая функция: `darkmind.register_operation(project_id, task_id, task_step_id, idempotency_key, request_fingerprint, tool_name)` из `migrations/003_operation_lifecycle.sql`.

1. Проверяет входные значения и доступ actor к project/task через RLS/FK.
2. Вставляет operation в CREATED и переводит её в REGISTERED в одной транзакции.
3. Вставляет idempotency row в той же транзакции.
4. При конфликте читает существующую operation отдельным statement `FOR UPDATE`, сравнивает fingerprint и возвращает replay либо identity conflict.

Runtime app/worker не имеют прямого INSERT/UPDATE/DELETE на operations, attempts, idempotency_keys или reconciliations.

## 4. Claim и исполнение попытки

Исполняемая функция: `darkmind.claim_operation(operation_id, worker_id, lease_seconds)`.

1. Выбирает REGISTERED operation через `FOR UPDATE SKIP LOCKED`.
2. Увеличивает `attempt_number` и fencing token.
3. Создаёт operation_attempt со статусом RUNNING, новым attempt_id, worker_id и тем же fencing token.
4. Обновляет operation: RUNNING, current_attempt_id, lease_owner, lease_expires_at.
5. Commit до вызова внешней системы.

Любой внешний side effect передаёт стабильный caller idempotency key провайдеру, если тот поддерживает такую возможность. Attempt number никогда не включается в этот ключ.

## 5. Heartbeat и финализация

- `darkmind.heartbeat_operation()` обновляет lease и heartbeat только при совпадении operation, attempt, worker, fencing token и ещё не истёкшей lease.
- `darkmind.finalize_operation()` принимает только SUCCEEDED, FAILED, TIMEOUT или CANCELLED; отмена требует `p_cancel_confirmed=true`.
- Финализация условно обновляет operation и соответствующую attempt в одной транзакции.
- Если operation/attempt/worker/token не совпали или lease уже истекла, функция возвращает false; stale worker не может зафиксировать результат.
- Эти функции — SECURITY DEFINER, принадлежат NOLOGIN `darkmind_function_owner`, используют фиксированный `search_path=pg_catalog` и вызываются ролью `darkmind_worker`.

## 6. Watchdog и reconciliation

`darkmind.watchdog_expired_operations(limit)`:

1. Выбирает просроченные RUNNING operations через `FOR UPDATE SKIP LOCKED`.
2. Сохраняет прежние `current_attempt_id`, `lease_owner`, `fencing_token` из заблокированной строки.
3. Переводит operation в RECONCILIATION_REQUIRED и очищает lease.
4. Переводит именно сохранённую attempt RUNNING → UNKNOWN; row count должен быть 1, иначе транзакция откатывается.
5. Создаёт одну активную reconciliation; partial unique index запрещает несколько PENDING/PROCESSING reconciliation на operation.
6. Возвращает исходный worker и fencing token для аудита.

Нельзя очистить `lease_owner`, а затем получать его через `UPDATE ... RETURNING lease_owner`: это вернёт новое NULL-значение.

Reconciliation worker использует:

- `darkmind.claim_reconciliation(worker_id, lease_seconds)` — claim PENDING или PROCESSING с истёкшей lease через `FOR UPDATE SKIP LOCKED`; каждый claim увеличивает attempts и `lease_generation`; resolver обязан вернуть полученное generation.
- `darkmind.resolve_reconciliation(...)` — результат принимается только от владельца действующей lease с совпадающим `lease_generation`; stale resolver получает false.
- SUCCEEDED/FAILED требуют evidence и атомарно обновляют reconciliation, operation и исходную UNKNOWN attempt.
- TIMEOUT/ESCALATED или исчерпание max_attempts переводят operation в ESCALATED_TO_USER; неизвестный исход не превращается в успех или отказ по предположению.
- Stale reconciliation worker получает false и не может закрыть результат.

## 7. Retry policy

Retry разрешён только после определения, безопасно ли повторять side effect:

- **Provider idempotency supported:** повторить ту же logical operation с тем же caller key; создать новый attempt.
- **Provider status lookup available:** сначала запросить статус по external reference; retry только после подтверждения, что side effect не произошёл.
- **No idempotency and no status lookup:** при timeout/connection loss считать исход UNKNOWN и отправить на reconciliation; автоматический retry запрещён.
- **Definite pre-execution failure:** retry разрешается policy с backoff, лимитом попыток и бюджетом.

`darkmind.requeue_operation(operation_id, retryable)` возвращает в REGISTERED только FAILED/TIMEOUT operation при `retryable=true` и отсутствии активной reconciliation. Новый attempt не создаёт новый operation_id и не меняет caller key/fingerprint.

## 8. Cancellation

- `darkmind.request_task_cancellation()` переводит активную Task в CANCELLING и устанавливает `cancel_requested`.
- `darkmind.request_operation_cancellation()` безопасно закрывает ещё не запущенную operation либо выставляет запрос отмены для RUNNING operation.
- Для внешней операции Orchestrator запрашивает отмену у провайдера, если API поддерживает её.
- `CANCELLED` для RUNNING operation ставится только после подтверждения provider cancellation (`p_cancel_confirmed=true`). Если подтверждения нет — reconciliation; локальный timeout не доказывает отмену.
- Терминальные SUCCEEDED/FAILED/TIMEOUT/CANCELLED не переоткрываются. Новое бизнес-действие создаёт новую logical operation с новым client key.

## 9. Recovery

После перезапуска:

- PENDING/ANALYZING/PLANNING/DECOMPOSING/ROUTING восстанавливаются по сохранённому checkpoint.
- Завершённые task steps пропускаются.
- RUNNING step проверяется через связанные operations; неизвестные внешние результаты отправляются в reconciliation, а не повторяются вслепую.
- WAITING_RECONCILIATION остаётся ожидающим до подтверждённого результата.
- REVIEWING запускается повторно идемпотентно.
- Outbox consumer для внешней vector sync — Phase 2+; таблица `vector_sync_outbox` уже имеет event key и lease/status contract, но delivery worker ещё не считается реализованным.

## 10. PostgreSQL source of truth и release gate

- `migrations/001_core_schema.sql` — schema и roles.
- `migrations/002_security_rls.sql` — signed actor context и RLS.
- `migrations/003_operation_lifecycle.sql` — lifecycle functions и transition triggers.
- `migrations/004_memory_and_outbox.sql` — vector integrity и outbox.

Тесты в `tests/` проверяют RLS, spoofed GUC, session binding, multi-attempt FK, idempotency conflict, concurrent registration/claim, fencing, watchdog/finalize, reconciliation lease reclaim и memory/vector consistency. До фактического запуска на PostgreSQL 17 + pgvector статус `NOT RUN`; Phase 1 и production deployment заблокированы.
