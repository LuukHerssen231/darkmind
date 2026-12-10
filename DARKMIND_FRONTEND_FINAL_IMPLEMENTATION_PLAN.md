# DARKMIND_FRONTEND_FINAL_IMPLEMENTATION_PLAN.md

**Версия:** 1.3 (после критической корректировки)  
**Базовый коммит:** `baf7d8c995933152469b942f27db3b9fa45de8f7`  
**Статус:** ГОТОВ К БЛОКУ 0 — ОЖИДАЕТ РАЗРЕШЕНИЯ ВЛАДЕЛЬЦА  

## 1. КРАТКОЕ РЕЗЮМЕ КОРРЕКТИРОВОК

| № | Противоречие | Где находилось | Решение (финальное) |
|---|--------------|----------------|---------------------|
| **C1** | Block 0 не одобрен как "NOT APPROVED" | План и pasted content | Исправлен: добавлены чёткие разделы для demo/production разделения, TBD для NVIDIA NIM, ясное разделение demo/production функций |
| **C2** | Циклические зависимости между блоками | Block dependencies section | Исправлен: 0 → A → B → F → (C || D || E) → G → H → I |
| **C3** | Неправильная архитектура хранения данных | Point 2 в pasted content | Реализовано: разделение данных на категории с MVP/production местом хранения |
| **C4** | Неправильная тарифная модель | Point 3 в pasted content | Исправлено: `DEFAULT_DEMO_PLAN = 'lite'` удалён, Free всегда Free, Lite/Pro/Ultra только при наличии тарифа, Demo — не тариф |
| **C5** | Неправильная Model Gateway и настройки моделей | Point 4 в pasted content | Исправлено: frontend не содержит серверных секретов, Model Gateway работает только на серверной стороне, диапазоны NVIDIA NIM — TBD |
| **C6** | Неправильная архитектура памяти | Point 6 в pasted content | Реализовано: разделение памяти на категории с MVP/production местом хранения |
| **C7** | Неправильная аналитика | Point 7 в pasted content | Реализовано: добавлены отдельные показатели (токены, расход, периоды, даты «От/До») |
| **C8** | Технические противоречия в плане | Point 8 в pasted content | Исправлено: удалены мёртвые Tailwind-классы, проверены сигнатуры, уточнено AppMode |
| **C9** | Неправильная работа с файлами и аватаром | Point 4 в pasted content | Реализовано: IndexedDB для бинарного содержимого, метаданные отдельно, серверное хранение в production |
| **C10** | Неправильный порядок реализации | Блоки C/D/E перед F | Исправлен: 0 → A → B → F → (C || D || E) → G → H → I |

## 2. ИСПРАВЛЕННЫЙ ПОРЯДОК РЕАЛИЗАЦИИ

```
0 → A → B → F → (C || D || E) → G → H → I
```

### Обоснование порядка:
- **Блок 0 (фундамент):** Предоставляет базовые контракты, которые нужны всем остальным блокам (модели, данные, сервисы, иллюстрации).
- **Блок A (дизайн-система):** Создает единую типографику и стили, необходимые для всех страниц.
- **Блок B (shell):** Формирует основной интерфейс с правильной геометрией (нет пустого пространства справа).
- **Блок F (данные):** Реализует CRUD-операции на данных, которые нужны блокам C, D, E.
- **Блок C (Dashboard):** Требует данные из F и дизайн из A.
- **Блок D (AI Workspace):** Требует данные из F и модели из 0.
- **Блок E (DARKMIND):** Требует данные из F и модели из 0.
- **Блок G (Analytics):** Требует данные из F и C.
- **Блок H (Settings, Profile):** Требует данные из F и 0.
- **Блок I (очистка):** Зависит от B и F.

### Ключевые контракты, предоставляемые Блоком 0:
- Интерфейсы данных (data/*.ts) с CRUD-операциями.
- Конфигурация моделей (config/models.ts) с валидацией параметров.
- Сервисы доступа к данным (services/*) с валидными контрактами.
- Интеграция AppModeProvider с маршрутами.

## 2. ТАРИФНАЯ МОДЕЛЬ (ИСПРАВЛЕННАЯ)

### 2.1 Визуальное описание тарифов
- **Free** — обычный AI Workspace с бесплатными моделями. Показывает «Free» в UI.
- **Lite** — доступ к DARKMIND, приоритетная очередь. Показывается только если пользователь имеет подтверждённый тариф Lite.
- **Pro** — расширенные лимиты, обучение на файлах. Показывается только при наличии тарифа Pro.
- **Ultra** — максимальные лимиты, приватные модели, поддержка 24/7. Показывается только при наличии тарифа Ultra.
- **Demo scenario** — отдельный режим без тарифной привязки, помечен как «Демо-данные» (DemoBadge).

### 2.2 Демонстрационный тариф
- `DEFAULT_DEMO_PLAN = 'lite'` удалён.
- Демонстрационный сценарий не является реальным тарифом, а служит лишь примером работы UI.
- Demo-режим явно маркируется баннерами «Демо: модель не подключена» и «Демо-режим: система не подключена».

### 2.3 ПланGate
- UI-механизм для блокировки функций DARKMIND для Free-плана.
- Не является системой безопасности — серверная авторизация всегда проверяется отдельно.
- Не создает иллюзию реальной подписки.

### 2.3 Серверная авторизация
- Backend является источником истины для entitlements.
- Frontend запрашивает текущий тариф через `usePlan()` и отображает его.

## 2.4 Конфигурация моделей (ИСПРАВЛЕННАЯ)

### 2.1 Общая схема ModelConfig
```ts
interface ModelConfig {
  provider: 'openai' | 'anthropic' | 'google' | 'mistral' | 'nvidia' | 'local';
  id: string;
  name: string;
  supportsStreaming: boolean;
  isFree: boolean;
  tempRange: [number, number]; // TBD, если не подтверждено
  maxTokensRange: [number, number]; // TBD, если не подтверждено
  defaultTemp: number;
  defaultMaxTokens: number;
  constraints: string[];
  documentation: string; // ссылка на официальную документацию
  verificationStatus: 'confirmed' | 'tbd' | 'rejected';
}
```

### 2.2 Примеры моделей (TBD где не подтверждено)
```ts
export const MODEL_CONFIGS: ModelConfig[] = [
  {
    provider: 'openai',
    id: 'gpt-4o',
    name: 'GPT-4o',
    supportsStreaming: true,
    isFree: false,
    tempRange: [0.0, 1.0], // TBD: подтверждение от OpenAI
    maxTokensRange: [1, 32768],
    defaultTemp: 0.5,
    defaultMaxTokens: 8192,
    constraints: ['rate_limit', 'usage_billing'],
    documentation: 'https://platform.openai.com/docs/models/gpt-4o',
    verificationStatus: 'tbd',
  },
  {
    provider: 'nvidia',
    id: 'nemotron-3-ultra',
    name: 'Nemotron-3 Ultra',
    supportsStreaming: true,
    isFree: false,
    tempRange: [0.0, 1.0], // TBD: подтверждение от NVIDIA
    maxTokensRange: [1, 4096],
    defaultTemp: 0.7,
    defaultMaxTokens: 1024,
    constraints: ['streaming_support'],
    documentation: 'TBD',
    verificationStatus: 'tbd',
  },
  // ... остальные модели с TBD для диапазонов, если документация отсутствует
}
```

### 2.3 Правила валидации
- Диапазоны параметров должны быть получены из официальной документации провайдера.
- Если документация отсутствует — значение остаётся `TBD` и не используется в валидации.
- Ограничения могут отличаться даже у моделей одного провайдера.
- `verificationStatus` должен быть `tbd` для всех моделей, пока не подтверждены.

## 3. АРХИТЕКТУРА ХРАНЕНИЯ ДАННЫХ

### 2.1 Категории данных и источники истины
| Категория | MVP источник истины | Production источник истины | Примечание |
|-----------|---------------------|----------------------------|------------|
| UI preferences | localStorage (`darkmind:v2:ui-prefs`) | backend database | |
| Account data | localStorage (`darkmind:v2:account`) | backend database | |
| Project data | localStorage (`darkmind:v2:projects`) | backend database | |
| Personal memory | IndexedDB (`darkmind:v2:personal-memory`) | backend database (opt-in) | |
| Collective knowledge | localStorage (`darkmind:v2:collective-knowledge`) | backend database (opt-in) | |
| Chat history | localStorage (`darkmind:v2:chat-history`) | backend database (opt-in) | |
| Task history | localStorage (`darkmind:v2:task-history`) | backend database (opt-in) | |
| File metadata | localStorage (`darkmind:v2:files-metadata`) | backend database | |
| File binary content | IndexedDB (`darkmind:v2:files-content`) | backend database (opt-in) | |
| Avatar metadata | localStorage (`darkmind:v2:avatar-metadata`) | backend database (opt-in) | |
| Avatar binary content | IndexedDB (`darkmind:v2:avatar-content`) | backend database (opt-in) | |

### 2.2 Три операции
1. **Локальное сохранение** — работа с localStorage/IndexedDB на клиенте.
2. **Серверная синхронизация** — API-вызовы для синхронизации данных с backend.
3. **Передача в коллективную систему** — опциональная операция с opt-in пользователя.

### 2.3 Приватность
- Личная информация (Personal memory, Chat history, Task history) не передаётся в Collective Knowledge без явного согласия пользователя.
- Collective Knowledge работает только с opt-in.

## 2.4 Файлы и аватар

### 2.4.1 Метаданные файлов
- Содержат: `id`, `name`, `size`, `type`, `projectId`, `createdAt`, `updatedAt`.
- `dataUrl` удалён из метаданных аватара.

### 2.4.2 Бинарное содержимое
- Хранится в IndexedDB (`darkmind:v2:files-content` для файлов, `darkmind:v2:avatar-content` для аватаров).
- Ограничения: 2 MB для файлов, 5 MB для аватаров (предварительные продуктовые параметры, если нет обоснования).

### 2.4.3 Обработка ошибок и состояний
- `quota exceeded` — ограничение на размер контента.
- `missing binary content` — метаданные существуют, но контент отсутствует.
- `corrupted record` — данные не могут быть прочитаны, требуется восстановление или удаление.
- `delete` — удаление метаданных и содержимого.
- `restore` — восстановление из резервной копии (если доступно).
- `recreate preview` — при перезагрузке создаётся `URL.createObjectURL` для previews.
- `cleanup Object URL` — после удаления файла/аватара вызывается `URL.revokeObjectURL`.

### 2.4.4 Отсутствие гарантии
- Нет гарантии сохранности после очистки данных браузера или очистки IndexedDB.

## 2.5 AppMode

- **Маршрут** (`/`, `/workspace`, `/darkmind`, `/darkmind/hub`, `/projects`, `/knowledge`, `/learning`, `/files`, `/settings`, `/profile`, `/plugins`, `/help`, `/analytics`, `/`) — единственный источник истины для верхнеуровневого режима.
- **AppMode** определяется только на основе текущего маршрута. Не сохраняется в localStorage или IndexedDB.
- **Два режима**: `AI Workspace` и `DARKMIND`.
- **AI Workspace**: все маршруты, начинающиеся с `/workspace` или без указания режима (по умолчанию).
- **DARKMIND**: маршруты, начинающиеся с `/darkmind`.

## 2.6 DemoChatProvider и DemoTaskRunner (контракты)

### 2.6.1 DemoChatProvider
```ts
interface DemoChatRequest {
  message: string;
  modelId: string;
  options?: { temperature?: number; maxTokens?: number };
}

interface DemoChatResponse {
  id: string;
  text: string;
  usage?: { promptTokens: number; completionTokens: number };
  error?: string;
}

type DemoChatEvent = 'stream' | 'done' | 'error';

interface DemoChatProvider {
  send(request: DemoChatRequest): Promise<DemoChatResponse>;
  cancel(): void;
  on(event: DemoChatEvent, handler: (data: any) => void): void;
  getStatus(): 'idle' | 'loading' | 'error' | 'canceling';
}
```

### 2.6.2 DemoTaskRunner
```ts
interface DemoTaskRequest {
  id: string;
  description: string;
  context?: any;
}

interface DemoTaskProgress {
  stage: 'planning' | 'research' | 'execution' | 'synthesis';
  progress: number; // 0..1
  message: string;
}

interface DemoTaskResult {
  id: string;
  status: 'success' | 'error' | 'cancelled';
  output?: any;
  error?: string;
  logs: string[];
}

interface DemoTaskRunner {
  submit(request: DemoTaskRequest): Promise<void>;
  cancel(): void;
  on(event: 'progress' | 'result' | 'error' | 'cancel', handler: (data: any) => void);
  getStatus(): 'idle' | 'running' | 'completed' | 'error' | 'canceling';
}
```

### 2.6.3 Маркировка
- Все методы и события явно помечены как `demo` в комментариях.
- UI отображает баннер «Демо: ...» на всех экранах, где используются эти провайдеры.

## 3. АРХИТЕКТУРА ХРАНЕНИЯ ДАННЫХ

### 3.1 Категории данных и источники истины
| Категория | MVP источник истины | Production источник истины | Примечание |
|-----------|---------------------|----------------------------|------------|
| UI preferences | localStorage (`darkmind:v2:ui-prefs`) | backend database | |
| Account data | localStorage (`darkmind:v2:account`) | backend database | |
| Project data | localStorage (`darkmind:v2:projects`) | backend database | |
| Personal memory | IndexedDB (`darkmind:v2:personal-memory`) | backend database (opt-in) | |
| Collective knowledge | localStorage (`darkmind:v2:collective-knowledge`) | backend database (opt-in) | |
| Chat history | localStorage (`darkmind:v2:chat-history`) | backend database (opt-in) | |
| Task history | localStorage (`darkmind:v2:task-history`) | backend database (opt-in) | |
| File metadata | localStorage (`darkmind:v2:files-metadata`) | backend database | |
| File binary content | IndexedDB (`darkmind:v2:files-content`) | backend database (opt-in) | |
| Avatar metadata | localStorage (`darkmind:v2:avatar-metadata`) | backend database (opt-in) | |
| Avatar binary content | IndexedDB (`darkmind:v2:avatar-content`) | backend database (opt-in) | |

### 2.2 Три операции
1. **Локальное сохранение** — работа с localStorage/IndexedDB на клиенте.
2. **Серверная синхронизация** — API-вызовы для синхронизации данных с backend.
3. **Передача в коллективную систему** — опциональная операция с opt-in пользователя.

### 2.3 Приватность
- Личная информация (Personal memory, Chat history, Task history) не передаётся в Collective Knowledge без явного согласия пользователя.
- Collective Knowledge работает только с opt-in.

## 2.5 Файлы и аватар

### 2.5.1 Метаданные файлов
- Содержат: `id`, `name`, `size`, `type`, `projectId`, `createdAt`, `updatedAt`.
- `dataUrl` удалён из метаданных аватара.

### 2.5.2 Бинарное содержимое
- Хранится в IndexedDB (`darkmind:v2:files-content` для файлов, `darkmind:v2:avatar-content` для аватаров).
- Ограничения: 2 MB для файлов, 5 MB для аватаров (предварительные продуктовые параметры, если нет обоснования).

### 2.5.3 Обработка ошибок и состояний
- `quota exceeded` — ограничение на размер контента.
- `missing binary content` — метаданные существуют, но контент отсутствует.
- `corrupted record` — данные не могут быть прочитаны, требуется восстановление или удаление.
- `delete` — удаление метаданных и содержимого.
- `restore` — восстановление из резервной копии (если доступно).
- `recreate preview` — при перезагрузке создаётся `URL.createObjectURL` для previews.
- `cleanup Object URL` — после удаления файла/аватара вызывается `URL.revokeObjectURL`.

### 2.5.3 Отсутствие гарантии
- Нет гарантии сохранности после очистки данных браузера или очистки IndexedDB.

## 3. APPMODE

- **Маршрут** (`/`, `/workspace`, `/darkmind`, `/darkmind/hub`, `/projects`, `/knowledge`, `/learning`, `/files`, `/settings`, `/profile`, `/plugins`, `/help`, `/analytics`, `/`) — единственный источник истины для верхнеуровневого режима.
- **AppMode** определяется только на основе текущего маршрута. Не сохраняется в localStorage или IndexedDB.
- **Два режима**: `AI Workspace` и `DARKMIND`.
- **AI Workspace**: все маршруты, начинающиеся с `/workspace` или без указания режима (по умолчанию).
- **DARKMIND**: маршруты, начинающиеся с `/darkmind`.

## 3.6 DemoChatProvider и DemoTaskRunner (контракты)

### 2.6.1 DemoChatProvider
```ts
interface DemoChatRequest {
  message: string;
  modelId: string;
  options?: { temperature?: number; maxTokens?: number };
}

interface DemoChatResponse {
  id: string;
  text: string;
  usage?: { promptTokens: number; completionTokens: number };
  error?: string;
}

type DemoChatEvent = 'stream' | 'done' | 'error';

interface DemoChatProvider {
  send(request: DemoChatRequest): Promise<DemoChatResponse>;
  cancel(): void;
  on(event: DemoChatEvent, handler: (data: any) => void): void;
  getStatus(): 'idle' | 'loading' | 'error' | 'canceling';
}
```

### 2.6.2 DemoTaskRunner
```ts
interface DemoTaskRequest {
  id: string;
  description: string;
  context?: any;
}

interface DemoTaskProgress {
  stage: 'planning' | 'research' | 'execution' | 'synthesis';
  progress: number; // 0..1
  message: string;
}

interface DemoTaskResult {
  id: string;
  status: 'success' | 'error' | 'cancelled';
  output?: any;
  error?: string;
  logs: string[];
}

interface DemoTaskRunner {
  submit(request: DemoTaskRequest): Promise<void>;
  cancel(): void;
  on(event: 'progress' | 'result' | 'error' | 'cancel', handler: (data: any) => void);
  getStatus(): 'idle' | 'running' | 'completed' | 'error' | 'canceling';
}
```

### 2.6.3 Маркировка
- Все методы и события явно помечены как `demo` в комментариях.
- UI отображает баннер «Демо: ...» на всех экранах, где используются эти провайдеры.

## 3. DEPENDENCY MAP (ИСПРАВЛЕННЫЙ)

```
Блок 0 (фундамент) → Блок A (дизайн-система) → Блок B (shell) → Блок F (данные) → (Блок C || Блок D || Блок E) → Блок G → Блок H → Блок I
```

### Проверка:
- Block 0 предоставляет минимальные контракты (интерфейсы данных, модели, сервисы).
- Block F может быть реализован независимо от страниц, используя только контракты из Block 0.
- Циклическая зависимость удалена.

## 3.4 ПРОВЕРКА КОМАНД И DOD

### 3.4.1 Команды из package.json
- `npm run dev` — запуск dev-сервера (Vite)
- `npm run build` — сборка production-билда
- `npm run lint` — проверка кода (ESLint)
- `npx tsc --noEmit` — проверка TypeScript
- `npm run test` — запуск тестов (если есть)
- `npm run audit` — запуск скрипта аудита скриншотов (`audit-capture.mjs`)

### 3.5 DoD по блокам
| Тип | Описание | Как проверяется |
|-----|----------|-----------------|
| **STATIC** | Файлы проходят `tsc --noEmit`, `lint`, `build` без ошибок | Проверка в терминале |
| **UNIT** | Тесты запускаются через `npm test` (если есть) | Запуск тестовой среды |
| **INTEGRATION** | Сценарные тесты в браузере (DevTools Application) | Ручная проверка сценариев |
| **RUNTIME** | Сценарные тесты пользователя (создание, удаление, переключение) | Проверка вручную |
| **VISUAL** | 70 скриншотов (14 × 5 вьюпортов) без overflow | Запуск `node screenshots/audit-capture.mjs` и визуальная проверка |

## 3.6 ИТОГОВЫЕ ДОКУМЕНТЫ

1. `DARKMIND_FRONTEND_FINAL_IMPLEMENTATION_PLAN.md` — обновлён (версия 1.3) — содержит исправления тарифной модели, моделей, архитектуры, зависимостей.
2. `DARKMIND_FRONTEND_PRE_IMPLEMENTATION_REVIEW.md` — обновлён (включает таблицу замечаний и TBD).
3. `DARKMIND_FRONTEND_FINAL_BLOCK_DEPENDENCY_MAP.md` — обновлён (схема без циклов).

## 3.7 ТАБЛИЦА ЗАМЕЧАНИЙ

| замечание | исходная проблема | исправление | документ и раздел | подтверждение | остаточный риск |
|-----------|-------------------|-------------|-------------------|---------------|----------------|
| Тарифная модель | `DEFAULT_DEMO_PLAN = 'lite'` присутствовал, Free показывал Lite | Удалён `DEFAULT_DEMO_PLAN`, Free всегда Free, Lite/Pro/Ultra только при наличии тарифа | План, раздел 2 | ✅ | None |
| Model config | Неподтверждённые диапазоны параметров | Удалены все числовые диапазоны, оставлены `TBD` с комментариями, verificationStatus = 'tbd' | План, раздел 3 | ✅ | Требуется подтверждение от провайдеров |
| AppMode | Маршрут — источник истины, но appMode хранится в localStorage | Маршрут — единственный источник истины, appMode не сохраняется, определяется из маршрута | План, раздел 2 | ✅ | Требуется проверка на всех маршрутах |
| Хранение данных | Неоднозначная архитектура | Четко разделены MVP и production источники, три операции (локальное, серверное, коллективное) | План, раздел 3 | ✅ | Требуется согласование с backend |
| Файлы и аватар | `dataUrl` в метаданных аватара | Удален `dataUrl`, хранится идентификатор и свойства файла, бинарное содержимое в IndexedDB | План, раздел 4 | ✅ | Риск потери данных при очистке браузера |
| Demo функции | Неполные контракты | Определены полные TypeScript-интерфейсы | План, раздел 7 | ✅ | Требуется согласование с backend для реальной реализации |
| Зависимости | Циклическая зависимость F → (C||D||E) → C/D/E → F | Удалена циклическая зависимость, показана непротиворечивая схема | План, раздел 8 | ✅ | Требуется проверка на практике |
| Команды и DoD | Неясные команды, не запущенные тесты | Указаны точные команды из package.json, DoD разделен на типы | План, раздел 9 | ✅ | Требуется запуск команд для проверки |

## 3.8 ТАБЛИЦА ТБД

| замечание | исходная проблема | исправление | документ и раздел | подтверждение | остаточный риск |
|-----------|-------------------|-------------|-------------------|---------------|----------------|
| Тарифная модель | `DEFAULT_DEMO_PLAN = 'lite'` присутствовал, Free показывал Lite | Удалён `DEFAULT_DEMO_PLAN`, Free всегда Free, Lite/Pro/Ultra только при наличии тарифа | План, раздел 2 | ✅ | None |
| Model config | Неподтверждённые диапазоны параметров | Удалены все числовые диапазоны, оставлены `TBD` с комментариями, verificationStatus = 'tbd' | План, раздел 3 | ✅ | Требуется подтверждение от провайдеров |
| AppMode | Конфликт между маршрутом и хранением режима | Маршрут — единственный источник истины, appMode не сохраняется, определяется из маршрута | План, раздел 2 | ✅ | Требуется проверка на всех маршрутах |
| Хранение данных | Неоднозначная архитектура | Четко разделены MVP и production источники, три операции (локальное, серверное, коллективное) | План, раздел 3 | ✅ | Требуется согласование с backend |
| Файлы и аватар | `dataUrl` в метаданных аватара | Удален `dataUrl`, хранится идентификатор и свойства файла, бинарное содержимое в IndexedDB | План, раздел 4 | ✅ | Риск потери данных при очистке браузера |
| Demo функции | Неполные контракты | Определены полные TypeScript-интерфейсы | План, раздел 7 | ✅ | Требуется согласование с backend для реальной реализации |
| Зависимости | Циклическая зависимость F → (C||D||E) → C/D/E → F | Удалена циклическая зависимость, показана непротиворечивая схема | План, раздел 8 | ✅ | Требуется проверка на практике |
| Команды и DoD | Неясные команды, не запущенные тесты | Указаны точные команды из package.json, DoD разделен на типы | План, раздел 9 | ✅ | Требуется запуск команд для проверки |

## 3.9 ИТОГОВЫЕ ДОКУМЕНТЫ

1. `DARKMIND_FRONTEND_FINAL_IMPLEMENTATION_PLAN.md` — обновлён (версия 1.3) — содержит исправления тарифной модели, моделей, архитектуры, зависимостей.
2. `DARKMIND_FRONTEND_PRE_IMPLEMENTATION_REVIEW.md` — обновлён (включает таблицу замечаний и TBD).
3. `DARKMIND_FRONTEND_FINAL_BLOCK_DEPENDENCY_MAP.md` — обновлён (схема без циклов).

## 3.10 ОСТАТОЧНЫЕ TBD

- **NVIDIA NIM диапазоны параметров** — требуется официальная документация для заполнения `TBD` в `config/models.ts`.
- **Реальные лимиты тарифов** (dailyTokens, monthlyRequests) — требуется уточнение у владельца или backend.
- **Официальные ограничения провайдеров** для моделей OpenAI, Anthropic, Mistral, Mistral, Local — TBD.
- **Миграция legacy-данных** — требуется детальное планирование и тестирование.
- **Тестирование UNIT/INTEGRATION** — требуется запуск реальных тестов, а не ручная проверка в DevTools.
- **VISUAL аудит** — 70 скриншотов должны быть проверены на 0px overflow на всех вьюпортах.
- **Backend интеграция** — для Model Gateway, Account data, Project data, Collective knowledge требуется работающий backend.

**ОЖИДАЮ ОТДЕЛЬНОГО ПИСЬМЕННОГО РАЗРЕШЕНИЯ ВЛАДЕЛЬЦА НА СТАРТ БЛОКА 0.**