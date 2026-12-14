# Jira Task Formatter

**Универсальный skill (навык)** для **автоматизации создания задач в Jira** через **MCP Atlassian**. Поддерживает **6 AI-агентов**: OpenCode, Claude Code, Cursor, Hermes, Codex, **Antigravity**. Команды запускаются в чате — **никакой отдельной консоли и CLI-скриптов** не нужно.

## Почему jira-task-formatter

| Проблема | Решение |
|---|---|
| Ручное создание тикетов отнимает время | **Jira task automation** прямо в чате AI-ассистента |
| Нет единых шаблонов для команды | **10 типов задач** (Epic, Story, Bug, Task, Subtask, Analysis, Design, Dev, Testing, Defect) с валидацией |
| Сложная иерархия Epic → Story → Subtask | **Иерархические черновики** одной командой: `/jira-task draft full` |
| Официальный Atlassian CLI сложен для повседневных задач | **Лёгкая альтернатива** — нативные скиллы для OpenCode, Claude Code, Cursor |
| Python-скрипты и GitHub Actions требуют поддержки | **Нет кодовой базы** — настройка через диалог в чате, работает через MCP Atlassian |

> **Сравнение:** в отличие от `go-jira`, `atlassian-cli`, самописных Python-скриптов или Zapier/Make — jira-task-formatter работает **внутри вашего AI-ассистента**, использует **MCP Atlassian** для безопасной связи с Jira и не требует отдельной CI/CD инфраструктуры.

## Универсальная установка

Установщик автоматически определяет установленные агенты и предлагает выбор.

### Через npx (рекомендуется)

```bash
# Интерактивный режим — авто-детект агентов + выбор
npx @aloha_kaptoxa/jira-task-formatter install

# Конкретный агент
npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode

# Во все обнаруженные агенты сразу
npx @aloha_kaptoxa/jira-task-formatter install --agent=all

# С кастомной директорией
npx @aloha_kaptoxa/jira-task-formatter install --agent=cursor --dir=~/.cursor/rules

# Режим предварительного просмотра (dry-run) — без изменений
npx @aloha_kaptoxa/jira-task-formatter install --dry-run

# Пропуск проверки MCP
npx @aloha_kaptoxa/jira-task-formatter install --verify-mcp=false
```

### Проверка MCP Atlassian

```bash
# Проверить конфигурацию MCP Atlassian
npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

### Поддерживаемые агенты

| Агент | Куда ставится | Формат |
|-------|---------------|--------|
| **OpenCode** | `~/.config/opencode/skills/jira-task-formatter/` | Нативный скилл |
| **Claude Code** | `~/.claude/agents/jira-task.md` + `~/.claude/commands/jira-task.md` | Agent + Command |
| **Cursor** | `~/.cursor/rules/jira-task.mdc` + поддержка | `.mdc` правило |
| **Hermes** | `~/.hermes/skills/jira-task-formatter/` | Нативный скилл |
| **Codex** | `~/.codex/skills/jira-task-formatter/` + `codex-manifest.json` | Нативный скилл + манифест |
| **Antigravity** | `~/.gemini/config/skills/jira-task-formatter/` | Нативный скилл |

### Удаление

```bash
# Интерактивный или конкретный агент
npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=cursor

# По умолчанию — все агенты (включая Antigravity)
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

### Список обнаруженных агентов

```bash
npx @aloha_kaptoxa/jira-task-formatter list
```

### Вручную (только OpenCode)

Скопируйте папку навыка в директорию навыков OpenCode:

```bash
cp -r jira-task-formatter ~/.config/opencode/skills/
```

Или локально для проекта:

```bash
cp -r jira-task-formatter .opencode/skill/
```

Перезапустите ваш AI-агент после установки.

## Команда

**Slash-команда `/jira-task`** — единая точка входа для всей работы с Jira:

```
/jira-task — интерактивное меню (Epic, Story, Task, Bug, подзадача, черновики, конфиг, кэш)
```

### Быстрые команды

| Команда | Описание |
|---------|----------|
| `/jira-task` | Главное интерактивное меню |
| `/jira-task config` | Настройка/переконфигурация проекта |
| `/jira-task epic` | Быстрое создание Epic |
| `/jira-task story` | Быстрое создание Story |
| `/jira-task task` | Быстрое создание Task (BT) |
| `/jira-task bug` | Быстрое создание Bug |
| `/jira-task subtask` | Создание подзадачи с выбором типа |
| `/jira-task draft epic` | Создать драфтовый Epic |
| `/jira-task draft story` | Создать Историю под существующим Epic |
| `/jira-task draft full` | Полный черновик: Epic → BT → Story → Подзадачи (**массовое создание подзадач**) |
| `/jira-task draft bt-story` | BT + Story под существующим Epic + Подзадачи |
| `/jira-task subtask` | Создание подзадачи с выбором типа (**bulk subtasks**) |
| `/jira-task validate` | Валидация JSON задачи |
| `/jira-task preview` | Превью без создания в Jira |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов |

## Требования

- OpenCode с настроенным **MCP Atlassian** (`mcp-atlassian.jira_*`).
- Доступ к проекту Jira.
- При отсутствии MCP навык предупредит и будет работать только в режиме превью.

## Конфигурация (интерактивная, в чате)

При первом запуске `/jira-task` агент проверяет `.jira-config.json` в корне проекта:

- **Файл не существует** — запускается полная пошаговая настройка через диалог в чате.
- **Файл существует и заполнен `projectKey`** — настройка пропускается.
- **Полная перенастройка** — `/jira-task config`.

### Шаги настройки:

1. **Язык интерфейса** — выбор: Русский / English / 中文 / Español / Авто (по чату)
2. **Проект Jira** — ввод ключа проекта (PROJ, DEV, ACV2...), проверка через MCP
3. **Board ID** (опционально) — для доступа к спринтам, берётся из URL доски
4. **Типы задач** — **автоматическая загрузка из Jira** через `jira_get_project_issue_types`:
   - Агент сам вызывает MCP и получает **все** типы задач проекта
   - Разделяет по полю `subtask`: `false` → родительские, `true` → подзадачи
   - Показывает полный список для подтверждения (Enter = ок, "нет" = ручной ввод)
   - В конфиг сохраняются **оригинальные названия из Jira** (на любом языке)
5. **Компонент по умолчанию** (опционально) — свободный ввод, авто-добавляется в задачи
6. **Кэш** — загружается автоматически в фоне (компоненты, эпики, спринты)

### Структура `.jira-config.json` (пример для проекта с русскими названиями):

```json
{
  "projectKey": "AKDT",
  "boardId": "1492",
  "language": "ru",
  "defaultComponent": "ALOHA.KAPTOXA",
  "issueTypes": {
    "parent": ["Epic", "История", "Задача", "Ошибка", "Бизнес-требование", "Разработка", "DevOps", "Задача ИБ", "Архитектура"],
    "subtask": ["Подзадача", "Дефект", "Задача на тестирование", "Задача на дизайн", "Задача на анализ", "Задача на разработку"]
  },
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...],
  "configVersion": 2
}
```

**Ключевая особенность:** типы задач загружаются **автоматически** из вашего Jira проекта через `jira_get_project_issue_types` — никаких хардкодов. Все кастомные типы задач подхватываются автоматически. В конфиг сохраняются **точные названия из Jira** (любой язык).

## Подробнее

См. `SKILL.md` — полное описание команд, форматов заголовков, черновиков и валидации.

Лицензия: MIT