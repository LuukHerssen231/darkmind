# DARKMIND — Memory System (Phase 0.3.10)

## 1. Типы памяти

1. **Working Memory:** volatile контекст текущего выполнения; не является долговременным источником истины.
2. **Session Memory:** история и checkpoint текущей задачи; хранится в `tasks.payload_json`, `task_steps.input_json/output_json`.
3. **Project Memory:** долговременные факты, решения, документы и обратная связь. PostgreSQL хранит метаданные и provenance; файловое хранилище хранит большие исходные артефакты.
4. **Vector Search:** MVP — PostgreSQL + pgvector через `VectorSearchInterface`. Qdrant — Phase 2+. Outbox schema уже присутствует в migration 004, но consumer/delivery worker не реализован и feature остаётся выключенным.

## 2. Source of truth и связи

- `memory_metadata` — каноническая запись метаданных, `project_id`, source identity, version, content hash, soft-delete timestamp.
- `project_vectors` — векторная запись, связанная с метаданными составным FK `(memory_metadata_id, project_id)`. Один metadata record имеет не более одного активного vector row в текущей baseline.
- Размерность MVP фиксирована: 1536. Поддержка другой размерности или embedding model требует отдельного versioned migration/strategy; нельзя смешивать векторы разных моделей в одном индексе без явной модели совместимости.
- Project scope обязателен для каждой операции чтения/записи; RLS — основной барьер PostgreSQL, фильтр `project_id` в VectorSearchInterface — дополнительная защита.

## 3. Запись факта

1. Проверить actor context и доступ к проекту.
2. Нормализовать факт и сохранить provenance: `source_type`, `source_id`, `agent_id`, `timestamp`, confidence и источник подтверждения.
3. Рассчитать content hash и версию.
4. В одной PostgreSQL-транзакции записать `memory_metadata` и `project_vectors`.
5. Сохранить файловый артефакт в content-addressed path; `memory_metadata.content_uri` уже присутствует в migration baseline и хранит устойчивую ссылку/идентификатор артефакта. Само content-addressed файловое хранилище и recovery journal в этом пакете ещё не реализованы.
6. При ошибке между файловой системой и PostgreSQL использовать staged write + recovery journal; не считать dual write атомарным без механизма восстановления.

## 4. Поиск

- Query embedding запрашивается через Model Gateway.
- `VectorSearchInterface.search/scroll` всегда получает обязательный project filter.
- Результаты обогащаются из `memory_metadata` и источника.
- Перед отправкой контекста внешнему AI-провайдеру применяются правила минимизации PII и secrets.

## 5. Противоречия и актуализация

- Сравнивать новый факт с близкими существующими фактами.
- Сохранять provenance и confidence, не перезаписывать подтверждённый факт молча.
- При неразрешимом противоречии запрашивать уточнение пользователя либо сохранять конфликт как отдельное событие.
- Новая версия увеличивает `version`; старые версии сохраняются до retention/purge policy.

## 6. Удаление и восстановление

- Soft delete выполняется через `memory_metadata.deleted_at`.
- Vector row удаляется/скрывается согласованно в одной PostgreSQL-транзакции.
- Физическое удаление выполняется отдельной retention job с аудитом.
- В MVP PostgreSQL + pgvector обеспечивает общую транзакцию. Для Qdrant используется уже подготовленная `vector_sync_outbox`; перед включением нужны consumer, retry/dead-letter processing, recovery, idempotency и integration tests. Dual-write запрещён до этого gate.

## 7. Operation Registry boundary

Memory System не создаёт собственные operation IDs, idempotency keys, attempts, leases, fencing tokens или reconciliation. Если запись памяти является частью внешнего side effect или задачи, она выполняется через Orchestrator Operation Registry. `idempotency_keys` не является источником истины для кэширования LLM ответов.

## 8. Ограничения baseline

Текущая PostgreSQL migration включает `memory_metadata.content_uri`, метаданные и векторную таблицу. Открытые implementation gaps: content-addressed файловое хранилище, staged-write/recovery journal, first-class mapping для `agent_id`/timestamp/confidence/provenance и embedding model registry (если потребуется поддержка нескольких моделей). До реализации и тестирования этих компонентов нельзя заявлять полную отказоустойчивость долговременной памяти.
