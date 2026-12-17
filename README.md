# Jira Task Formatter

**Universal AI agent skill** for **Jira task automation** via **MCP Atlassian**. Supports **6 AI agents**: OpenCode, Claude Code, Cursor, Hermes, Codex, and **Antigravity**. All commands run directly in chat — **no separate terminal or CLI scripts** required during daily work.

## Why jira-task-formatter

| Problem | Solution |
|---|---|
| Manual ticket creation wastes dev time | **Jira task automation** directly inside your AI assistant chat |
| No unified team templates | **10 issue types** (Epic, Story, Task, Bug, Subtask, Analysis, Design, Dev, Testing, Defect) with validation |
| Complex Epic → Story → Subtask hierarchies | **Hierarchical drafts** with one command: `/jira-task draft full` |
| Official Atlassian CLI is heavy for daily work | **Lightweight native skill** for OpenCode, Claude Code, Cursor, Hermes, Codex, Antigravity |
| Custom Python scripts & CI need maintenance | **Zero runtime codebase** — chat-driven setup via MCP Atlassian |

> **Comparison:** unlike `go-jira`, `atlassian-cli`, custom scripts, or Zapier/Make — jira-task-formatter runs **inside your AI assistant**, uses **MCP Atlassian** for Jira access, and requires no separate CI/CD infrastructure.

## Universal Installation

The installer detects installed AI agents and lets you choose where to install.

### Via npx (recommended)

```bash
# Interactive mode — auto-detect agents + choose
npx @aloha_kaptoxa/jira-task-formatter install

# Specific agent
npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode

# Install to all detected agents
npx @aloha_kaptoxa/jira-task-formatter install --agent=all

# Custom directory
npx @aloha_kaptoxa/jira-task-formatter install --agent=cursor --dir=~/.cursor/rules

# Dry-run mode — preview changes without writing files
npx @aloha_kaptoxa/jira-task-formatter install --dry-run

# Skip MCP config check
npx @aloha_kaptoxa/jira-task-formatter install --verify-mcp=false
```

### Verify MCP Atlassian

```bash
# Check MCP Atlassian configuration
npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

### Supported Agents

| Agent | Install Location | Format |
|-------|------------------|--------|
| **OpenCode** | `~/.config/opencode/skills/jira-task-formatter/` | Native skill |
| **Claude Code** | `~/.claude/agents/jira-task.md` + `~/.claude/commands/jira-task.md` | Agent + Command |
| **Cursor** | `~/.cursor/rules/jira-task.mdc` + `jira-task-support/` | `.mdc` rule |
| **Hermes** | `~/.hermes/skills/jira-task-formatter/` | Native skill |
| **Codex** | `~/.codex/skills/jira-task-formatter/` + `codex-manifest.json` | Native skill + manifest |
| **Antigravity** | `~/.gemini/config/skills/jira-task-formatter/` | Native skill |

### Uninstall

```bash
# Specific agent
npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=cursor

# Default — all agents (including Antigravity)
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

### List Detected Agents

```bash
npx @aloha_kaptoxa/jira-task-formatter list
```

### Manual Installation (OpenCode only)

```bash
# Global install
cp -r jira-task-formatter ~/.config/opencode/skills/

# Project-local install
cp -r jira-task-formatter .opencode/skill/
```

Restart your AI agent after installation.

## Usage

**Slash command `/jira-task`** — single entry point for all Jira workflows:

```
/jira-task — interactive menu (Epic, Story, Task, Bug, Subtask, drafts, config, cache)
```

### Quick Commands

| Command | Description |
|---------|-------------|
| `/jira-task` | Main interactive menu |
| `/jira-task config` | Configure / reconfigure project |
| `/jira-task epic` | Quick create Epic (with preview & confirmation) |
| `/jira-task story` | Quick create Story (with preview & confirmation) |
| `/jira-task task` | Quick create Task / BT (with preview & confirmation) |
| `/jira-task bug` | Quick create Bug (with preview & confirmation) |
| `/jira-task subtask` | Create Subtask with dynamic type selection |
| `/jira-task draft epic` | Create draft Epic |
| `/jira-task draft story` | Create draft Story under existing Epic |
| `/jira-task draft full` | Full hierarchy draft: Epic → BT → Story → Subtasks (Analysis + Dev) |
| `/jira-task draft bt-story` | BT + Story under existing Epic + Subtasks (Analysis + Dev) |
| `/jira-task validate` | Validate issue JSON |
| `/jira-task preview` | Preview table/JSON without creating in Jira |
| `/jira-task refresh-cache` | Refresh cached components, epics, and sprints via MCP |
| `/jira-task estimate` | Set or view time estimate (`timetracking_originalestimate`) |

## Requirements

- Supported AI agent with **MCP Atlassian** (`mcp-atlassian.jira_*`) configured.
- Access to a Jira project.
- If MCP is unavailable, the skill warns and runs in preview-only mode.

## Configuration (Interactive, in Chat)

On the first run of `/jira-task`, the skill checks `.jira-config.json` in your project root:

- **File missing** — starts a step-by-step interactive setup in chat.
- **File exists with `projectKey`** — skips setup and uses saved settings.
- **Full reconfiguration** — run `/jira-task config`.

### Setup Steps

1. **Interface Language** — Русский / English / 中文 / Español / Auto (from chat)
2. **Jira Project Key** — e.g. `PROJ`, `DEV`, verified via MCP
3. **Board ID** (optional) — for sprint lookup, taken from Board Settings URL
4. **Issue Types** — **auto-loaded from Jira** via `jira_get_project_issue_types`:
   - Split by `subtask`: `false` → `parent`, `true` → `subtask`
   - Shows full list for confirmation (Enter to accept, or manual fallback)
   - Preserves **exact localized Jira issue type names**
5. **Default Component** (optional) — free text, auto-applied to created issues
6. **Cache** — populated automatically in the background (components, epics, sprints)

### Example `.jira-config.json`

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "en",
  "defaultComponent": "Backend",
  "issueTypes": {
    "parent": ["Epic", "Story", "Task", "Bug"],
    "subtask": ["Sub-task", "DevTask", "AnalysisTask", "TestingTask", "DesignTask", "Defect"]
  },
  "cachedComponents": [],
  "cachedEpics": [],
  "cachedSprints": [],
  "configVersion": 2
}
```

## Translations

- [Русский](README_RU.md)
- [中文](README_ZH.md)
- [Español](README_ES.md)

## More Details

See [SKILL.md](SKILL.md) for full command specs, summary formats, draft templates, preview/confirmation flows, and validation rules, and [SETUP.md](SETUP.md) for MCP Atlassian setup.

License: MIT
