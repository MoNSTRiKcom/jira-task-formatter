# Jira Task Formatter Skill

### Overview

A OpenCode skill for creating Jira issues with proper formatting, validation, and MCP Atlassian integration. Supports 10 issue types, hierarchical drafts (Epic → BT → Story → Subtasks), and batch creation.

### Features

- **10 Issue Types**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Interactive Mode**: Prompts for required fields with format hints and autocomplete from MCP
- **Validation**: Summary format, required fields, component/sprint existence
- **Draft Engine**: Batch create hierarchical structures (full, partial)
- **Inheritance**: Subtasks inherit component, epic link, sprint from parent
- **Output**: JSON for API + Markdown for review
- **MCP Atlassian**: All operations via `mcp-atlassian` tools

### Prerequisites

1. OpenCode with MCP Atlassian configured
2. Jira project access
3. Node.js 18+ (for validation scripts)

### Installation

#### Option 1: NPX from GitHub (recommended, always latest)

```bash
# Global installation to ~/.config/opencode/skills/
npx github:MoNSTRiKcom/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Uninstall
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Option 2: NPX from npm (after publishing)

```bash
# Global installation to ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install .opencode/skill

# Uninstall
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Option 3: Manual copy

```bash
# Global installation (recommended)
cp -r jira-task-formatter ~/.config/opencode/skills/

# Project-local installation
cp -r jira-task-formatter .opencode/skill/
```

### Configuration

On first run, the skill will prompt for:

- `project_key` — Your Jira project key (e.g., `PROJ`, `DEV`, `ACV2`)
- `board_id` — Optional, for sprint selection (find in Board Settings URL: `boardId=123`)

Configuration is saved to `.jira-config.json` in your project root.

### Usage

#### Slash Commands

| Command | Description |
|---------|-------------|
| `/jira-task` | Main menu — create single issue |
| `/jira-task config` | Configure/reconfigure skill |
| `/jira-task epic` | Quick create Epic |
| `/jira-task story` | Quick create Story |
| `/jira-task task` | Quick create Task (BT) |
| `/jira-task bug` | Quick create Bug |
| `/jira-task devtask` | Quick create DevTask |
| `/jira-task analtask` | Quick create AnalysisTask |
| `/jira-task subtask` | Quick create SubTask |
| `/jira-task testtask` | Quick create TestingTask |
| `/jira-task designtask` | Quick create DesignTask |
| `/jira-task defect` | Quick create Defect |
| `/jira-task draft full` | Create full Epic→BT→Story→Subtasks hierarchy |
| `/jira-task draft bt-story` | Create BT+Story from Epic |
| `/jira-task draft story-subtasks` | Create Subtasks from Story |

#### Interactive Mode

Run `/jira-task` without arguments for the main menu. You'll be prompted for:

1. Issue type (select from 10 types)
2. Required fields (Summary, Description, etc.)
3. Optional fields (Components, Sprint, Labels, etc.)
4. Review generated JSON + Markdown
5. Confirm to create via MCP Atlassian

#### Usage Examples

**Create a Story interactively:**

```bash
/jira-task story
```

Interactive flow:
```
> /jira-task story

🔍 Searching epics...
Select Epic:
  1. PROJ-100: Авторизация пользователей
  2. PROJ-105: Оплата подписки
  3. [Create new Epic]
  → 1

📝 Enter Summary (1-5 words, task):
  → Логин через email

📄 Enter Description (Wiki URL + brief):
  Wiki: https://wiki.company.ru/auth/email-login
  Кратко: Добавить кнопку "Войти через email" на страницу логина

🧩 Select Component:
  1. backend
  2. frontend
  3. mobile
  4. [Skip]
  → 1

🏃 Select Sprint:
  1. Sprint 23 (active)
  2. Sprint 24 (future)
  3. [Skip]
  → 1

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 PREVIEW — Story
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Summary:     Логин через email
Type:        Story
Epic Link:   PROJ-100
Component:   backend
Sprint:      Sprint 23

Description:
Wiki: https://wiki.company.ru/auth/email-login

Кратко: Добавить кнопку "Войти через email" на страницу логина
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Confirm? [Y/n] → Y

✅ Created: PROJ-234 (https://jira.company.ru/browse/PROJ-234)
```

**Create a full hierarchy draft (Epic → BT → Story → Subtasks):**

```bash
/jira-task draft full
```

Interactive flow:
```
> /jira-task draft full

📦 Epic name: Авторизация пользователей
🔧 BT name: D: core - Инфраструктура
📖 Story name: Логин через email
🔬 AnalysisTask: Аналитика: разобраться с OAuth
⚙️ DevTask: D: реализовать логин через email
🧩 Component: backend
🏃 Sprint: Sprint 23

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 PREVIEW — Full Hierarchy (5 issues)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Epic:        Авторизация пользователей
  BT:        D: core - Инфраструктура
    Story:   Логин через email
      Sub:   Аналитика: разобраться с OAuth
      Sub:   D: реализовать логин через email
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Confirm? [Y/n] → Y

✅ Batch created: PROJ-100, PROJ-101, PROJ-234, PROJ-235, PROJ-236
```

**Summary format requirements per type:**

| Type | Format | Example |
|------|--------|---------|
| **Epic** | 2-3 words, goal | `Авторизация пользователей` |
| **Story** | 1-5 words, task | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` / `B: {app} - {what}` | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1-6 words, "What to do?" | `Написать юнит-тесты` |
| **TestingTask** | Free, "What to test?" | `Проверить регресс авторизации` |
| **DesignTask** | Free, "What to design?" | `Сделать макет экрана логина` |
| **Defect** | Free, "What to fix?" | `Исправить отступы на мобильном` |

#### Output

Each command produces:

- **JSON** — Ready for `jira_create_issue` or `jira_batch_create_issues`
- **Markdown** — Human-readable review format

### Draft Engine

Three hierarchical draft modes:

| Mode | Description | Placeholders |
|------|-------------|--------------|
| `full` | Epic → BT → Story → Subtasks | `{{EPIC_KEY}}`, `{{STORY_KEY}}` |
| `bt-story` | BT + Story from Epic | `{{EPIC_KEY}}` |
| `story-subtasks` | Subtasks from Story | `{{STORY_KEY}}` |

Placeholders are resolved during batch creation.

### Inheritance

Subtasks automatically inherit from parent:
- Components
- Epic Link
- Sprint
- Labels (merged)

### Templates

10 issue templates in `templates/`:
- `epic.md`, `story.md`, `task.md`, `bug.md`
- `devtask.md`, `analysistask.md`, `subtask.md`
- `testingtask.md`, `designtask.md`, `defect.md`

Draft templates in `drafts/`:
- `full-hierarchy.md`
- `bt-story-from-epic.md`
- `subtasks-from-story.md`

### Translations

- [Русский](README_RU.md)
- [中文](README_ZH.md)
- [Español](README_ES.md)

### License

MIT