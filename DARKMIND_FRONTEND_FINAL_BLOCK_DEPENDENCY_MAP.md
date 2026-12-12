# DARKMIND_FRONTEND_FINAL_BLOCK_DEPENDENCY_MAP.md

**Версия:** 1.6 (после независимого аудита)  
**Дата:** 2026-12-11 (коммит `13fac5d`)  
**Статус:** СХЕМА ЗАВИСИМОСТЕЙ ЦЕЛЕВОГО СОСТОЯНИЯ

---

## 1. ОСНОВНАЯ ЦЕПОЧКА ЗАВИСИМОСТЕЙ

```
Блок 0 (фундамент) → Блок A (дизайн-система) → Блок B (shell) → Блок F (данные) → (Блок C || Блок D || Блок E) → Блок G → Блок H → Блок I
```

### Подробное объяснение:

1. **Блок 0 (фундамент)** — создаёт базовые контракты, которые нужны **всем** остальным блокам:
   - Конфигурация моделей (`config/models.ts`) с валидацией параметров и `verificationStatus: 'tbd'` для неподтверждённых
   - Интерфейсы данных (`data/*.ts`) с CRUD-операциями и миграцией legacy-ключей
   - Сервисы доступа к данным (`services/*`) с валидными контрактами (ChatProvider, TaskRunner, DataService)
   - Иллюстрации (`assets/illustrations/*`) для визуальных компонентов
   - Фундаментальные настройки: `useAppMode()` (режим из маршрута), `usePlan()` (тариф из backend)

2. **Блок A (дизайн-система)** — создаёт единую визуальную основу:
   - CSS токены (`--color-*`, `--text-*`, `--space-*`)
   - Общие компоненты (`StatCard`, `EmptyState`, `ProgressBar`, `DemoBadge`, `Button`, `Card`, `Modal`, `Dropdown`, `Toast`, `Tooltip`, `Input`)
   - Система тем (рабочая light/dark через класс на `<html>`)
   - Типографика: токены `h1`–`h6`, `body`, `body-sm`, `caption`, `mono` — **никаких `text-[10px]`**
   - Валидация форм (Zod/Yup или нативная)

3. **Блок B (shell)** — формирует основной интерфейс:
   - `Sidebar` с фиксированной шириной (expanded: 280px / collapsed: 72px) — **статичные Tailwind-классы**, никаких `w-[${sidebarWidth}px]`
   - `TopBar` с правильным расположением поиска (≤480px: иконка → полноэкранный ввод)
   - `MainLayout` с правильной геометрией: **нет `lg:pr-72` на страницах без RightPanel**
   - `RightPanel` только на `/workspace` и `/darkmind*`
   - `AppModeProvider` — режим определяется из `window.location.pathname`, не сохраняется

4. **Блок F (данные)** — реализует CRUD-операции, нужные страницам:
   - `useProjects()` — проекты (валидация, миграция `darkmind:*` → `darkmind:v2:*`)
   - `useMemory()` — память (personal в IndexedDB, collective в localStorage с opt-in)
   - `useFiles()` — файлы (метаданные в localStorage, бинарное в IndexedDB, лимит 2MB)
   - `useChatHistory()` — история чатов
   - `useTaskHistory()` — история задач
   - `useAccount()` — аккаунт (включая avatar metadata)
   - `useSettings()` — настройки (UI preferences)
   - Все репозитории: типизированные ошибки, состояния загрузки, оптимистичные обновления

5. **Блок C (Dashboard)** — требует F + A + 0:
   - Сводка из единого слоя данных (не `Math.random()`)
   - Статистика проектов, памяти, активности
   - Графики с реальными данными
   - Период 7/30/90/кастомный → пересчёт данных

6. **Блок D (AI Workspace)** — требует F + 0 + A:
   - История чатов из `useChatHistory()`
   - Выбор модели из `MODEL_CONFIGS` (только `isFree: true` для Free-тарифа)
   - DemoChatProvider с баннером «Демо: модель не подключена»
   - Реальные API-запросы после backend

7. **Блок E (DARKMIND)** — требует F + 0 + A:
   - Постановка задач
   - DemoTaskRunner с баннером «Демо: система не подключена»
   - Специализации (Teacher, Tutor, Curator, Developer, Researcher, Creator, Analyst) — **внутри DARKMIND**, не маршруты
   - Автономная оркестрация после backend

8. **Блок G (Analytics)** — требует F + C + A:
   - Показатели токенов, расходов в ₽ (по тарифам провайдеров)
   - Календарь для фильтрации («От» — «До»)
   - Графики: распределение токенов (flex/grid), активность по дням (явная высота контейнера)
   - Кнопки экспорта — скрыты или «Скоро»

9. **Блок H (Settings, Profile)** — требует F + 0 + A:
   - 8 разделов настроек (по ТЗ, уточнить у владельца)
   - Аватар: IndexedDB (бинарное) + localStorage (метаданные в `account.avatarMetadata`) → preview → подтверждение → везде одинаковый
   - Тариф пользователя из `usePlan()` (backend)
   - Collective Knowledge: opt-in, отзыв, удаление

10. **Блок I (очистка)** — зависит от B и F:
    - Удаление мёртвого кода: `components/Sidebar/Sidebar.tsx`, `components/TopBar/TopBar.tsx`, `ChatWorkspace.tsx`, `ModeSelectionPanel.tsx`, `ChatInterface.tsx`, `ModesGallery.tsx`, `ModeWorkspace.tsx`, 4 mode-компонента, `useChatHistory` (unused), `useRecentItems` (unused), `src/memory/*.md`
    - Удаление маршрутов: `/modes`, `/mode/:modeId`
    - Миграция legacy-ключей localStorage
    - Очистка CSS от неиспользуемых классов

---

## 2. КЛЮЧЕВЫЕ КОНТРАКТЫ БЛОКА 0 (ЦЕЛЕВЫЕ)

### 2.1 Контракты данных (`src/data/*.ts`)
```ts
useProjects()      // CRUD + validate + migrate
useMemory()        // CRUD + opt-in collective sync
useFiles()         // CRUD + IndexedDB binary (2MB limit)
useChatHistory()   // CRUD + validate
useTaskHistory()   // CRUD
useAccount()       // CRUD + avatar metadata
useSettings()      // CRUD (UI prefs)
```

### 2.2 Конфигурация моделей (`src/config/models.ts`)
```ts
MODEL_CONFIGS: ModelConfig[]  // все verificationStatus: 'tbd' где нет дока
getModelConfig(id: string): ModelConfig | undefined
validateModelConfig(modelId: string, params: any): ValidationResult
// ПРАВИЛО: tempRange/maxTokensRange = 'TBD' если нет официальной документации
```

### 2.3 Сервисы (`src/services/*`)
```ts
ChatProvider   // send, cancel, on(stream|done|error), getStatus
TaskRunner     // submit, cancel, on(progress|result|error|cancel), getStatus
DataService    // базовый класс с валидацией, ошибками, loading states
```

### 2.4 AppModeProvider
```ts
useAppMode(): 'ai-workspace' | 'darkmind'  // из window.location.pathname
// Никакого localStorage/IndexedDB для режима
```

---

## 3. ТАБЛИЦА ЗАВИСИМОСТЕЙ МЕЖДУ БЛОКАМИ

| Блок | Входы (от предыдущих блоков) | Выходы (к потреблению другими блоками) |
|------|------------------------------|------------------------------------------|
| **0** | — | Контракты данных (useProjects, useMemory, useFiles, useChatHistory, useTaskHistory, useAccount, useSettings), ModelConfig, ChatProvider, TaskRunner, DataService, AppModeProvider, usePlan |
| **A** | 0 | CSS-токены, типографика (h1–h6, body, body-sm, caption, mono), тема light/dark, общие компоненты (StatCard, EmptyState, ProgressBar, DemoBadge, Button, Card, Modal, Dropdown, Toast, Tooltip, Input), валидация форм |
| **B** | A | Sidebar, TopBar, MainLayout, RightPanel, AppModeProvider wiring, поиск ≤480px |
| **F** | 0 | CRUD-хуки: useProjects, useMemory, useFiles, useChatHistory, useTaskHistory, useAccount, useSettings (репозитории с валидацией, типизированными ошибками, loading states) |
| **C** | F, A, 0 | Dashboard: сводка из единого слоя данных, статистика, графики с реальными данными, период 7/30/90/кастомный |
| **D** | F, 0, A | AI Workspace: история чатов, выбор модели из MODEL_CONFIGS, DemoChatProvider |
| **E** | F, 0, A | DARKMIND: постановка задач, DemoTaskRunner, специализации — внутри DARKMIND, не маршруты |
| **G** | F, C, A | Analytics: токены и расходы в ₽, календарь «От»/«До», графики, экспорт «Скоро» |
| **H** | F, 0, A | Settings (8 разделов), Profile, аватар (IndexedDB + localStorage метаданные), тариф из usePlan(), Collective Knowledge opt-in |
| **I** | B, F | Будет удалён мёртвый код, будут удалены маршруты /modes и /mode/:modeId, миграция legacy-ключей |

---

## 4. ПРОВЕРКА НА ЦИКЛИЧЕСКИЕ ЗАВИСИМОСТИ

| Было (ошибочно) | Будут (целевые) |
|-----------------|-------------------|
| C → F → D → E → C | **F → (C \|\| D \|\| E) → G → H → I** |
| F зависел от страниц | **F реализуется ДО страниц**, используя только контракты из Блока 0 |

**Как проверяется отсутствие циклов (по таблице раздела 3, а не на словами):** каждый блок берёт входы только из выходов блоков, стоящих РАНЕЕ в цепочке 0 → A → B → F → (C || D || E) → G → H → I. Блок 0 не имеет входов. Блок F берёт только из 0. Страницы C/D/E берут из F, A, 0. G берёт из F, C, A. H берёт из F, 0, A. I берёт из B, F. Обратных ссылок (от более позднего блока к более раннему) нет — цепочка ациклична, циклов нет.

---

## 5. DoD ПО БЛОКАМ (РЕАЛЬНЫЕ, БЕЗ ЛОЖНЫХ ✅)

Единая таблица DoD находится только в PLAN (раздел 10.2). Этот документ на неё ссылается; дублирования таблицы здесь нет. Статус всех блоков — «требуется»/«не выполнено»; никаких ✅ без доказательств не ставится.

**VISUAL DoD детально:** 14 маршрутов × 5 вьюпортов (390, 768, 1024, 1440, 1920) = 70 скриншотов. **0px horizontal overflow** на всех. Скрипт `audit-capture.mjs` не существует — нужно писать с нуля.

---

## 6. ОСТАТОЧНЫЕ TBD (БЛОКИРУЮТ ЗАВЕРШЕНИЕ СООТВЕТСТВУЮЩИХ БЛОКОВ)

| TBD | Блокирует | Что нужно | Ответственный |
|-----|-----------|-----------|---------------|
| NVIDIA NIM `tempRange` / `maxTokensRange` | 0, D, E | Официальная документация NVIDIA | Владелец / бэкенд |
| Реальные лимиты тарифов | 0, H | Бизнес-решение | Владелец |
| Официальные ограничения провайдеров | 0 | Документация OpenAI, Anthropic, Mistral, Local | Бэкенд / владелец |
| Миграция legacy-ключей | I | План + тесты | Команда |
| Vitest + Playwright настройка | Все (UNIT/INTEGRATION) | Конфигурация | Команда |
| `audit-capture.mjs` скрипт | Все (VISUAL) | Написать с нуля | Команда |
| Backend интеграция | 0, 2, 4, 6 | Работающий бэкенд | Бэкенд-команда |
| 8 разделов настроек (ТЗ) | H | Сверить с полным ТЗ при получении | Владелец |

---

## 7. ИТОГОВЫЕ ДОКУМЕНТЫ (ВЕРСИЯ 1.6)

1. `DARKMIND_FRONTEND_FINAL_IMPLEMENTATION_PLAN.md` — план целевого состояния (версия 1.6)
2. `DARKMIND_FRONTEND_PRE_IMPLEMENTATION_REVIEW.md` — превью с целевыми решениями (версия 1.6)
3. `DARKMIND_FRONTEND_FINAL_BLOCK_DEPENDENCY_MAP.md` — этот документ (версия 1.6)

---

## 8. ЧТО НУЖНО СДЕЛАТЬ ПЕРЕД СТАРТОМ БЛОКА 0

1. **WIP-ветка с 6 локальными правками** (sidebar collapse, avatar modal, live analytics, subscription modal, theme, search) — отдельная ветка.
2. **Локально:** `npm ci && npx tsc --noEmit && npm run lint && npm run build` — вывод владельцу.
3. **ТЗ на 8 разделов настроек** — сверить с полным ТЗ при получении.
4. **Письменное разрешение владельца** на старт Блока 0.

---

**ВЕРДИКТ:** Циклы не обнаружены по таблице §3; формальная проверка графа не выполнялась. Все блоки имеют чёткие входы (контракты из предыдущих) и выходы (готовые к потреблению). Ложные ✅ убраны. Жду 4 пункта выше и разрешения на старт Блока 0.