# СИСТЕМНАЯ АРХИТЕКТУРА DARKMIND

**Обзор:** DARKMIND строится как **Modular Monolith**. Ядро представляет собой единый, хорошо структурированный репозиторий с четко определенными контрактами между внутренними модулями (Orchestrator, Model Gateway, Agent Runtime, Memory System, Security Layer, Tool/MCP Execution, Sandbox Abstraction Layer).

---

## Архитектурный стиль (MVP): Modular Monolith

**Сравнение подходов:**

| Критерий | Modular Monolith (выбран) | Microservices | Hybrid |
|---|---|---|---|
| **Сложность развертывания** | Низкая (1 артефакт) | Высокая (оркестрация, service mesh) | Средняя |
| **Коммуникация** | In-process calls (быстро, надежно) | Network calls (latency, failures) | Смешанная |
| **Разработка MVP** | Фокус на доменной логике | Инфраструктурные накладные расходы | Частичный фокус |
| **Тестирование** | Простое интеграционное | Сложное (contract testing, chaos) | Среднее |
| **Масштабирование** | Вертикальное + модульное выделение | Горизонтальное на уровне сервисов | Гибкое |
| **Operational burden** | Минимальный | Высокий | Средний |

**Обоснование для MVP:** Modular Monolith минимизирует сложность развертывания и коммуникации, позволяя команде сосредоточиться на бизнес-логике оркестрации, Model Gateway, Security Layer, Memory System и Sandbox Abstraction Layer, а не на распределенной инфраструктуре. Внутренние модули имеют строгие контракты (интерфейсы), что позволяет выделить их в отдельные сервисы при необходимости.

**Условия перехода к Microservices:**
- Количество модулей > 10 с независимыми циклами жизни
- Требование к независимому масштабированию нагрузки (например, только Model Gateway под высокой нагрузкой)
- Разные команды владения разными доменами
- Необходимость разных технологических стеков для разных модулей

---

## Ключевые слои (модули)

1. **UI/CLI:** Единый интерфейс пользователя.
2. **Orchestrator:** Центральный диспетчер задач (управление жизненным циклом, планирование, маршрутизация, восстановление).
3. **Agent Runtime:** Жизненный цикл агентов, выполнение их логики, передача контекста.
4. **Model Gateway:** Абстракция AI-провайдеров (маршрутизация, fallback, circuit breaker, budget accounting, tool calling normalization).
5. **Memory System:** Управление контекстом и знаниями (4 типа памяти, векторный поиск через абстракцию).
6. **Tool/MCP Execution:** Исполнение инструментов (MCP, local tools, API) через Operation Registry; provider adapter не владеет retry/idempotency/reconciliation.
7. **Security Layer:** Применение ролевой модели, подтверждений пользователя, аудита.
8. **Sandbox Abstraction Layer:** Единый интерфейс изоляции исполнения кода (Linux: nsjail/seccomp, Windows: Job Objects, macOS: sandbox-exec). Режим DEGRADED при недоступности.

---

## Отказоустойчивость

*   **Model Gateway:** Поддерживает *fallback* и *circuit breaker*.
*   **Orchestrator:** Обрабатывает сбои, переназначая задачи; реализует recovery на рестарте, hung task detection, reconciliation для UNKNOWN результатов.
*   **Memory System:** Отказоустойчивый (репликация DB, outbox pattern для векторного хранилища).
*   **Sandbox Abstraction Layer:** Graceful degradation — при недоступности всех бэкендов блокирует опасные операции, разрешает безопасные.

---

## Принцип роста

Модульность обеспечивает легкую замену или расширение компонентов без изменения ядра. При достижении пороговых условий модули выделяются в сервисы, используя существующие внутренние контракты как внешние API.

**Чёткие архитектурные границы (ответственность):**

| Модуль | Отвечает за | НЕ отвечает за |
|---|---|---|
| **Orchestrator** | Task lifecycle, planning, routing decisions, budget enforcement, recovery, user confirmation flow | Прямые LLM вызовы, детали провайдеров, исполнение кода, изоляция процессов |
| **Model Gateway** | LLM API calls, routing, fallback, circuit breaker, budget accounting, tool calling format normalization, multimodal input formatting | Исполнение tool calls, файловые операции, сетевые запросы, деплой, любые side effects |
| **Tool Execution Layer** | Исполнение tool calls (MCP, local tools, API), sandboxing, Permission Enforcement; durable idempotency/retry/fencing/reconciliation — PostgreSQL Operation Registry | Выбор модели, LLM prompting, fallback между моделями, планирование задач |
| **Agent Runtime** | Жизненный цикл агентов, выполнение логики агента, передача контекста, resource limits enforcement | Выбор модели, маршрутизация задач, permission decisions, векторный поиск |
| **Sandbox Abstraction Layer** | Создание/управление песочницами, выполнение команд в изоляции, resource limits, network policies | Содержимое выполняемого кода, бизнес-логика задач, выбор инструментов |
| **Security Layer** | Permission Enforcement (allow/deny), user confirmation tokens, audit logging, secret injection coordination | Исполнение кода, выбор модели, планирование, векторный поиск |
| **Memory System** | 4 типа памяти, векторный поиск (через VectorSearchInterface), project isolation, contradiction resolution | Task scheduling, model calls, code execution, permission decisions |

---

## Нормативное уточнение Phase 0.3.9 — Product Scope

DARKMIND проектируется как платформа lifelong learning и human development, а не только как мультиагентный инженерный исполнитель. Все ключевые модули должны поддерживать формальное образование, самостоятельное обучение, профессиональное переобучение, практические проекты, оценку компетенций и междисциплинарное применение знаний. AI Workspace и DARKMIND Mode — два режима одной платформы на общем ядре. Внешние AI-провайдеры взаимозаменяемы; собственное интеллектуальное ядро развивается постепенно, а резервная стратегия должна предусматривать несколько провайдеров, выбранных по легальности, надёжности, коммерческим условиям, качеству, цене и технической интеграции.
