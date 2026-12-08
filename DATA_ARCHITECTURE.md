# DARKMIND — Архитектура данных (Phase 0.3.10)

**Нормативный исполняемый источник:**

- `migrations/001_core_schema.sql` — роли, расширения и канонические таблицы;
- `migrations/002_security_rls.sql` — подписанный actor context, RLS и минимальные grants;
- `migrations/003_operation_lifecycle.sql` — task transitions, Operation Registry, retries, watchdog, reconciliation, cancellation и audit API;
- `migrations/004_memory_and_outbox.sql` — vector consistency и Outbox;
- `migrations/005_audit_log_read.sql` — базовый SELECT на audit_log для runtime-ролей (видимость строк по-прежнему определяет RLS-политика `audit_user_events`).

Старые DDL/SQL-фрагменты из исторических версий не являются инструкциями. Уже применённые миграции не редактировать: любое изменение оформляется новой migration.

## Поддерживаемая база

- PostgreSQL 17 only (PostgreSQL 18 is explicitly rejected by migration preflight).
- `pgcrypto` — HMAC-проверка actor context; устанавливается в схему `extensions`.
- `pgvector` — векторная память размерности 1536; устанавливается в `extensions`.
- Qdrant — Phase 2+; Outbox в этой baseline создаёт устойчивую границу синхронизации, но production consumer и delivery guarantees ещё не реализованы.

## Источники истины

| Область | Источник истины |
|---|---|
| Пользователь и владелец проекта | `users`, `projects` |
| Жизненный цикл задач | `tasks`, `task_steps` |
| Логическая внешняя операция | `operations` |
| Каждая попытка | `operation_attempts` |
| Дедупликация | `operations` + `idempotency_keys` с composite FK |
| Неопределённый внешний исход | `reconciliations` |
| Actor identity | `identity_context_keys` + HMAC actor context |
| Providers и credentials | `providers`, `secrets` |
| Векторная память | `memory_metadata`, `project_vectors` |
| Внешняя синхронизация векторов | `vector_sync_outbox` |
| Неизменяемый аудит | `audit_log` + `write_audit_event()` |

## Tenant model и связи

`project_id` — единственная tenant-граница project-scoped ресурсов. Полиморфный `tenant_scope UUID` не используется. Владелец определяется через `projects.owner_id`.

- `tasks(project_id,user_id)` ссылается на `(projects.id, projects.owner_id)`.
- `task_steps(task_id,project_id)` ссылается на пару task/project.
- `operations(task_id,project_id)` ссылается на ту же пару; optional `task_step_id` связан составным FK с `(task_step.id, task_id, project_id)`.
- `operations` сохраняет `tool_name`, `tool_version`, `tool_schema_version`, `request_fingerprint`, `max_attempts` и `next_retry_at`; backend fingerprint включает все версии схемы/инструмента.
- `operation_attempts` допускает много попыток на одну operation; уникальны `(operation_id,attempt_number)` и `(operation_id,attempt_id)`.
- `operations.current_attempt_id` ссылается на `(operation_id,attempt_id)`, поэтому operation не может указывать на попытку другой operation.
- `reconciliations(operation_id,attempt_id)` использует тот же composite FK.
- `idempotency_keys(operation_id,project_id)` ссылается на `operations(operation_id,project_id)`, `idempotency_keys(operation_id,idempotency_key)` — на `operations(operation_id,caller_idempotency_key)`, а третья связь включает `request_fingerprint` и не позволяет сохранить ключ с fingerprint другой операции.
- `providers(secret_id,project_id)` ссылается на secret того же проекта.
- `project_vectors(memory_metadata_id,project_id)` ссылается на metadata того же проекта.

## Канонические статусы

- `tasks`: `PENDING → ANALYZING → PLANNING → DECOMPOSING → ROUTING → IN_PROGRESS → REVIEWING → SUCCEEDED`; альтернативы `FAILED`, `CANCELLING → CANCELLED`.
- `task_steps`: `PENDING`, `RUNNING`, `WAITING_TOOL`, `WAITING_MODEL`, `WAITING_USER_CONFIRMATION`, `RETRYING`, `WAITING_RECONCILIATION`, `RECONCILIATION_NEEDED`, `COMPLETED`, `PARTIAL`, `FAILED`, `CANCELLED`.
- `operations`: `CREATED → REGISTERED → RUNNING`; terminal outcomes `SUCCEEDED`, `FAILED`, `TIMEOUT`, `CANCELLED`; неизвестный исход `RECONCILIATION_REQUIRED → SUCCEEDED | FAILED | ESCALATED_TO_USER`.
- `operation_attempts`: `RUNNING → SUCCEEDED | FAILED | TIMEOUT | UNKNOWN | CANCELLED`. `UNKNOWN` допустим только на уровне attempt.
- `reconciliations`: `PENDING → PROCESSING → SUCCEEDED | FAILED | TIMEOUT | ESCALATED`; истёкшая lease допускает повторный claim.
- `vector_sync_outbox`: `PENDING → PROCESSING → COMPLETED | DEAD_LETTER`; будущий consumer обязан увеличивать `lease_generation` и проверять его при ack/retry.

Task/step transitions защищены BEFORE-триггерами в migration 003. Operation/attempt/reconciliation transitions доступны только через SECURITY DEFINER lifecycle functions из migration 003; app/worker roles не имеют прямого DML на эти таблицы.

## Idempotency

Backend вычисляет `caller_idempotency_key = SHA256(project_id || ':' || client_key)` и `request_fingerprint = SHA256(canonical_json({project_id, tool_name, tool_version, tool_schema_version, normalized_parameters}))`. Секреты и credentials исключаются до канонизации. Fingerprint не принимается от клиента.

`register_operation()` атомарно создаёт operation и idempotency row. Одинаковый project/key + fingerprint возвращает ту же operation; другой fingerprint даёт `OPERATION_IDENTITY_CONFLICT`. `idempotency_keys` не является вторым источником состояния: три composite FK гарантируют совпадение project, caller key, operation и request fingerprint. Регистрация использует `ON CONFLICT DO NOTHING`; conflict path читает существующую запись и сравнивает fingerprint, не перезаписывая её.

`expires_at` зарезервирован под будущую retention policy; сейчас он не устанавливается и не очищается автоматически. До утверждения replay horizon idempotency tombstones и operation history сохраняются бессрочно.

## Lease, attempts, fencing и watchdog

`operations` — единственный источник текущей lease: `lease_owner`, `lease_expires_at`, `fencing_token`, `current_attempt_id`. `operation_attempts.worker_id` — историческая атрибуция попытки.

- `claim_operation()` использует `FOR UPDATE SKIP LOCKED`, увеличивает `attempt_number` и fencing token, создаёт attempt и устанавливает lease в одной транзакции.
- `heartbeat_operation()` и `finalize_operation()` проверяют operation, attempt, worker, fencing token и ещё не истёкшую lease.
- `requeue_operation()` возвращает только подтверждённо retryable FAILED/TIMEOUT operation в REGISTERED; история попыток сохраняется.
- `watchdog_expired_operations()` сохраняет прежние `current_attempt_id`, `lease_owner` и fencing token до очистки lease, переводит именно текущую RUNNING attempt в UNKNOWN и создаёт одну активную reconciliation в одной транзакции.
- `claim_reconciliation()` выдаёт отдельную lease с монотонным `lease_generation`; `resolve_reconciliation()` проверяет owner, generation и expiry, поэтому stale resolver не может завершить новую lease. Истёкшая PROCESSING запись может быть перехвачена другим worker. По достижении max attempts operation переводится в ESCALATED_TO_USER.
- `resolve_reconciliation()` принимает результат только от владельца действующей lease. SUCCEEDED/FAILED требуют evidence и атомарно обновляют reconciliation, operation и исходную UNKNOWN attempt. Stale resolver получает `false`.

Watchdog не делает `lease_owner=NULL`, а затем не пытается прочитать старое значение через `UPDATE ... RETURNING`. Старая lease фиксируется из заблокированной строки до изменения.

## Signed actor context и RLS

`SET LOCAL darkmind.actor_context` — только транспорт, не доказательство личности. Формат: `key_id:user_uuid:expires_epoch:hex_hmac`. HMAC вычисляет доверенный Auth Broker. Подписывается строка `key_id|user_uuid|expires_epoch|session_user`; токен ограничен коротким TTL. PostgreSQL verifier `darkmind.current_user_id()` проверяет подпись по секрету из `identity_context_keys`; runtime роли не имеют доступа к ключам.

- GUC без валидной подписи, истёкший токен или токен, подписанный для другого `session_user`, дают NULL; RLS закрывает доступ.
- `darkmind_app`, `darkmind_worker`, `darkmind_admin`, `darkmind_provisioner`, `darkmind_identity_provisioner`, `darkmind_owner`, `darkmind_identity_owner`, `darkmind_function_owner`, `darkmind_provision_owner` — NOLOGIN group/owner roles; ни одна не имеет SUPERUSER или BYPASSRLS. Login principals (`darkmind_runtime_login`, `darkmind_worker_login`, `darkmind_provisioner_login`, deployment-managed identity-key provisioner login) состоят в соответствующих группах и также не имеют BYPASSRLS.
- `darkmind_owner` владеет tenant tables; `darkmind_identity_owner` владеет key table и verifier; `darkmind_function_owner` владеет lifecycle SECURITY DEFINER functions; `darkmind_provision_owner` владеет только `provision_user()` и имеет INSERT-only на `users`; `darkmind_provisioner` может вызывать только эту функцию.
- `darkmind_worker` не имеет глобальных policies: все его запросы ограничены подписанным actor/project context.
- `darkmind_admin` имеет только ограниченный доступ к собственным audit events; cross-tenant admin access не подразумевается.
- Все tenant tables используют ENABLE + FORCE ROW LEVEL SECURITY. `identity_context_keys` закрыта прямыми grants; secrets encrypted value не читается runtime roles.

HMAC key должен быть доступен Auth Broker и DB verifier через secret manager, но не runtime API process. Ключи не хранятся в Git, Compose-файлах или логах. Компрометация Auth Broker/DB key store требует отдельного incident response.

## Миграции и verification boundary

`scripts/migrate.py` сериализует миграции advisory lock, применяет каждую в отдельной транзакции, записывает SHA-256 в `darkmind_meta.schema_migrations` и запрещает изменять уже применённую миграцию. Baseline рассчитана на fresh install; upgrade с прежних схем требует отдельной upgrade migration и rehearsal.

Тесты в `tests/` проверяют RLS, GUC spoofing, session binding, multi-attempt FK, idempotency conflict, concurrent registration/claim, fencing, watchdog/finalize race и reconciliation lease reclaim. Пока они не запущены на PostgreSQL 17 + pgvector и логи не сохранены, runtime status остаётся `NOT RUN`.
