# ТЕХНОЛОГИЧЕСКИЙ СТЕК DARKMIND

**Backend (Ядро/Оркестратор):**
*   **Python (FastAPI):** *Рекомендовано*. Плюсы: зрелость экосистемы AI/ML (LangChain, LlamaIndex), быстрое прототипирование. Недостатки: GIL (ограничение истинного параллелизма на CPU). **Риск:** Блокировка в I/O или CPU-тяжелых задачах. **Условие пересмотра:** Если требования к чистой, высококонкурентной многопоточности превышают возможности асинхронности Python.
*   **TypeScript/Node.js:** Плюсы: асинхронность, единый стек (TS/React). Недостатки: экосистема AI менее развита, чем Python. **Риск:** Сложности с интеграцией сложных ML-моделей.
**Frontend/Desktop:**
*   **React/Tauri:** *Рекомендовано*. Плюсы: кросс-платформенность, нативное ощущение (Tauri использует Rust/Webview), низкое потребление ресурсов. Недостатки: кривая обучения. **Риск:** Зависимость от Rust/Webview.
*   **Electron:** Плюсы: простота. Недостатки: большой размер, высокое потребление памяти. **Риск:** Неэффективное использование ресурсов.
**База данных:**
*   **PostgreSQL:** *Рекомендовано*. Плюсы: надежность (ACID), транзакции, JSONB, зрелость. Недостатки: может быть сложным для масштабирования в чистом виде. **Риск:** Сложность миграций.
*   **Векторный поиск:** **MVP: PostgreSQL + pgvector** (единый инстанс, ACID, нет синхронизации). **Phase 2+: Qdrant** (отдельный инстанс, quantization, payload indexes, репликация). Миграция через `VectorSearchInterface` без изменения вызывающего кода. Критерии перехода: >100k векторов/проект ИЛИ latency p99 <50ms.
**AI-провайдеры:** Поддержка **Model Gateway** нейтральна (Claude, OpenAI, Gemini, Ollama, NVIDIA NIM). **Условие пересмотра:** Появление стандартизированного, открытого протокола для AI-вызовов, заменяющего текущий контракт Gateway.


### Database baseline for Phase 0.3.10

PostgreSQL 17 is the supported baseline. The schema requires pgvector >= 0.5.0 for HNSW and pgcrypto for signed actor-context verification. The migration preflight enforces the major/version floor; the exact installed extension versions must be captured from `pg_extension` during the runtime test run.
