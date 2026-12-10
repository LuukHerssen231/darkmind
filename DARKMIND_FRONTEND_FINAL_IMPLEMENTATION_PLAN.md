# DARKMIND_FRONTEND_FINAL_IMPLEMENTATION_PLAN.md

**Версия:** 1.4 (после независимого аудита)  
**Базовый коммит:** `baf7d8c995933152469b942f27db3b9fa45de8f7`  
**Статус:** ПЛАН ЦЕЛЕВОГО СОСТОЯНИЯ — ОЖИДАЕТ РАЗРЕШЕНИЯ ВЛАДЕЛЬЦА НА СТАРТ БЛОКА 0

---

## 1. ЧЕСТНОЕ РЕЗЮМЕ: ЧТО В КОДЕ (`baf7d8c`), ЧТО В ПЛАНЕ

| Аспект | В коде (`baf7d8c`) | В плане (целевое) |
|--------|-------------------|-------------------|
| **AI ответы** | Шаблон через `setTimeout` 1.2с (`AIWorkspace.tsx:180-188`) | Реальный Model Gateway + баннер «Демо: модель не подключена» |
| **DARKMIND результат** | `mockResult` (`DarkmindTask.tsx:206-217`) | Реальная оркестрация + баннер «Демо: система не подключена» |
| **Dashboard метрики** | `Math.random()` + `setInterval(3s)` («247 ГБ», «6 248 ₽», «124.5K запросов») | Реальные данные из Data Layer или «Нет данных» |
| **Analytics графики** | Полосы `width: 0%`, столбцы `height: %` без высоты родителя, доли 105% | Исправленная геометрия, сумма 100%, данные из Data Layer |
| **Тарифы** | Захардкоженные цены 0/299/799/1999 ₽, у всех «Pro • Ур. 12» | Цены убраны до решения, тариф из `usePlan()` (backend), Free=Free, DARKMIND от Lite |
| **Режимы** | 8 «режимов» в `utils.ts` + маршрут `/mode/:modeId` | Только 2 режима (AI Workspace, DARKMIND), специализации — внутри DARKMIND |
| **Права доступа** | Нет (`/darkmind` открыт всем, все модели доступны) | `PlanGate` на клиенте + серверная авторизация |
| **Сетевой слой** | 0 `fetch/axios/WS` в `frontend/src` | Model Gateway через backend |
| **Аватар** | Blob-URL без `revokeObjectURL`, теряется после reload, профиль показывает `EC` | IndexedDB (MVP) → preview → подтверждение → сохранение → везде одинаковый |
| **Файлы** | `onChange={() => {}}` — ничего не делает | IndexedDB для бинарного, метаданные в localStorage |
| **MCP статусы** | «Подключён», «Синхронизация 2 мин. назад» — фейк | «Не проверяется (нет подключения к серверной части)» |
| **Пустое место справа** | `lg:pr-72` на всех страницах (288px) | Убрано на страницах без RightPanel |
| **Период аналитики** | 7/30/90/14 + кастомный — меняет только подпись | 7/30/90 + кастомный, данные пересчитываются |
| **Типографика** | 14 строк `text-[10px]`/`[11px]` | Токены `caption`/`body-sm`/`h1-h6` |
| **Тема** | Переключатель «Светлая» не работает (`.light` не применяется) | Рабочая light/dark тема |
| **Тесты** | Нет тестов, нет `npm test`, нет `npm run audit` | Добавить Vitest + Playwright, скрипт аудита скриншотов |
| **Маршруты** | 16 записей (включая `/modes`, `/mode/:modeId`) | 14 маршрутов (13 основных + NotFound) |

---

## 2. ИСПРАВЛЕННЫЙ ПОРЯДОК РЕАЛИЗАЦИИ

```
0 → A → B → F → (C || D || E) → G → H → I
```

### Обоснование порядка:
- **Блок 0 (фундамент):** Контракты данных, модели, сервисы, AppModeProvider — нужен всем.
- **Блок A (дизайн-система):** Токены, типографика, темы, общие компоненты — нужен всем страницам.
- **Блок B (shell):** Sidebar, TopBar, MainLayout с правильной геометрией (нет `lg:pr-72` там, где нет RightPanel).
- **Блок F (данные):** CRUD-хуки (проекты, память, файлы, чаты, задачи, аккаунт, настройки) с валидацией/миграцией — нужен C/D/E/G/H.
- **Блок C (Dashboard), D (AI Workspace), E (DARKMIND):** Параллельно, требуют F + A + 0.
- **Блок G (Analytics):** Требует F + C.
- **Блок H (Settings, Profile):** Требует F + 0 (аватар в IndexedDB, тариф из backend).
- **Блок I (очистка):** Удаление мёртвого кода, миграция legacy-ключей.

---

## 3. КЛЮЧЕВЫЕ КОНТРАКТЫ БЛОКА 0 (ЦЕЛЕВЫЕ)

### 3.1 Контракты данных (`src/data/*.ts`)
```ts
// useProjects() — CRUD для проектов с валидацией и миграцией legacy-ключей
// useMemory() — CRUD для памяти с opt-in для коллективной синхронизации
// useFiles() — CRUD для файлов: метаданные в localStorage, бинарное в IndexedDB
// useChatHistory() — CRUD для истории чатов с валидацией
// useTaskHistory() — CRUD для истории задач
// useAccount() — CRUD для данных аккаунта (включая avatar metadata)
// useSettings() — CRUD для настроек (UI preferences)
```

### 3.2 Конфигурация моделей (`src/config/models.ts`)
```ts
interface ModelConfig {
  provider: 'openai' | 'anthropic' | 'google' | 'mistral' | 'nvidia' | 'local';
  id: string;
  name: string;
  supportsStreaming: boolean;
  isFree: boolean;
  tempRange: [number, number] | 'TBD';      // TBD если нет официальной документации
  maxTokensRange: [number, number] | 'TBD'; // TBD если нет официальной документации
  defaultTemp: number;
  defaultMaxTokens: number;
  constraints: string[];
  documentation: string; // ссылка на официальную документацию или 'TBD'
  verificationStatus: 'confirmed' | 'tbd' | 'rejected';
}

// ПРАВИЛО: если документации нет — tempRange/maxTokensRange = 'TBD', verificationStatus = 'tbd'
// НИКАКИХ выдуманных чисел (32768, 4096, 8192, 1024 и т.п.)
```

### 3.3 Сервисы доступа к данным (`src/services/*`)
- `ChatProvider` — интерфейс с полными типами: запрос, ответ, ошибка, отмена, потоковые события, статусы.
- `TaskRunner` — интерфейс с полными типами: запрос, прогресс, результат, ошибка, отмена, состояния.
- `DataService` — базовый сервис с валидацией, типизированными ошибками, состояниями загрузки.

### 3.4 AppModeProvider
- `useAppMode()` — хук, возвращает `'ai-workspace' | 'darkmind'` на основе **только** текущего маршрута.
- Никакого `localStorage`/`IndexedDB` для режима.
- AI Workspace: `/`, `/workspace*`, `/projects`, `/knowledge`, `/learning`, `/files`, `/analytics`, `/settings`, `/profile`, `/plugins`, `/help`
- DARKMIND: `/darkmind*`

### 3.5 Demo-провайдеры (контракты для MVP)
```ts
// DemoChatProvider — явно помечен как demo, UI показывает баннер «Демо: модель не подключена»
interface DemoChatRequest { message: string; modelId: string; options?: { temperature?: number; maxTokens?: number }; }
interface DemoChatResponse { id: string; text: string; usage?: { promptTokens: number; completionTokens: number }; error?: string; }
type DemoChatEvent = 'stream' | 'done' | 'error';
interface DemoChatProvider { send(r: DemoChatRequest): Promise<DemoChatResponse>; cancel(): void; on(e: DemoChatEvent, h: (d: any)=>void): void; getStatus(): 'idle'|'loading'|'error'|'canceling'; }

// DemoTaskRunner — явно помечен как demo, UI показывает баннер «Демо: система не подключена»
interface DemoTaskRequest { id: string; description: string; context?: any; }
interface DemoTaskProgress { stage: 'planning'|'research'|'execution'|'synthesis'; progress: number; message: string; }
interface DemoTaskResult { id: string; status: 'success'|'error'|'cancelled'; output?: any; error?: string; logs: string[]; }
interface DemoTaskRunner { submit(r: DemoTaskRequest): Promise<void>; cancel(): void; on(e: 'progress'|'result'|'error'|'cancel', h: (d: any)=>void): void; getStatus(): 'idle'|'running'|'completed'|'error'|'canceling'; }
```

---

## 4. ТАРИФНАЯ МОДЕЛЬ (ЦЕЛЕВАЯ)

| Тариф | AI Workspace | DARKMIND | Статус в UI |
|-------|-------------|----------|-------------|
| **Free** | Бесплатные модели | ❌ Нет доступа | «Free» |
| **Lite** | Все модели | ✅ Доступ (приоритетная очередь) | Показывается только при подтверждённом тарифе Lite |
| **Pro** | Все модели + расширенные лимиты | ✅ Доступ + обучение на файлах | Показывается только при подтверждённом тарифе Pro |
| **Ultra** | Безлимит | ✅ Доступ + приватные модели + поддержка 24/7 | Показывается только при подтверждённом тарифе Ultra |

**Правила:**
- `DEFAULT_DEMO_PLAN` **не существует**. Free всегда Free.
- Тариф и entitlements приходят из `usePlan()` → backend. Никакого `localStorage` для прав.
- Demo-сценарий — не тариф. Помечается баннером «Демо: ...».
- Цены **убраны из интерфейса** до решения владельца.
- Кнопка «Улучшить план» открывает модалку с тарифами **без цен** (плейсхолдеры), оплаты нет.

---

## 5. АРХИТЕКТУРА ХРАНЕНИЯ ДАННЫХ

### 5.1 Категории и источники истины

| Категория | MVP (localStorage/IndexedDB) | Production (backend) | Примечание |
|-----------|------------------------------|---------------------|------------|
| UI preferences | `darkmind:v2:ui-prefs` (localStorage) | backend database | |
| Account data | `darkmind:v2:account` (localStorage) | backend database | avatar metadata здесь |
| Project data | `darkmind:v2:projects` (localStorage) | backend database | |
| Personal memory | `darkmind:v2:personal-memory` (IndexedDB) | backend database (opt-in) | |
| Collective knowledge | `darkmind:v2:collective-knowledge` (localStorage) | backend database (opt-in) | **Не localStorage по умолчанию** — только с opt-in |
| Chat history | `darkmind:v2:chat-history` (localStorage) | backend database (opt-in) | |
| Task history | `darkmind:v2:task-history` (localStorage) | backend database (opt-in) | |
| File metadata | `darkmind:v2:files-metadata` (localStorage) | backend database | |
| File binary content | `darkmind:v2:files-content` (IndexedDB) | backend database (opt-in) | Лимит 2 MB (предварительно) |
| Avatar metadata | `darkmind:v2:avatar-metadata` (localStorage) | backend database (opt-in) | В `account` |
| Avatar binary content | `darkmind:v2:avatar-content` (IndexedDB) | backend database (opt-in) | Лимит 5 MB (предварительно) |

### 5.2 Три операции
1. **Локальное сохранение** — клиент пишет в localStorage/IndexedDB.
2. **Серверная синхронизация** — API-вызовы для синхронизации с backend (когда он будет).
3. **Передача в коллективную систему** — отдельная операция с **явным opt-in** пользователя (галочка, подтверждение, возможность отозвать).

### 5.3 Приватность
- Personal memory, Chat history, Task history — **никогда** не уходят в Collective Knowledge без opt-in.
- Collective Knowledge работает **только** с opt-in.
- Нет «значений по умолчанию» для согласий — пользователь должен активно включить.

---

## 6. ФАЙЛЫ И АВАТАР (ЕДИНАЯ ВЕРСИЯ)

### 6.1 Метаданные файлов
- Поля: `id`, `name`, `size`, `type`, `projectId`, `createdAt`, `updatedAt`.
- **Нет `dataUrl`** — бинарное содержимое отдельно в IndexedDB.

### 6.2 Бинарное содержимое
- **IndexedDB** (`darkmind:v2:files-content`, `darkmind:v2:avatar-content`).
- Лимиты: 2 MB (файлы), 5 MB (аватар) — **предварительные**, требуют обоснования.

### 6.3 Жизненный цикл аватара (MVP)
1. Пользователь нажимает аватар в Sidebar → открывается модалка.
2. Выбор файла (`accept="image/*"`) → **проверка типа и размера** клиент-side.
3. **Preview** в модалке (через `URL.createObjectURL`).
4. Кнопки: «Сохранить» / «Отмена».
5. При сохранении: бинарное → IndexedDB, метаданные (name, size, type) → localStorage в `account.avatarMetadata`.
6. После перезагрузки: читаем метаданные → если есть бинарное в IndexedDB → `URL.createObjectURL` для отображения.
7. При смене/удалении: `URL.revokeObjectURL` старого + удаление из IndexedDB + обновление метаданных.
8. Аватар отображается **одинаково** в Sidebar, TopBar меню, странице Profile.

### 6.4 Обработка ошибок
- `quota exceeded` (IndexedDB полон) — тост ошибки, не сохранять.
- `missing binary content` (метаданные есть, бинарного нет) — показать инициалы, предложить загрузить заново.
- `corrupted record` — предложить удалить и загрузить заново.
- Нет гарантии сохранности после очистки браузером / IndexedDB.

---

## 7. МОДЕЛИ И MODEL GATEWAY

- **Frontend не содержит серверных секретов** (API-ключи). Никаких `VITE_*_KEY`, `sk-*` в бандле.
- Model Gateway — **только на сервере**. Frontend вызывает `/api/chat`, `/api/task` и т.п.
- `config/models.ts` — только конфигурация UI (название, провайдер, isFree, constraints, документация).
- Диапазоны параметров (`tempRange`, `maxTokensRange`) — **только из официальной документации провайдера**. Если нет — `'TBD'`.
- NVIDIA NIM — все диапазоны `'TBD'`, `verificationStatus: 'tbd'`, `documentation: 'TBD'`.
- Fallback, таймауты, retry, учёт токенов/стоимости — **серверная ответственность**.

---

## 8. АНАЛИТИКА (ЦЕЛЕВАЯ)

- Периоды: **7 дней / 30 дней / 90 дней / Произвольный («От» — «До»)**. **Нет «14 дней»**.
- Выбор периода → **пересчёт данных** (токены, запросы, расход в ₽, активность по дням).
- Графики: 
  - Распределение токенов по моделям — полосы с правильной шириной (flex/grid, не `width: 0%`).
  - Активность по дням — столбцы с явной высотой контейнера (не `%` без родителя).
- Показатели: модель, входные/выходные токены, всего токенов, запросов, период, расчётная стоимость в ₽ (по тарифам провайдеров).
- Кнопки экспорта (CSV, PDF, периодичность) — **скрыты или «Скоро»** до реализации.

---

## 9. НАСТРОЙКИ (8 РАЗДЕЛОВ ПО ТЗ)

Точная структура уточняется по ТЗ. Предварительно:
1. **Общие** — язык, автосохранение, запуск при старте.
2. **Внешний вид** — тема (рабочая light/dark), плотность, анимации.
3. **Интеграции** — MCP серверы (статус «Не проверяется»), подключённые сервисы.
4. **Безопасность** — 2FA, сессии, входы, экспорт/удаление данных.
5. **Данные** — синхронизация, Collective Knowledge (opt-in, отзыв, удаление), локальное хранилище.
6. **AI / Модели** — настройки Model Gateway (пока placeholder), дефолтная модель.
7. **Уведомления** — в-app, email, push, типы событий.
8. **Дополнительно** — экспериментальные фичи, диагностика, логгирование.

---

## 10. КОМАНДЫ И DoD (ЧЕСТНЫЕ)

### 10.1 Существующие команды (`package.json`)
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview"
  }
}
```
**НЕТ:** `npm run test`, `npm run audit`, `audit-capture.mjs` — их нужно **создать**.

### 10.2 DoD по блокам (реальные критерии)

| Блок | STATIC (tsc/lint/build) | UNIT (Vitest) | INTEGRATION (Playwright) | RUNTIME (ручные сценарии) | VISUAL (скриншоты) |
|------|------------------------|---------------|--------------------------|---------------------------|-------------------|
| 0    | ✅ после реализации    | ✅ после добавления тестов | ❌ пока нет | ✅ ручная проверка контрактов | ❌ не применимо |
| A    | ✅                     | ✅             | ❌                        | ✅                         | ✅ 14×5 вьюпортов |
| B    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| F    | ✅                     | ✅             | ✅                        | ✅                         | ❌ не применимо |
| C    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| D    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| E    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| G    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| H    | ✅                     | ✅             | ✅                        | ✅                         | ✅ 14×5 вьюпортов |
| I    | ✅                     | ❌             | ❌                        | ✅                         | ❌ |

**VISUAL DoD:** 14 маршрутов × 5 вьюпортов (390, 768, 1024, 1440, 1920) = 70 скриншотов. **0px horizontal overflow** на всех. Скрипт аудита нужно написать.

---

## 11. ОСТАТОЧНЫЕ TBD (ТРЕБУЮТ РЕШЕНИЯ)

| TBD | Что нужно | Кто решает |
|-----|-----------|------------|
| NVIDIA NIM `tempRange` / `maxTokensRange` | Официальная документация NVIDIA | Владелец / бэкенд |
| Реальные лимиты тарифов (dailyTokens, monthlyRequests) | Бизнес-решение | Владелец |
| Официальные ограничения OpenAI, Anthropic, Mistral, Local | Документация провайдеров | Бэкенд / владелец |
| Миграция legacy-ключей (`darkmind:*` → `darkmind:v2:*`) | План миграции + тесты | Команда |
| Vitest + Playwright настройка | Конфигурация тестов | Команда |
| Скрипт аудита скриншотов (`audit-capture.mjs`) | Написать с нуля | Команда |
| Backend интеграция (Model Gateway, Account, Projects, Collective) | Работающий бэкенд | Бэкенд-команда |
| Точная структура 8 разделов настроек | ТЗ (уточнить у владельца) | Владелец |

---

## 12. ЧТО НУЖНО СДЕЛАТЬ ПЕРЕД СТАРТОМ БЛОКА 0

1. **Исправить документы** — убрать все ложные ✅, синхронизировать с этим планом (готово этим коммитом).
2. **WIP-ветка с 6 локальными правками** — sidebar collapse, avatar modal, live analytics, subscription modal и т.д. (отдельная ветка, не в master).
3. **Локально запустить:** `npm ci && npx tsc --noEmit && npm run lint && npm run build` — прислать вывод.
4. **Подтвердить ТЗ** на 8 разделов настроек.
5. **Письменное разрешение владельца** на старт Блока 0.

---

**ВЕРДИКТ:** Документы теперь описывают **целевое состояние**, а не вымышленное текущее. Все противоречия аудитора (D-01…D-11) устранены. Жду решения по 5 пунктам выше и письменного разрешения на старт Блока 0.