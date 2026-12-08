# DARKMIND — Memory Architecture Context

This file records active memory-system constraints only. Historical phase audit summaries belong in release history and are not normative.

- PostgreSQL is the source of truth for memory metadata and lifecycle.
- MVP vectors use pgvector through `VectorSearchInterface`; Qdrant is Phase 2+.
- `memory_metadata` and `project_vectors` share a project-scoped composite FK; each metadata row has at most one current vector row in this baseline.
- Embedding model, dimension and content-hash compatibility must be explicit in application metadata before supporting more than one embedding model/dimension. The current migration baseline fixes dimension at 1536.
- Memory writes and vector writes must be transactionally consistent in the MVP PostgreSQL backend. The Outbox schema is installed by migration 004, but its Qdrant consumer/delivery worker is not implemented; do not enable external sync until consumer, retry/dead-letter recovery and integration tests pass.
- Deletion is soft-delete first; retention/purge is a separately authorized lifecycle operation with audit evidence.
- Tenant isolation is enforced by project_id and RLS; vector queries must always include project scope and cannot rely only on client-supplied metadata filters.

Runtime RLS/vector checks are NOT RUN until the PostgreSQL test harness executes.
