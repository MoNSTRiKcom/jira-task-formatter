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
# Global installation to ~/.config/opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Uninstall
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Option 2: NPX from npm (after publishing)

```bash
# Global installation to ~/.config/opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install .opencode/skill

# Uninstall
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Option 3: Manual copy

```bash
# Global installation (recommended)
cp -r jira-task-formatter ~/.config/opencode/skill/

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