# Jira Task Formatter — MCP Atlassian Setup Guide

Complete guide for configuring **MCP Atlassian** to use `jira-task-formatter` on macOS and Windows.

---

## 📋 What is MCP Atlassian?

**MCP (Model Context Protocol) Atlassian** is an MCP server that provides Jira tools to your AI coding agent. The `jira-task-formatter` skill uses `mcp-atlassian.jira_*` tools for all Jira operations.

### Tools Used by the Skill

| Tool | Purpose |
|------|---------|
| `jira_create_issue` | Create single issues (Epic, Story, Task, Bug, Sub-task) |
| `jira_batch_create_issues` | Batch create (not used for hierarchies/sub-tasks) |
| `jira_search` | Search epics, issues, and sprints |
| `jira_get_project_components` | Fetch project components |
| `jira_get_sprints_from_board` | Fetch board sprints |
| `jira_get_project_issue_types` | **Auto-load issue types** from project |
| `jira_get_create_fields` | Inspect required/available create fields |
| `jira_get_issue` | Read issue details & verify Epic Link |
| `jira_edit_issue` | Edit issue fields (after diff preview) |
| `jira_delete_issue` | Delete issues (after confirmation table) |
| `jira_link_to_epic` | Link an issue to an Epic (fallback) |
| `jira_create_issue_link` | Create links between issues (Issue Links) |

---

## 🍎 macOS Setup

### Option 1: Global Install via npm

```bash
# 1. Install Node.js (if needed)
brew install node@20

# 2. Install mcp-atlassian globally
npm install -g mcp-atlassian

# 3. Verify installation
mcp-atlassian --version
```

### Option 2: Via npx (no global install needed)

Your AI agent can launch `mcp-atlassian` directly via `npx -y mcp-atlassian`.

### Configure MCP for OpenCode

Create or edit `~/.config/opencode/opencode.jsonc` (or `~/.config/opencode/mcp.json`):

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

### Generate an Atlassian API Token (Jira Cloud)

1. Open [Atlassian Account Settings → Security → API tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click **Create API token**
3. Give it a label (e.g., `opencode-mcp`)
4. Copy the token (it is shown **only once**)
5. Paste it into `JIRA_API_TOKEN` above

> ⚠️ For **Jira Server / Data Center**, use `JIRA_PERSONAL_ACCESS_TOKEN` instead of `JIRA_API_TOKEN`.

---

## 🪟 Windows Setup

### PowerShell

```powershell
# 1. Install Node.js
winget install OpenJS.NodeJS.LTS

# 2. Restart terminal and verify
node --version
npm --version

# 3. Install mcp-atlassian (optional if using npx)
npm install -g mcp-atlassian
```

### Configure MCP for OpenCode (Windows)

Create or edit `%USERPROFILE%\.config\opencode\opencode.jsonc`:

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

---

## ✅ Verification

### 1. Verify MCP config via CLI

```bash
npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

### 2. Restart your AI agent

After editing `opencode.jsonc` or `mcp.json`, restart your AI agent completely.

### 3. Test in chat

Run `/jira-task` in chat. You should see the 3-option main menu (`draft`, `task`, `config`). If MCP is not detected, the skill displays a warning and falls back to preview mode.

### 4. Troubleshooting commands

```bash
npx -y mcp-atlassian --help
cat ~/.config/opencode/opencode.jsonc
```

---

## 🔧 Installing the Skill

```bash
# Interactive install (auto-detects agents)
npx @aloha_kaptoxa/jira-task-formatter install

# Specific agent or all detected agents
npx @aloha_kaptoxa/jira-task-formatter install --agent=all
```

Manual install for OpenCode:

```bash
cp -r jira-task-formatter ~/.config/opencode/skills/
```

---

## 🎯 First Project Configuration

1. Run `/jira-task`
2. Select **3. config** → configure project
3. Complete the 6-step wizard (`projectKey`, optional `boardId`, `language`, `issueTypes` auto-loaded via `jira_get_project_issue_types`, optional `defaultComponent`, and background cache).

Example `.jira-config.json`:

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

---

## 🚨 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `MCP Atlassian not found` | Check `opencode.jsonc` / `mcp.json`, restart agent |
| `401 Unauthorized` | Check `JIRA_EMAIL` and `JIRA_API_TOKEN` (or PAT for Server/DC) |
| `403 Forbidden` | Grant Browse Projects and Create Issues permissions in Jira |
| Sub-tasks fail to create | Ensure `issue_type` matches exact localized name in `issueTypes.subtask` and `additional_fields` is a JSON string |
| Epic Link not set | Passed via `additional_fields.epicKey` with post-creation check + `jira_link_to_epic` fallback |

---

## 📦 Useful Links

- **MCP Atlassian**: https://github.com/sooperset/mcp-atlassian
- **OpenCode**: https://opencode.ai
- **Jira REST API**: https://developer.atlassian.com/cloud/jira/platform/rest/v3/
- **npm Package**: https://www.npmjs.com/package/@aloha_kaptoxa/jira-task-formatter
- **GitHub Repository**: https://github.com/MoNSTRiKcom/jira-task-formatter
