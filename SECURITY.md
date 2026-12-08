# СЛОЙ БЕЗОПАСНОСТИ DARKMIND

**Принципы:** Минимальные привилегии, изоляция, аудит, защита в глубине.

---

## Три независимых механизма защиты

Security Agent **не является** единственной линией обороны.

| Механизм | Ответственность | Реализация | Независимость |
|---|---|---|---|
| **1. Security Agent (Анализ)** | Выявление рисков, аномалий, подозрительных паттернов в поведении агентов. Контекстный анализ намерений. | LLM-based monitor + эвристики. Генерирует *предупреждения* и *рекомендации* к Permission Enforcement. | Только советует. Не блокирует исполнение напрямую. |
| **2. Permission Enforcement (Детерминированная проверка)** | Жесткая, детерминированная проверка: `allow(agent, action, params) → bool`. Никаких LLM в критическом пути. | Policy Engine (OPA/Rego или кастомный rule engine). Правила загружаются из конфигурации/БД. | **Главный гард.** Блокирует до исполнения. Работает даже если Security Agent скомпрометирован. |
| **3. Execution Layer (Исполнение)** | Изолированное выполнение разрешенных операций. Песочница для кода, файловая система, сетевой доступ. | Sandbox Abstraction Layer (см. ниже). Конкретные бэкенды: nsjail/seccomp (Linux), Job Objects (Windows), seatbelt/sandbox-exec (macOS). | Исполняет *только* то, что прошло Permission Enforcement. Не принимает решений о разрешениях. |

---

## Sandbox Abstraction Layer (Phase 1)

**Цель:** Единый интерфейс изоляции для всех платформ. Конкретная реализация выбирается в runtime.

### Capability Model (Модель возможностей)

Каждая операция требует набор **capabilities**. Sandbox Backend объявляет, какие capabilities он поддерживает. Перед исполнением происходит **capability validation**.

```python
class SandboxCapability(Enum):
    # Filesystem
    FS_READ        = "fs.read"          # Чтение файлов в workspace
    FS_WRITE       = "fs.write"         # Запись файлов в workspace
    FS_EXECUTE     = "fs.execute"       # Исполнение бинарников в workspace
    
    # Process / Code
    CODE_EXEC      = "code.exec"        # Исполнение пользовательского кода (Python, JS, etc.)
    PROCESS_SPAWN  = "process.spawn"    # Запуск подпроцессов
    
    # Network
    NET_OUTBOUND   = "net.outbound"     # Исходящие сетевые соединения
    NET_INBOUND    = "net.inbound"      # Входящие соединения (listening)
    
    # System
    SYS_ADMIN      = "sys.admin"        # Привилегированные операции (mount, namespace)
    SECRET_INJECT  = "secret.inject"    # Инъекция секретов в процесс
    
    # Device / Hardware
    GPU_ACCESS     = "gpu.access"       # Доступ к GPU
```

#### Capability Requirements per Operation

| Операция | Требуемые capabilities | Permission Level |
|---|---|---|
| `model_gateway.generate` | — | Low |
| `memory.search` / `store` | — | Low |
| `web.search` / `fetch` | `NET_OUTBOUND` | Low |
| `code.exec` (Python/JS) | `CODE_EXEC`, `FS_READ`, `FS_WRITE`, `PROCESS_SPAWN` | Medium |
| `fs.read_sandbox` | `FS_READ` | Medium |
| `fs.write_sandbox` | `FS_WRITE` | Medium |
| `fs.read_project` | `FS_READ` | High |
| `fs.write_project` | `FS_WRITE` | High |
| `api.call_external` | `NET_OUTBOUND`, `SECRET_INJECT` | Critical |
| `mcp.blender.*` | `CODE_EXEC`, `FS_READ`, `FS_WRITE`, `GPU_ACCESS` (optional) | Medium |
| `agent.config_update` | — | High |

#### Capability Validation (Перед исполнением)

```python
async def validate_capabilities(backend: SandboxBackend, required: Set[SandboxCapability]) -> ValidationResult:
    supported = await backend.get_capabilities()
    missing = required - supported
    if missing:
        return ValidationResult(
            allowed=False,
            reason=f"Missing capabilities: {missing}",
            error_code="CAPABILITY_MISSING",
            missing_capabilities=list(missing)
        )
    return ValidationResult(allowed=True)
```

---

### Расширенный интерфейс SandboxBackend

```python
class SandboxBackend(ABC):
    @abstractmethod
    async def create(self, config: SandboxConfig) -> SandboxHandle: ...
    
    @abstractmethod
    async def execute(self, handle: SandboxHandle, cmd: Command) -> ExecutionResult: ...
    
    @abstractmethod
    async def terminate(self, handle: SandboxHandle) -> None: ...
    
    @abstractmethod
    async def get_limits(self) -> ResourceLimits: ...
    
    @abstractmethod
    async def get_capabilities(self) -> Set[SandboxCapability]: ...
    
    @abstractmethod
    async def health_check(self) -> HealthStatus: ...

class SandboxConfig:
    workspace_path: Path
    allowed_paths: List[Path]
    network_policy: NetworkPolicy
    resource_limits: ResourceLimits
    env_vars: Dict[str, str]
    required_capabilities: Set[SandboxCapability]  # НОВОЕ: явное объявление потребностей
    secrets: List[SecretRef]                        # Секреты для инъекции

class HealthStatus:
    healthy: bool
    reason: Optional[str]
    capabilities: Set[SandboxCapability]
    resource_usage: ResourceUsage
```

---

### Поддерживаемые бэкенды (Phase 1) — Честная матрица возможностей

| Capability | Linux (nsjail/seccomp) | Windows (Job Objects) | macOS (sandbox-exec) |
|---|---|---|---|
| `FS_READ` | ✅ Full | ✅ Full | ✅ Full |
| `FS_WRITE` | ✅ Full (chroot/overlayfs) | ⚠️ Limited (ACL virtualization) | ⚠️ Limited (profile-based) |
| `FS_EXECUTE` | ✅ Full | ✅ Full | ⚠️ Limited |
| `CODE_EXEC` | ✅ Full (seccomp filtered) | ✅ Full (Job Object) | ⚠️ Limited (no seccomp) |
| `PROCESS_SPAWN` | ✅ Full | ✅ Full | ⚠️ Limited |
| `NET_OUTBOUND` | ✅ Full (proxy + allowlist) | ⚠️ Proxy only (Phase 1) | ⚠️ Proxy only (Phase 1) |
| `NET_INBOUND` | ❌ Blocked | ❌ Blocked | ❌ Blocked |
| `SYS_ADMIN` | ❌ Blocked (no CAP_SYS_ADMIN) | ❌ Blocked | ❌ Blocked |
| `SECRET_INJECT` | ✅ Full (env/file) | ✅ Full (env) | ✅ Full (env) |
| `GPU_ACCESS` | ⚠️ Via device passthrough | ⚠️ Via WDDM | ❌ Not supported |

**Легенда:** ✅ Full — полная поддержка; ⚠️ Limited — частичная/ограниченная; ❌ Blocked — не поддерживается.

> **Важно:** Windows и macOS бэкенды в Phase 1 имеют ограничения. `NET_OUTBOUND` работает только через HTTP-прокси с allowlist. Прямые сокеты и `NET_INBOUND` заблокированы. `GPU_ACCESS` на macOS не поддерживается в Phase 1.

---

### Capability Validation в Permission Enforcement

```python
class PermissionEnforcement:
    async def check_and_execute(
        self,
        agent_role: str,
        tool_name: str,
        params: dict,
        sandbox_backend: SandboxBackend
    ) -> ExecutionResult:
        # 1. Проверка allowlist/denylist
        if not self.allowlist.allows(agent_role, tool_name):
            return ExecutionResult(allowed=False, error_code="NOT_ALLOWED")
        
        # 2. Определение требуемых capabilities для tool
        required_caps = TOOL_CAPABILITY_MAP[tool_name]
        
        # 3. Capability validation
        validation = await validate_capabilities(sandbox_backend, required_caps)
        if not validation.allowed:
            # В DEGRADED режиме — специальная ошибка
            if sandbox_backend.is_degraded():
                return ExecutionResult(allowed=False, error_code="SANDBOX_DEGRADED", 
                                       missing_capabilities=validation.missing_capabilities)
            return ExecutionResult(allowed=False, error_code="CAPABILITY_MISSING",
                                   missing_capabilities=validation.missing_capabilities)
        
        # 4. Permission level check (user confirmation для High/Critical)
        perm_level = TOOL_PERMISSION_LEVEL[tool_name]
        if perm_level in (HIGH, CRITICAL):
            if not await self.request_user_confirmation(tool_name, params):
                return ExecutionResult(allowed=False, error_code="USER_DENIED")
        
        # 5. Исполнение
        return await sandbox_backend.execute(...)
```

---

### Fallback-поведение при недоступности изоляции (DEGRADED Mode) — per-operation evaluation (DM-007)

#### Доступные capabilities по бэкенду (не глобальный режим)

Вместо всеили-или-ничего режима, каждый бэкенд сообщает, какие именно capabilities он поддерживает. Каждая операция оценивается индивидуально: операция разрешена, только если все её требуемые capabilities входят в множество доступных capabilities выбранного бэкенда.

```python
async def determine_available_capabilities() -> Dict[str, Set[SandboxCapability]]:
    """Возвращает доступные capabilities по каждому здоровому бэкенду."""
    backends = [LinuxBackend(), WindowsBackend(), MacOSBackend()]
    result = {}
    for backend in backends:
        health = await backend.health_check()
        if health.healthy:
            result[backend.name] = health.capabilities
    return result


def select_backend(available: Dict[str, Set[SandboxCapability]]) -> Optional[str]:
    """Выбирает бэкенд с наибольшим набором capabilities (Linux приоритетнее)."""
    priority = ["Linux", "Windows", "macOS"]
    best = None
    best_size = -1
    for name in priority:
        if name in available and len(available[name]) > best_size:
            best = name
            best_size = len(available[name])
    return best


async def can_execute_operation(
    operation: str,
    required_caps: Set[SandboxCapability],
    available_caps: Set[SandboxCapability]
) -> bool:
    """Per-operation capability evaluation.

    Операция разрешена только если все требуемые capability доступны в выбранном бэкенде.
    Каждая операция проверяется индивидуально — нет глобального all-or-nothing режима.
    """
    return required_caps.issubset(available_caps)
```

#### Per-operation поведение в ограниченном режиме

Когда ни один бэкенд не поддерживает полный набор (`CODE_EXEC` + `FS_WRITE`), система не переходит в глобальный `DEGRADED`, а оценивает каждую операцию по отдельности через `can_execute_operation()`:

| Операция | Требуемые capabilities | Разрешена если доступны | Пример: только `FS_READ` | Пример: только `NET_OUTBOUND` |
|---|---|---|---|---|
| `model_gateway.generate` | — | Всегда | ✅ | ✅ |
| `memory.search` | — | Всегда | ✅ | ✅ |
| `web.search` / `fetch` | `NET_OUTBOUND` (via proxy) | `NET_OUTBOUND` | ❌ | ✅ |
| `code.exec` | `CODE_EXEC`, `FS_READ`, `FS_WRITE`, `PROCESS_SPAWN` | все четыре | ❌ | ❌ |
| `fs.read_sandbox` | `FS_READ` | `FS_READ` | ✅ | ❌ |
| `fs.write_sandbox` | `FS_WRITE` | `FS_WRITE` | ❌ | ❌ |
| `fs.read_project` | `FS_READ` | `FS_READ` | ✅ | ❌ |
| `fs.write_project` | `FS_WRITE` | `FS_WRITE` | ❌ | ❌ |
| `api.call_external` | `NET_OUTBOUND`, `SECRET_INJECT` | оба | ❌ | ❌ |
| `mcp.blender.read` | `CODE_EXEC`, `FS_READ` | оба | ❌ | ❌ |
| `mcp.blender.write` | `CODE_EXEC`, `FS_READ`, `FS_WRITE`, `GPU_ACCESS` | все четыре | ❌ | ❌ |
| `agent.config_update` | — | Всегда (требует подтверждения) | ❌ (без sandbox изоляции) | ❌ (без sandbox изоляции) |

**Правила per-operation evaluation:**
1. Каждая операция проверяется через `can_execute_operation()` — требуемые capabilities должны быть подмножеством доступных capabilities выбранного бэкенда.
2. Если операция недоступна из-за отсутствующих capabilities — возвращается `SANDBOX_CAPABILITY_MISSING` со списком отсутствующих capabilities, а не глобальная ошибка `SANDBOX_DEGRADED`.
3. Операции без требуемых capabilities (`model_gateway.generate`, `memory.search`) всегда разрешены (не требуют sandbox).
4. `web.search`/`fetch` разрешены если доступен `NET_OUTBOUND` через прокси — даже когда sandbox недоступен.
5. High/Critical операции (`fs.write_project`, `agent.config_update`, `api.call_external`) требуют sandbox изоляции; без подходящего бэкенда они блокируются.
6. Событие `SANDBOX_CAPABILITY_MISSING` записывается в `audit_log` с деталями платформы, доступных capabilities, требуемых capabilities и причины.
7. Пользователь уведомляется о том, какие именно операции недоступны и почему (какие capabilities отсутствуют).

#### Component Availability Matrix

| Component | Required For | FULL Mode | DEGRADED Mode | Failure Behavior |
|---|---|---|---|---|
| Sandbox Backend (Linux) | `CODE_EXEC`, `FS_WRITE`, `FS_READ` | ✅ Primary | ❌ Unavailable | → DEGRADED |
| Sandbox Backend (Windows) | `CODE_EXEC`, `FS_WRITE` (limited) | ⚠️ Fallback | ❌ Unavailable | → DEGRADED |
| Sandbox Backend (macOS) | `CODE_EXEC` (limited), `FS_WRITE` (limited) | ⚠️ Fallback | ❌ Unavailable | → DEGRADED |
| HTTP Proxy | `NET_OUTBOUND` | ✅ | ✅ | → `NET_OUTBOUND` blocked |
| Secrets Injection | `SECRET_INJECT` | ✅ | ❌ (no sandbox) | → Critical ops blocked |
| GPU | `GPU_ACCESS` | ⚠️ Optional | ❌ | → Blender GPU ops degraded |

---

## Permission Model (Ролевая модель)

| Уровень | Описание | Примеры инструментов | Подтверждение пользователя |
|---|---|---|---|
| **Низкий (Read/Analyze)** | Чтение, анализ, генерация текста, векторный поиск | `model_gateway.generate`, `memory.search`, `web.search` | Не требуется |
| **Средний (Execute/Compute)** | Выполнение кода (песочница), безопасные MCP (read-only), файловые операции в песочнице | `code.exec`, `mcp.blender.read`, `fs.read_sandbox` | Не требуется (в рамках песочницы) |
| **Высокий (Write/Config)** | Изменение файлов проекта, конфигурации агентов, запись в БД | `fs.write_project`, `agent.config_update`, `db.write` | **Требуется** — привязка к конкретному пути/ключу |
| **Критический (External/Irreversible)** | Внешние API, деплой, удаление данных, отправка сообщений, расход бюджета > порога | `api.call_external`, `deploy`, `fs.delete`, `budget.spend` | **Требуется** — привязка к точным параметрам операции |

---

## Tool Allowlist / Denylist

**Принцип:** Default-deny. Явный allowlist на пару `(agent_role, tool_name)`.

**Конфигурация (пример):**
```yaml
allowlist:
  - role: "coding_agent"
    tools: ["code.exec", "fs.read_sandbox", "fs.write_sandbox", "model_gateway.generate"]
    conditions:
      - "fs.write_sandbox.path.starts_with('/workspace/')"
  - role: "research_agent"
    tools: ["web.search", "web.fetch", "memory.search", "model_gateway.generate"]
denylist:
  - tool: "api.call_external"
    reason: "Requires Critical confirmation"
```

**Условия (Conditions):** Поддержка предикатов над параметрами вызова (пути, лимиты, домены).

---

## Подтверждение пользователя — привязка к действию

1. **Контекст запроса:** Orchestrator → Permission Enforcement → запрос подтверждения с полными параметрами: `{tool, params, risk_level, estimated_cost, affected_resources}`.
2. **UI/CLI:** Пользователь видит *точную* операцию (не абстрактное "разрешить агенту работать").
3. **Нонс/Токен:** Подписанный токен подтверждения с TTL (например, 5 мин), привязанный к хэшу параметров.
4. **Одноразовость:** Токен инвалидируется после использования. Повторное исполнение требует нового подтверждения.
5. **Защита от replay:** Хранение использованных токенов в БД (или bloom filter) с TTL.

---

## Изоляция исполнения (Agent Runtime) — Детализация Phase 1

### Linux (Primary)
- **Процессы:** `nsjail` с `seccomp` профилем. `seccomp` фильтрует опасные syscalls (`ptrace`, `mount`, `umount2`, `reboot`, `swapon`, `swapoff`, `init_module`, `finit_module`, `delete_module`, `kernel_module`). `execve` **не блокируется полностью** — ограничивается через whitelist разрешённых бинарников внутри workspace, чтобы Python/JS интерпретаторы могли работать. Полный запрет `execve` сделает невозможным исполнение любого кода, включая `code.exec`.
- **Файловая система:** `chroot` / `overlayfs` в `/workspace/{task_id}/` — видит только свой рабочий каталог. Запись вне — блокируется на уровне ОС.
- **Сеть:** По умолчанию — нет доступа. Разрешенные домены — через allowlist в Permission Enforcement (прокси с ACL).
- **Ресурсы:** cgroups v2 — лимиты CPU, RAM, pids, disk I/O.

### Windows
- **Процессы:** Job Objects (лимиты CPU, память, процессов) + AppContainer (если доступен) для файловой/сетевой изоляции.
- **Файловая система:** Виртуализация путей через per-task working directory; запись вне — блокируется ACL.
- **Сеть:** Windows Filtering Platform (WFP) callout driver или простой allowlist через прокси (Phase 1: прокси).
- **Ресурсы:** Job Objects (CPU rate, memory limit, process count).

### macOS
- **Процессы:** `sandbox-exec` (Seatbelt) с профилем `no-network`, `no-file-write` вне workspace.
- **Файловая система:** Sandbox profile ограничивает доступ к `~/workspace/{task_id}/`.
- **Сеть:** Seatbelt `deny network-outbound` + allowlist через прокси.
- **Ресурсы:** `ulimit` / `launchd` лимиты (менее гранулярно, чем cgroups).

---

### ResourceLimits — unified resource limit specification (DM-006)

`ResourceLimits` defines the enforcement boundaries applied per execution. Every `SandboxConfig` carries a `ResourceLimits` instance; the backend enforces them using platform-native mechanisms. `ResourceUsage` reports what was actually consumed.

```python
class ResourceLimits:
    execution_timeout_sec: int          # Hard execution timeout; process is killed when exceeded
    cpu_limit_cores: float              # CPU limit in cores (1.0 = one full core)
    memory_limit_mb: int                # RAM limit in megabytes; OOM kill when exceeded
    max_processes: int                  # Maximum child processes (including the sandboxed process)
    max_open_files: int                 # Maximum open file descriptors
    disk_read_mb: Optional[int]         # Max disk read (MB) per execution; None = unlimited
    disk_write_mb: Optional[int]        # Max disk write (MB) per execution; None = unlimited
    network_allowlist: List[str]        # Allowed outbound domains/IPs; empty = all blocked
    network_blocked_by_default: bool    # Default deny for outbound network
    filesystem_readonly: bool           # If True, workspace is mounted read-only


class ResourceUsage:
    cpu_seconds_used: float             # CPU time consumed (seconds)
    peak_memory_mb: int                 # Peak RSS observed (MB)
    max_rss_mb: int                     # Maximum resident set size (MB)
    processes_spawned: int              # Number of child processes created
    disk_read_bytes: int                # Bytes read from disk
    disk_write_bytes: int               # Bytes written to disk
    network_bytes_sent: int             # Bytes sent over network
    network_bytes_received: int         # Bytes received over network
    timed_out: bool                     # True if execution was killed due to timeout
    killed_by: Optional[str]            # "timeout" | "oom" | "signal" | "user" | None
```

#### Enforcement per platform

| Limit | Linux (nsjail/seccomp + cgroups v2) | Windows (Job Objects) | macOS (sandbox-exec + ulimit) |
|---|---|---|---|
| `execution_timeout_sec` | nsjail `-T` alarm + `SIGKILL` on expiry | `WaitForSingleObject` + `TerminateProcess` | `alarm()`/`setitimer` + `SIGKILL` |
| `cpu_limit_cores` | cgroups v2 `cpu.max` (quota/period) | Job Object CPU rate control | `ulimit` / `launchd` (less granular) |
| `memory_limit_mb` | cgroups v2 `memory.max` → OOM kill | Job Object memory limit → terminate | `ulimit -v` / `launchd` |
| `max_processes` | cgroups v2 `pids.max` | Job Object active process limit | `ulimit -u` |
| `max_open_files` | `RLIMIT_NOFILE` via setrlimit | Job Object handle limits | `ulimit -n` |
| Disk I/O | cgroups v2 `io.max` (when available) | Not enforced in Phase 1 | Not enforced in Phase 1 |
| Network | seccomp blocks socket syscalls; proxy + allowlist | WFP/proxy allowlist | Seatbelt `deny network-outbound` + proxy |
| Filesystem | chroot + overlayfs (workspace only) | Path virtualization + ACL | Seatbelt profile (workspace only) |

#### Process termination guarantees

1. **Timeout kill:** When `execution_timeout_sec` is exceeded, the sandbox backend sends `SIGTERM` (Windows: `CTRL_BREAK_EVENT`), waits up to 5 s, then sends `SIGKILL` (Windows: `TerminateProcess`). The kill is unconditional — a stuck process cannot ignore it.
2. **OOM kill:** When `memory_limit_mb` is exceeded, the platform kills the process (Linux cgroups OOM killer, Windows Job Object termination, macOS `ulimit`). `killed_by` is set to `"oom"`.
3. **User-initiated termination:** `SandboxBackend.terminate()` sends `SIGKILL`/`TerminateProcess` immediately; `killed_by` is set to `"user"`.
4. **No zombie processes:** On backend shutdown or sandbox handle cleanup, all child processes in the sandbox process group are terminated. No process outlives its sandbox handle.
5. **Resource usage reporting:** `ResourceUsage` is populated after every execution (success, timeout, or kill) and surfaced in `ExecutionResult.resource_usage` for audit and billing.

#### Filesystem isolation guarantees

- The sandboxed process sees **only** its workspace directory (`/workspace/{task_id}/` on Linux, per-task directory on Windows/macOS).
- Writes outside the workspace are blocked at the OS level (chroot/overlayfs on Linux, ACL virtualization on Windows, Seatbelt profile on macOS).
- `FS_EXECUTE` allows executing binaries **only** inside the workspace; no system binary execution outside the sandbox.

#### Network isolation guarantees

- Outbound network is **denied by default** on all platforms.
- Allowed destinations are enforced via an allowlist (domains/IPs) checked at the proxy layer (all platforms, Phase 1).
- `NET_INBOUND` (listening) is blocked on all platforms — no inbound connections accepted.
- Direct socket access is restricted via seccomp (Linux), WFP/proxy (Windows), Seatbelt (macOS).

#### Sandbox guarantees — Full vs Limited, escape hatches, known bypasses (DM-021)

| Backend | Garantie | Что означает "Full" | Что означает "Limited" | Известные escape hatches / обходы | Риски Phase 1 |
|---|---|---|---|---|---|
| **Linux (nsjail + seccomp + cgroups v2)** | ✅ Full | Полная изоляция: chroot + overlayfs workspace, seccomp фильтр syscall, cgroups лимиты ресурсов, нет CAP_SYS_ADMIN, нет network без allowlist. | — | `nsjail` misconfig (лишние syscall в whitelist), overlayfs escape через некорректные mount-операции, seccomp bypass через `ptrace` если не заблокирован. | Низкий при правильной конфигурации. |
| **Windows (Job Objects + AppContainer)** | ⚠️ Limited | Job Objects лимиты CPU/памяти/процессов, AppContainer для FS/сеть. | ACL виртуализация путей не всегда блокирует обход через симлинки, нет полного chroot-эквивалента, WFP прокси может пропустить трафик вне allowlist при ошибке конфигурации. | Обход через symlink/junction в виртуализованной директории, Token Manipulation (если процесс повышает привилегии), WFP bypass через прокси-мисконфиг. | Средний — требует тщательной настройки AppContainer. |
| **macOS (sandbox-exec / Seatbelt)** | ⚠️ Limited | Seatbelt профиль ограничивает FS (`~/workspace/{task_id}/`), `deny network-outbound` + allowlist через прокси, `ulimit` лимиты ресурсов. | Нет seccomp-эквивалента (менее гранулярный контроль syscall), `ulimit` менее точный чем cgroups, GPU access не поддерживается. | Обход Seatbelt через уязвимости ядра macOS (редко), доступ к файлам вне профиля через допущенные исключения профиля. | Средний — зависит от версии macOS и качества профиля. |

**Общие правила для всех бэкендов:**
1. **Никакой бэкенд не даёт 100% гарантии безопасности.** "Full" означает максимально доступную изоляцию для платформы, а не отсутствие уязвимостей.
2. `SYS_ADMIN` заблокирован везде — монтирование файловых систем, создание неймспейсов, изменение ядра невозможны.
3. `NET_INBOUND` заблокирован везде — нет входящих соединений, нет прослушивания портов.
4. Секреты инъектируются только в изолированный процесс и только на время вызова.
5. Все escape hatches и инциденты изоляции логируются в `audit_log` как `SANDBOX_BREACH_ATTEMPT`.

**Известные ограничения Phase 1 (честная матрица):**
- Windows: `NET_OUTBOUND` только через HTTP-прокси с allowlist, прямые сокеты недоступны.
- macOS: `GPU_ACCESS` не поддерживается, `CODE_EXEC` ограничен (нет seccomp).
- Все платформы: `SYS_ADMIN` и `NET_INBOUND` заблокированы.
- При不明ной конфигурации бэкенда — считать режим `Limited`, а не `Full`.

---

## Управление секретами

- **Единый источник истины:** Таблица `secrets` в PostgreSQL (зашифрованная, age/libsodium).
- **Никаких дубликатов:** Один и тот же секрет не хранится в нескольких сущностях. Ссылки на секреты — по `key_name` + `project_id`.
- **Доступ:** Только через Permission Enforcement. Агент *никогда* не видит секрет в открытом виде.
- **Инъекция:** При исполнении секрет пробрасывается как env var / файл *только* в изолированный процесс на время вызова (через Sandbox Abstraction Layer).
- **Ротация:** Версионирование секретов (`key_version`). Ротация без перезапуска агентов.
- **Аудит:** Каждый доступ к секрету логируется в `audit_log` (кто, когда, какой секрет, для какой задачи).
- **Environment variables НЕ являются хранилищем секретов.** Использование `os.environ` для секретов запрещено архитектурно.

### Шифрование и защита ключей

**Алгоритм:** `age` (modern file encryption, X25519 + ChaCha20-Poly1305) или `libsodium` (XChaCha20-Poly1305) — современное, аудированное шифрование.

**Ключ шифрования (DEK - Data Encryption Key):**
- Генерируется при инициализации DARKMIND (один раз).
- Хранится **зашифрованным** (KEK - Key Encryption Key) в файле `config/secrets.enc` вне репозитория.
- KEK управляется одним из способов (на выбор при деплое):
  1. **Password-based:** PBKDF2/Argon2 от мастер-пароля администратора (вводится при старте сервиса).
  2. **HSM / Cloud KMS:** AWS KMS, Azure Key Vault, GCP KMS, HashiCorp Vault Transit.
  3. **File-based (dev only):** Локальный файл `config/kek.key` (только для разработки).

**Ротация DEK:**
- Поддерживается через `key_version` в таблице `secrets`.
- Процедура: генерировать новый DEK → перешифровать все секреты → атомарно переключить активный DEK → удалить старый DEK после grace period (24h).
- Старые версии секретов остаются доступны для аудита до `retention_period`.

**Производный ключ (KDF) — параметры:**
- **Password-based KEK:** Argon2id (параметры: memory=64 MiB, iterations=3, parallelism=4, salt=16 байт случайных). PBKDF2 (SHA-256, iterations=210000, salt=16 байт) — только если Argon2id недоступен.
- **Salt:** Генерируется криптографически безопасным генератором (`os.urandom`), хранится рядом с зашифрованным DEK (не секрет).
- **DEK:** 256-bit случайный ключ, генерируется一次 при инициализации, никогда не меняется напрямую — меняется только через ротацию с новым `key_version`.

**HSM / Cloud KMS интерфейс (provider-agnostic):**

```python
class KEKProvider(ABC):
    @abstractmethod
    async def wrap(self, plaintext_dek: bytes) -> bytes: ...          # зашифровать DEK
    @abstractmethod
    async def unwrap(self, wrapped_dek: bytes) -> bytes: ...          # расшифровать DEK
    @abstractmethod
    async def generate_data_key(self, key_spec: str = "AES_256") -> bytes: ...  # сгенерировать DEK внутри HSM
    @abstractmethod
    async def health_check(self) -> bool: ...                         # проверка доступности HSM

class AWSKMSProvider(KEKProvider):   key_id: str; region: str         # aws kms encrypt/decrypt
class AzureKeyVaultProvider(KEKProvider): key_vault_url: str; key_name: str
class GCPKMSProvider(KEKProvider):   key_ring: str; crypto_key: str; location: str
class HashiCorpVaultProvider(KEKProvider): vault_addr: str; mount_path: str; key_name: str
class PasswordProvider(KEKProvider):   argon2id_params: Argon2idParams
class FileProvider(KEKProvider):       kek_path: Path

KEK_PROVIDER: KEKProvider  # выбирается при деплое через переменную окружения KEK_PROVIDER_TYPE
```


### Ротация секретов (API Keys и др.)

```yaml
secret_rotation:
  # Автоматическая ротация для поддерживаемых провайдеров
  auto_rotation:
    enabled: true
    interval_days: 90
    providers: ["github", "gitlab", "aws", "gcp", "azure"]  # поддерживают API для ротации
  
  # Ручная ротация для остальных
  manual_rotation:
    notification_days_before: 30
    required_approval: true
```

**Процесс ротации (без перезапуска):**
1. Админ инициирует ротацию → создаётся новая запись в `secrets` с `key_version + 1`.
2. Старая версия помечается `deprecated_at = now()`, но остаётся активной (overlap period).
3. Новая версия становится `active` после подтверждения работоспособности (health check провайдера).
4. Старая версия удаляется после `grace_period` (default 7 дней).
5. Все агенты автоматически подхватывают новую версию при следующем доступе (кэш с TTL 5 мин).

**Provider-agnostic rotation API (DM-016):**

```python
class SecretRotator(ABC):
    @abstractmethod
    async def rotate(self, secret_id: str, current_version: int) -> RotationResult: ...
    @abstractmethod
    async def health_check(self, secret_id: str) -> bool: ...          # используется перед активацией новой версии
    @abstractmethod
    async def supports_auto_rotation(self) -> bool: ...

class RotationResult:
    new_version: int
    new_secret_value: str           # получено от провайдера API
    activated_at: datetime
    grace_period_days: int
    old_version_revoked_at: Optional[datetime]

class AWSSMSSRotator(SecretRotator):      # AWS Secrets Manager
class GitHubAppRotator(SecretRotator):    # GitHub App token
class GenericAPIRotator(SecretRotator):   # произвольный провайдер через REST API
```

**Механика grace period (overlap):**
- В течение `grace_period` (по умолчанию 7 дней) обе версии секрета (`key_version` и `key_version + 1`) считаются активными.
- Агенты могут использовать любую версию — это позволяет плавному переходу без простоев.
- По истечении `grace_period` старая версия помечается `revoked_at` и больше не выдаётся для инъекции.
- Старые версии сохраняются до `retention_period` (по умолчанию 90 дней) исключительно для аудита и расшифровки исторических данных.
- Если ротация прервана (health check не проходит), новая версия не активируется, старая остаётся единственно активной, админ получает алерт.

**Интеграция с health check:**
- Перед шагом 3 (активация новой версии) выполняется `health_check()` провайдера — проверяется, что новый секрет работает (например, API-запрос с новым ключом возвращает 200).
- Если health check фейлится — ротация откатывается, старая версия остаётся активной, событие `ROTATION_FAILED` записывается в `audit_log`.
- Health check результаты кэшируются с TTL 5 мин, идентично кэшу секретов.


### Безопасность бэкапов

- **Бэкап БД:** `pg_dump` с `--exclude-table-data=secrets` (секреты не попадают в обычный бэкап).
- **Отдельный зашифрованный бэкап секретов:** Экспорт таблицы `secrets` с дополнительным шифрованием (отдельный KEK для бэкапов).
- **Восстановление:** Требует оба KEK (основной + бэкап-ключ).
- **Point-in-time recovery (PITR):** WAL-логи не содержат расшифрованных секретов (шифрование на уровне приложения).

### Изоляция секретов по тенантам и проектам

- Каждый секрет принадлежит конкретному `project_id` (FK → `projects.id`).
- RLS политика на `secrets` ограничивает строки через `project_id` и проверку владельца в `projects.owner_id = current_user_id()`. Runtime app не имеет SELECT на `value_encrypted`.
- DEK шифрует значения секретов; KEK защищает DEK. KEK может быть глобальным (на уровне установки) или проектным (разный KEK для разных проектов — опционально, для усиленной изоляции).
- При доступе к секрету: проверка RLS → получение `value_encrypted` → расшифровка через KEK → инъекция в изолированный процесс. Секрет nunca возвращается в ответ API клиенту.
- AAD (Azure Active Directory) / OIDC интеграция для аутентификации пользователей, управляющих секретами — через внешний Identity Provider, не является частью ядра DARKMIND.

### Ротация и восстановление доступа (Recovery)

- Ротация DEK: генерируется новый DEK → все секреты перешифровываются → атомарное переключение активного DEK → старый DEK хранится в течение grace period (24h) для расшифровки старых данных.
- Ротация secret value (API-ключ): через `SecretRotator` API с grace period overlap (7 дней), после чего старая версия отзывается.
- Восстановление после потери KEK: бэкап секретов зашифрован отдельным KEK; восстановление требует оба ключа (основной + бэкап-ключ).
- Потеря KEK без бэкапа = безвозможная потеря всех зашифрованных секретов (по設計, нельзя взломать шифрование).

### Аудит доступа к секретам

```python
# Runtime roles must use the signed-actor audit API; direct INSERT is denied.
conn.execute(
    "SELECT darkmind.write_audit_event(%s, 'secret_access', 'secret', %s, "
    "jsonb_build_object('key_name', %s, 'purpose', 'tool_execution', 'operation_id', %s), "
    "'SUCCESS', %s)",
    (project_id, str(secret_id), key_name, str(operation_id), request_id),
)
```

- Логируется: `key_name` (не значение!), `purpose`, `operation_id`, `agent_type`, `user_id`.
- Алерты на подозрительные паттерны: доступ не к тем секретам, массовый доступ, доступ вне рабочего времени.

---

---

## Защита от Prompt Injection

**Уровни защиты:**
1. **Input Guardrails (Orchestrator/Gateway):** Детекция injection-паттернов в пользовательском вводе (regex + embedding-based anomaly detection). Блокировка/санитизация до передачи модели.
2. **System Prompt Hardening:** Четкое разделение `system` / `user` / `tool` ролей. Инструкции "ignore previous instructions" — в deny-list для system prompt.
3. **Tool Output Sanitization:** Результаты инструментов проходят через санитайзер перед передачи обратно модели (удаление потенциальных инструкций).
4. **Permission Enforcement:** Даже если инъекция прошла — действие не исполнится без allowlist/подтверждения.

---

## Аудит действий

**Неизменяемый Audit Log (`audit_log` таблица):**
- Все действия уровней **Высокий** и **Критический**.
- Все обращения к секретам.
- Все подтверждения пользователя (включая отказы).
- Все срабатывания Permission Enforcement (allow/deny с причиной).
- Все ошибки исполнения в Agent Runtime.
- События `SANDBOX_DEGRADED`, `SANDBOX_UNAVAILABLE`.

**Защита лога в Phase 0.3.10:** append-only trigger блокирует UPDATE/DELETE обычными ролями. Хэш-цепочка/Merkle-подпись и независимый tamper-evidence verifier НЕ РЕАЛИЗОВАНЫ; это отдельный future control. Superuser/backup compromise находится вне RLS-границы защиты.

---

## Меж-агентные ограничения

- Агенты общаются **только через Orchestrator** (message bus / task queue).
- Прямые вызовы между агентами — запрещены архитектурно.
- Общая память — только через Memory System с проверкой `project_id`.
- Один агент не может изменить конфигурацию другого без подтверждения пользователя (High/Critical).

---

## Политика безопасного отказа (Safe-fail Policy)

**Принцип:** При недоступности какого-либо компонента изоляции система отказывает в выполнении операции, а не выполняет её без изоляции.

| Компонент недоступен | Действие системы | Уведомление пользователя |
|---|---|---|
| Sandbox Backend (все платформы) | Блокируются все операции требующие sandbox (`code.exec`, `fs.write`, `fs.read_project`, `api.call_external`, `mcp.blender.*`) | "Среда изоляции недоступна. Операции с выполнением кода и записью файлов заблокированы." |
| HTTP Proxy (NET_OUTBOUND) | Блокируются `web.search`, `web.fetch`, `api.call_external` | "Сетевой доступ через прокси недоступен. Веб-операции заблокированы." |
| Secrets Injection (SECRET_INJECT) | Блокируются все операции требующие секретов (`api.call_external`) | "Инъекция секретов недоступна. Операции с внешними API заблокированы." |
| Permission Enforcement | **Все** операции блокируются (fail closed) | "Система контроля разрешений недоступна. Все операции приостановлены." |
| RLS / Database isolation | Операции с project-данными блокируются | "Изоляция данных недоступна. Операции с данными проекта заблокированы." |

**Правила безопасного отказа:**
1. **Fail closed:** При любой неопределённости в доступности изоляции — операция блокируется, не выполняется без песочницы.
2. **Никаких fallback на "неизолированное" выполнение:** `code.exec` никогда не выполняется вне sandbox, даже в Dev режиме.
3. **Явное уведомление:** Пользователь получает сообщение о том, какой именно компонент недоступен и какие операции заблокированы.
4. **Аудит:** Все события safe-fail логируются в `audit_log` с кодом `SAFE_FAIL` и деталями компонента.
5. **Авто-восстановление:** Когда компонент становится доступен снова (health_check проходит), операции автоматически разблокируются без вмешательства пользователя.

## Минимальный Security Layer (Phase 1) — Чек-лист готовности

- [ ] Permission Enforcement engine (OPA/Rego или кастомный) с allowlist/denylist.
- [ ] Ролевая модель (4 уровня) + маппинг агентов на роли (Phase 1: orchestrator, reasoning).
- [ ] UI/CLI для запроса подтверждения с отображением полных параметров.
- [ ] Подписанные токены подтверждения с TTL и привязкой к хэшу параметров.
- [ ] Sandbox Abstraction Layer с интерфейсом `SandboxBackend`.
- [ ] Linux бэкенд: nsjail/seccomp sandbox для `code.exec` с chroot в `/workspace/{task_id}/`.
- [ ] Windows бэкенд: Job Objects + AppContainer (минимальная изоляция).
- [ ] macOS бэкенд: sandbox-exec (Seatbelt) с базовым профилем.
- [ ] Режим `DEGRADED` при недоступности всех бэкендов: блокировка High/Critical ops, запрет `code.exec`.
- [ ] cgroups v2 (Linux) / Job Objects (Windows) / ulimit (macOS) лимиты на задачу.
- [ ] Сетевая изоляция по умолчанию (deny all), allowlist доменов для MCP через прокси.
- [ ] Secrets таблица в PostgreSQL с шифрованием (age/libsodium), инъекция через Sandbox Layer.
- [ ] Audit Log (append-only, меркл-подпись) для High/Critical действий, секретов, подтверждений, sandbox events.
- [ ] Input Guardrails: базовый regex-фильтр для prompt injection на входе Orchestrator.
- [ ] Интеграция: Orchestrator вызывает Permission Enforcement *перед* любым Tool/MCP вызовом.
- [ ] **Minimal Secure Agent Runtime:** `AgentRuntime.execute_agent()` интерфейс для `orchestrator` и `reasoning` агентов с `SandboxHandle` и `SecurityContext`.
- [ ] **Capability Model:** 10 capabilities defined, TOOL_CAPABILITY_MAP configured, capability validation in Permission Enforcement.
- [ ] **DEGRADED Mode:** Automatic detection, Medium+ operations blocked, clear user notification, audit logging.
- [ ] **Cross-platform Capability Matrix:** Honest documentation of Linux/Windows/macOS backend capabilities.
- [ ] **RLS audit events:** app/worker may read only their own actor-scoped events; INSERT is available only through `write_audit_event()`, which derives the actor from the verified context. System-originated audit events are not supported by this baseline; add a separate explicit service actor and policy before enabling them.

**Не в Phase 1 (отложено на Phase 2+):**
- Advanced Agent Runtime (специализированные агенты: coding, research, qa, vision, 3d, security)
- gVisor/Firecracker/Kata Containers изоляция
- Внешний Vault интеграция (HashiCorp/AWS Secrets Manager)
- Red Team автоматизированные прогоны
- Продвинутый ML-based anomaly detection в Security Agent
- Cross-project memory access controls (только изоляция по project_id)
- Windows WFP callout driver для сетевой изоляции
- macOS современная замена Seatbelt (если появится)

---

## Нормативный контракт Phase 0.3.10 — Database Security Controls

Этот раздел является единственным актуальным контрактом для PostgreSQL identity, RLS и ролей. Он заменяет unsigned GUC, per-user LOGIN mapping и любые глобальные worker/system policies из прежних вариантов.

### Actor identity

- `SET LOCAL darkmind.actor_context` переносит short-lived HMAC token; сам GUC не является доказательством личности.
- Формат: `key_id:user_uuid:expires_epoch:hex_hmac`.
- Auth Broker подписывает `key_id|user_uuid|expires_epoch|session_user`; verifier дополнительно проверяет срок действия и состояние ключа.
- Максимальный TTL токена — 600 секунд. Pool обязан устанавливать context транзакционно через `set_config(..., true)` и не переносить его между транзакциями.
- `darkmind.current_user_id()` — SECURITY DEFINER функция с owner `darkmind_identity_owner`; ключи находятся в `identity_context_keys` и недоступны runtime roles.
- Invalid, expired, malformed, unknown-key или session-mismatched token возвращает NULL; RLS fail-closed.
- HMAC key доступен Auth Broker и verifier через secret manager, но не runtime API process. Новые ключи добавляются отдельным `darkmind_identity_provisioner` login через `scripts/provision_identity_key.py`; этот путь не читает существующие ключи и не отключает старые. Период overlap и отключение старого key_id остаются отдельной privileged rotation procedure.

### Roles, ownership and RLS

- `darkmind_owner` — NOLOGIN owner tenant tables/schema; не SUPERUSER и не BYPASSRLS.
- `darkmind_identity_owner` — NOLOGIN owner `identity_context_keys` и actor verifier; минимальные права на ключи.
- `darkmind_identity_provisioner` — NOLOGIN group с INSERT-only на колонки `key_id, secret`; отдельный login principal выдаётся deployment-ом и используется только для добавления новых verification keys.
- `darkmind_function_owner` — NOLOGIN owner lifecycle SECURITY DEFINER functions; минимальный DML на таблицы, нужные этим функциям.
- `darkmind_app` — NOLOGIN group для application runtime; реальный login — `darkmind_runtime_login`.
- `darkmind_worker` — NOLOGIN group для worker runtime; все его tenant-запросы ограничены подписанным actor context. Реальный login — `darkmind_worker_login`.
- `darkmind_provisioner` — NOLOGIN group, единственная разрешённая операция — вызов `darkmind.provision_user()`. Реальный login — `darkmind_provisioner_login`. Функция принадлежит отдельному `darkmind_provision_owner`, имеющему только INSERT на `users`; этот владелец не может читать пользовательские строки.
- `darkmind_admin` — NOLOGIN group; в текущей baseline имеет только actor-scoped SELECT на audit events. Cross-tenant admin workflow не реализован.
- Роль `darkmind_system` не создаётся и не используется. Глобальные `USING (true)` policies запрещены; `darkmind_worker` не получает cross-tenant policy.
- Все runtime/owner roles имеют `rolsuper=false`, `rolbypassrls=false`; owner roles не получают LOGIN.
- Все tenant-scoped таблицы, включая `vector_sync_outbox`, имеют ENABLE + FORCE ROW LEVEL SECURITY и принадлежат `darkmind_owner`. `PUBLIC` не имеет table/sequence privileges; EXECUTE отзывается у всех функций схемы `darkmind` в последней миграции, затем выдаётся только конкретным ролям.
- App не имеет прямого DML на operations, attempts, idempotency или reconciliation; Worker также меняет operation lifecycle только через функции.
- `audit_log.user_id` NOT NULL. Runtime INSERT выполняется только через `write_audit_event()`; UPDATE/DELETE/TRUNCATE runtime запрещены. Merkle/hash-chain tamper evidence не реализован. System-originated audit events не поддерживаются baseline и требуют отдельного service actor/policy до включения.
- `secrets.value_encrypted` не доступно через SELECT runtime roles; метаданные и разрешённые write-only действия выдаются колонковыми grants. Расшифровка provider credentials должна выполняться отдельным Secret Broker/KMS integration; этот сервис и его scoped read path в текущем пакете не реализованы, поэтому production provider execution пока заблокирован.

### SECURITY DEFINER / INVOKER

- Actor verifier — SECURITY DEFINER, owner `darkmind_identity_owner`, fixed `search_path = pg_catalog, extensions`, без dynamic SQL.
- `register_operation`, `claim_operation`, `heartbeat_operation`, `finalize_operation`, `requeue_operation`, watchdog, reconciliation, cancellation и audit API — SECURITY DEFINER, owner `darkmind_function_owner`, fixed `search_path = pg_catalog`, fully qualified object references, PUBLIC EXECUTE revoked.
- Task/step/audit/vector consistency triggers не являются SECURITY DEFINER; они выполняются в контексте вызывающей роли и не должны обходить RLS.
- Новая SECURITY DEFINER функция требует отдельного security review, минимальных grants, explicit authorization, fixed search_path и negative tests.

### Verification gate

До multi-user release необходимо фактически запустить PostgreSQL 17 + pgvector tests:
- role attributes, role ownership, отсутствие `darkmind_system` и BYPASSRLS;
- RLS isolation двух пользователей для SELECT/INSERT/UPDATE/DELETE;
- spoofing: поддельный GUC, чужой user UUID, expired token, unknown key_id, другой session_user;
- privilege: app не читает identity keys/secrets, не пишет напрямую operations и не меняет audit_log;
- idempotency: replay, fingerprint conflict, concurrent registration;
- operation: multiple attempts, claim race, fencing, heartbeat, retry;
- watchdog/finalize race, сохранение прежнего lease_owner, reconciliation lease reclaim и stale resolver;
- task/step transition guards, vector metadata consistency и Outbox constraints.

Статический просмотр SQL не равен выполненному тесту. До runtime доказательств статус — `NOT RUN`, production — `NOT APPROVED`.


### Explicitly unimplemented security integrations

- The database-side HMAC verifier and test token signer are present, but the production Auth Broker token-issuance service, secure key delivery/rotation workflow and revocation propagation are not implemented in this package.
- The user-provisioning function is narrowly permissioned, but a dedicated provisioning audit trail is not yet implemented. Do not expose the provisioner endpoint publicly until its caller authentication, rate limiting, abuse controls and audit trail exist.
- The database stores HMAC verification secrets in a restricted owner-only table. A database superuser/backup compromise is outside the RLS protection boundary and can expose these secrets; production deployment must protect database backups and privileged administration accordingly.
