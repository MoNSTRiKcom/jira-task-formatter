---
name: jira-task-formatter
description: Skill for creating Jira tasks with interactive prompts, templates, validation, and draft creation via MCP Atlassian. Supports 10 issue types, hierarchical drafts (Epic → BT → Story → Subtasks), and batch creation.
---

# Jira Task Formatter Skill

Creates Jira issues with proper formatting, validation, and MCP Atlassian integration. Supports single issues and hierarchical drafts.

## Capabilities

- **10 Issue Types**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Interactive Mode**: Prompts for required fields with format hints and autocomplete from MCP
- **Validation**: Summary format, required fields, component/sprint existence
- **Draft Engine**: Batch create hierarchical structures (full, partial)
- **Inheritance**: Subtasks inherit component, epic link, sprint from parent
- **Output**: JSON for API + Markdown for review
- **MCP Atlassian**: All operations via `mcp-atlassian` tools

## Installation

### Prerequisites

1. OpenCode with MCP Atlassian configured
2. Jira project access
3. Node.js 18+ (for validation scripts)

### Setup

```bash
# Clone or copy to your OpenCode skills directory
cp -r jira-task-formatter ~/.config/opencode/skills/

# Or for project-local installation
cp -r jira-task-formatter .opencode/skill/
```

### Configuration

On first run, the skill will prompt for:

- `project_key` — Your Jira project key (e.g., `PROJ`, `DEV`, `ACV2`)
- `board_id` — Optional, for sprint selection (find in Board Settings URL: `boardId=123`)

Configuration is saved to `.jira-config.json` in your project root.

## Usage

### Slash Commands

| Command | Description |
|---------|-------------|
| `/jira-task` | Main menu — create single issue |
| `/jira-task config` | Configure/Reconfigure |
| `/jira-task epic` | Quick create Epic |
| `/jira-task story` | Quick create Story |
| `/jira-task task` | Quick create Task (BT) |
| `/jira-task bug` | Quick create Bug |
| `/jira-task subtask` | Create subtask (prompts for parent & type) |
| `/jira-task draft full` | **Full draft**: Epic + BT + Story + AnalysisTask + DevTask |
| `/jira-task draft bt-story` | **Partial**: Epic exists → BT (if missing) + Story + Subtasks |
| `/jira-task draft story-subtasks` | **Partial**: Story exists → AnalysisTask + DevTask |
| `/jira-task validate` | Validate existing JSON |
| `/jira-task preview` | Preview JSON/Markdown without creating |
| `/jira-task refresh-cache` | Refresh components/epics/sprints from MCP |

### Interactive Flow (Single Issue)

```bash
/jira-task story
# 1. Select Epic (from MCP search)
# 2. Enter Summary: "Логин через email"
# 3. Enter Description (Wiki URL + brief)
# 4. Select Component (from cache/MCP)
# 5. Select Sprint (from cache/MCP)
# 6. Preview Markdown + JSON
# 7. Confirm → Created via MCP
```

### Draft Flow (Full Hierarchy)

```bash
/jira-task draft full
# 1. Epic name: "Авторизация пользователей"
# 2. BT name: "D: core - Инфраструктура" (or custom)
# 3. Story name: "Логин через email"
# 4. AnalysisTask: "Аналитика: разобраться с OAuth" (or default)
# 5. DevTask: "D: реализовать логин через email" (or default)
# 6. Component: backend
# 7. Sprint: Sprint 23
# 8. Preview full hierarchy Markdown
# 9. Confirm → Batch created via MCP
```

## Summary Formats (Required)

| Type | Format | Example |
|------|--------|---------|
| **Epic** | 2-3 words, goal | `Авторизация пользователей` |
| **Story** | 1-5 words, decomposed task | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` or `D: {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` (front) / `B: {app} - {what}` (back) | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика` or `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1-6 words, answers "What to do?" | `Написать юнит-тесты` |
| **TestingTask** | Free, answers "What to do?" | `Проверить регресс авторизации` |
| **DesignTask** | Free, answers "What to do?" | `Сделать макет экрана логина` |
| **Defect** | Free, answers "What to do?" | `Исправить отступы на мобильном` |

## Description Template

```
Wiki: {wikiUrl}

Кратко: {brief}
```

## Field Inheritance (Subtasks)

| Field | Source |
|-------|--------|
| Component | Copied from parent |
| Epic Link | Resolved via parent chain |
| Sprint | Copied from parent |
| Labels | Optional: `draft` added |

## Configuration File (`.jira-config.json`)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "summaryFormats": { ... },
  "descriptionTemplate": "Wiki: {wikiUrl}\n\nКратко: {brief}",
  "issueTypeMapping": {
    "epic": "Epic",
    "story": "Story",
    "task": "Task",
    "bug": "Bug",
    "devtask": "Subtask",
    "analysistask": "Subtask",
    "subtask": "Subtask",
    "testingtask": "Subtask",
    "designtask": "Subtask",
    "defect": "Subtask"
  }
}
```

## MCP Atlassian Tools Used

| Operation | Tool |
|-----------|------|
| Create issue | `jira_create_issue` |
| Batch create | `jira_batch_create_issues` |
| Search epics/issues | `jira_search` |
| Get components | `jira_get_project_components` |
| Get sprints | `jira_get_sprints_from_board` |
| Get create fields | `jira_get_create_fields` |

## Development

### Scripts

- `scripts/validate.ts` — Field validation
- `scripts/format-summary.ts` — Summary formatting per type
- `scripts/config-manager.ts` — Config read/write/cache
- `scripts/mcp-client.ts` — MCP Atlassian wrapper
- `scripts/draft-engine.ts` — Batch draft creation logic
- `scripts/inheritance.ts` — Parent→child field inheritance
- `scripts/cli.ts` — Interactive CLI entry point (menu, prompts, validation)

### Templates

- `templates/*.json` — 10 single-issue templates
- `drafts/*.json` — 3 draft hierarchy templates

### CLI Entry Point

Скилл использует `scripts/cli.ts` как интерактивную точку входа. При вызове slash-команды `/jira-task` OpenCode запускает:

```bash
npx tsx scripts/cli.ts [command] [subcommand]
```

**Команды CLI:**

| Команда | Описание |
|---------|----------|
| (без аргументов) | Интерактивное меню с выбором типа задачи |
| `config` | Настройка project_key и board_id |
| `epic \| story \| task \| bug` | Создание задачи указанного типа |
| `subtask` | Создание подзадачи с выбором типа (DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect) |
| `draft full \| bt-story \| story-subtasks` | Иерархические черновики |
| `validate` | Валидация JSON из stdin или файла |
| `preview` | Превью без создания |
| `refresh-cache` | Обновление кэша компонентов/эпиков/спринтов через MCP |

**Интерактивное меню (по умолчанию):**

```
📋 Jira Task Formatter
======================
Project: PROJ

Команды:
  1. epic           - Создать Epic
  2. story          - Создать Story
  3. task           - Создать Task (BT)
  4. bug            - Создать Bug
  5. subtask        - Создать подзадачу (выбор типа)
  6. draft full     - Полный черновик (Epic + BT + Story + Subtasks)
  7. draft bt-story - Epic есть → BT + Story
  8. draft story-subtasks - Story есть → Subtasks
  9. validate       - Валидация JSON
  10. preview       - Превью без создания
  11. config        - Переконфигурация
  12. refresh-cache - Обновить кэш
  0. Exit

Выберите действие: 
```

Для интеграции с OpenCode в `.opencode/command/jira-task.md` (или через SKILL.md) настройте запуск:
```bash
npx tsx ~/.config/opencode/skills/jira-task-formatter/scripts/cli.ts $ARGS
```

## Error Handling

- MCP unavailable → Fallback: JSON output for manual import
- Invalid custom field IDs → Auto-resolve via `jira_get_create_fields`
- No create permissions → Clear error with required permissions
- Batch partial failure → `validate_only: true` pre-check, rollback on error

## License

MIT