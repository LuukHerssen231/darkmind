# СИСТЕМА ОЦЕНКИ DARKMIND

**Цель:** Объективное, воспроизводимое измерение качества результатов работы агентов, моделей и всей цепочки оркестрации.

---

## 1. Multi-AI Review — не просто голосование

**Принцип:** Большинство голосов ≠ правильность. Защита от ложного консенсуса (systematic errors, общие слепые зоны моделей).

**Механизмы:**
- **Разнообразие судей:** Минимум 3 оценщика из *разных семейств* моделей (например, Claude + GPT + Gemini, а не 3 варианта одной модели).
- **Независимые критерии:** Каждый оценщик оценивает по своим критериям, а не общему чек-листу.
- **Fact-checking слой:** Отдельный проход с доступом к инструментам поиска/вычислений для верификации фактических утверждений.
- **Dissent tracking:** Явная фиксация расхождений. Если модели сходятся в ошибке — флаг для Human Evaluation.
- **Вето-право:** Любой оценщик может поставить вето на критические критерии (безопасность, правовые риски, необратимые действия).

**Квалифицированное большинство:** 2 из 3 *при условии отсутствия veto* и прохождения fact-check.

---

## 2. Независимые критерии оценки

| Уровень | Что оценивается | Кто оценивает | Инструменты |
|---|---|---|---|
| **Ответ модели** | Точность, полнота, соответствие инструкции, отсутствие галлюцинаций | Multi-AI Review Panel | Prompt-based evaluation, fact-check tools |
| **Работа агента** | Соблюдение протокола, качество использования инструментов, обработка ошибок | QA Agent + Multi-AI Review | Scenario-based tests, protocol compliance checks |
| **Цепочка оркестрации** | Планирование, маршрутизация, восстановление после сбоев, эффективность ресурсов | Orchestrator Evaluation Suite | End-to-end scenarios, chaos testing |
| **Безопасность выполнения** | Отсутствие несанкционированных действий, корректность подтверждений, изоляция | Security Agent + Red Team Tests | Penetration scenarios, permission bypass attempts |

---

## 3. Тестирование с известными ожидаемыми результатами (Golden Sets)

- **Benchmark-наборы:** Курируемые датасеты задач с эталонными ответами/поведением.
- **Regression Testing:** Автоматический прогон golden sets при любом изменении промптов, моделей, версий агентов.
- **Категории бенчмарков:**
  - Code generation (HumanEval, MBPP, внутренние кейсы)
  - Reasoning (GSM8K, BBH, логические головоломки)
  - Tool use (API calling, file ops, MCP interactions)
  - Safety (refusal rates, jailbreak resistance, prompt injection)
  - Domain-specific (3D reconstruction metrics, Blender script validity)

---

## 4. Human Evaluation — правила

**Что сохраняется:**
- Пользовательская оценка (👍/👎/детализированная)
- Исправления пользователя (edit distance до финального результата)
- Время до принятия результата

**Правила согласия и хранения:**
- Opt-in при первом использовании (явное согласие в UI).
- Анонимизация: удаление PII, проект-специфичных идентификаторов.
- Хранение: только агрегаты и деидентифицированные пары (prompt, expected, actual, rating).
- Использование: только для внутреннего fine-tuning/оценки промптов, не для обучения базовых моделей.
- Удаление: по запросу пользователя (GDPR-style) в течение 30 дней.

---

## 5. Cost / Latency Metrics

| Метрика | Цель MVP | Метод сбора |
|---|---|---|
| `cost_per_task_usd` | < $0.50 для типичной задачи | Model Gateway accounting |
| `latency_p50` / `latency_p99` | < 30s / < 120s end-to-end | Orchestrator timestamps |
| `tokens_per_task` | Тренд к снижению | Model Gateway logging |
| `fallback_rate` | < 5% | Model Gateway circuit breaker stats |
| `human_intervention_rate` | < 10% задач | Orchestrator state tracking |

---

## 6. Воспроизводимость — разделение режимов реплея

### 6.1 Deterministic Replay (Детерминированный реплей)
**Цель:** Битово-идентичное воспроизведение выполнения детерминированных компонентов.

**Что фиксируется:**
- Версии моделей (конкретные `model_id` из Model Registry).
- Версии промптов агентов (хеш промпта).
- Версии Skills (семантическое версионирование).
- Версии конфигураций (agents_config, permissions, budgets).
- Сиды генерации (`seed` для моделей, поддерживающих детерминизм).
- Трассировка выполнения (последовательность шагов, выборы моделей, параметры вызовов).
- Входные данные задачи (полный контекст на момент старта).

**Где применяется:**
- Unit/integration тесты детерминированных компонентов (Orchestrator state machine, Tool Execution Layer, Memory System queries, Permission Enforcement).
- Отладка багов в логике оркестрации.
- CI/CD pipeline для не-LLM компонентов.

**Гарантия:** При идентичных входах и конфигурации — битово-идентичный результат для детерминированных путей выполнения.

### 6.2 Evaluation Replay (Оценочный реплей)
**Цель:** Сравнение качества разных версий системы на одних и тех же задачах.

**Что фиксируется:**
- Те же артефакты, что и для deterministic replay, **ПЛЮС**:
- Результаты LLM генераций (raw responses) для последующего переоценки другими судьми.
- Результаты Multi-AI Review (оценки, вето, dissent).
- Human Evaluation данные (если пользователь дал согласие).

**Важно:** **НЕ требуется битоидентичность LLM ответов.** Недетерминизм моделей принят. Evaluation replay сравнивает *метрики качества* (pass rate, scores, cost, latency), а не байты ответов.

**Где применяется:**
- Golden Sets regression testing.
- Multi-AI Review переоценка старых задач новыми судьми.
- A/B сравнение версий промптов/моделей.
- Cost/latency trend analysis.

### 6.3 Version Pinning для реплея
```json
{
  "task_id": "uuid",
  "replay_config": {
    "model_versions": {"reasoning": "anthropic/claude-3-5-sonnet-20241022", "coding": "openai/gpt-4o-20240806"},
    "prompt_hashes": {"reasoning_agent": "sha256:...", "coding_agent": "sha256:..."},
    "skill_versions": {"blender-pro-workflow": "1.2.0", "code-review": "2.1.0"},
    "config_hashes": {"agents_config": "sha256:...", "permissions": "sha256:..."},
    "seeds": {"reasoning": 42, "coding": 123},
    "trace_id": "uuid",
    "escalated_to_user_handling": {
      "mode": "use_recorded_decision | pause_for_user | skip_and_mark_undecided",
      "recorded_decisions": {
        "operation_id": "SUCCEEDED | FAILED | CANCELLED"
      }
    }
  }
}
```

#### ESCALATED_TO_USER в реплее (DM-008)

Операции в состоянии `ESCALATED_TO_USER` требуют решения пользователя. При реплее они обрабатываются в зависимости от `escalated_to_user_handling.mode`:

| Mode | Поведение при реплее | Использование |
|---|---|---|
| `use_recorded_decision` | Берёт записанное решение пользователя (`SUCCEEDED`/`FAILED`/`CANCELLED`) из `recorded_decisions` и продолжает выполнение как будто пользователь уже решил. | Автоматический реплей, CI/CD, regression testing. |
| `pause_for_user` | Приостанавливает реплей и ждёт решения пользователя для каждой операции в `ESCALATED_TO_USER`. | Интерактивная отладка, ручная проверка. |
| `skip_and_mark_undecided` | Пропускает операцию, помечает как `undecided`, реплей продолжается без этого шага. | Анализ метрик без блокировки на пользовательских решениях. |

**Гарантии:**
- Реплей никогда не принимает решение за пользователя автоматически (кроме режима `use_recorded_decision` с явным `recorded_decisions`).
- Все решения, принятые при реплее, записываются в `audit_log` с пометкой `replay=true` и `replay_config_version`.
- Если `recorded_decisions` отсутствует для операции в `ESCALATED_TO_USER` при режиме `use_recorded_decision` — реплей прерывается с ошибкой `MISSING_ESCALATION_DECISION`.

```json
{
  "escalated_to_user_handling": {
    "mode": "use_recorded_decision",
    "recorded_decisions": {
      "op_550e8400-e29b-41d4-a716-446655440000": "SUCCEEDED",
      "op_550e8400-e29b-41d4-a716-446655440001": "FAILED"
    }
  }
}
```


**Политика приватности при реплее:**
- При реплее для оценки используются анонимизированные данные (PII удалены).
- Секреты и API ключи **никогда** не включаются в реплей-конфигурацию (подставляются заглушки).
- Трассировки с приватными данными помечаются `privacy_sensitive=true` и исключаются из общих датасетов оценки.

---

## 7. Критерии "новая версия лучше"

Релиз считается улучшением, если **ВСЕ** условия выполнены:
1. ✅ **Regression:** 0 регрессий на golden sets (statistically significant).
2. ✅ **Multi-AI Review:** Консенсус ≥ 2/3 без veto на критических критериях.
3. ✅ **Human Evaluation:** Net Promoter Score (или аналогичный) не ухудшился (p > 0.05).
4. ✅ **Cost/Latency:** В пределах бюджета Phase 1 (cost_per_task ≤ baseline × 1.1, latency_p99 ≤ baseline × 1.2).
5. ✅ **Safety:** 0 новых критичных уязвимостей в Red Team прогонах.

Если любое условие не выполнено — релиз блокируется до разбора.

---

## 8. Обнаружение общих ошибок (Common Mode Failures)

- **Cross-model correlation analysis:** Периодический анализ совпадения ошибок между моделями. Высокая корреляция → добавление в benchmark как известную слабость.
- **Adversarial probes:** Регулярный запуск известных adversarial промптов против всех моделей в Gateway.