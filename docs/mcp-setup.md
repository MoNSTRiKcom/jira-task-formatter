# MCP Atlassian Setup Guide

Complete configuration guide for MCP Atlassian integration with `jira-task-formatter`.

---

## Prerequisites

- Jira Cloud or Server/Data Center account
- Jira API token (or Personal Access Token for Server/DC)
- Supported AI coding agent (OpenCode, Claude Code, Cursor, Hermes, Codex, or Antigravity)
- Node.js 18+

---

## Quick Setup

```bash
# 1. Install jira-task-formatter
npx @aloha_kaptoxa/jira-task-formatter install

# 2. Verify detected MCP Atlassian configuration
npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

The installer:
1. Detects installed AI agents (`~/.config/opencode`, `~/.claude`, `~/.cursor`, `~/.hermes`, `~/.codex`, `~/.gemini/config`)
2. Checks standard MCP config files for an `atlassian` / `mcp-atlassian` entry (can be skipped with `--verify-mcp=false`)
3. Copies skill files, templates, drafts, and slash commands to the selected agent(s)

---

## Manual MCP Configuration

### 1. Get a Jira API Token

1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens
2. Click **"Create API token"**
3. Label: `opencode-mcp`
4. Copy token (shown once!)

### 2. Find Your Jira URL

| Format | Example |
|--------|---------|
| Jira Cloud | `https://yourcompany.atlassian.net` |
| Jira Server / DC | `https://jira.yourcompany.com` |

### 3. Configure MCP File

**OpenCode (`~/.config/opencode/opencode.jsonc`):**

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://yourcompany.atlassian.net",
          "JIRA_EMAIL": "your.email@company.com",
          "JIRA_API_TOKEN": "your-api-token-here"
        }
      }
    }
  }
}
```

**Claude Code / Cursor (`~/.claude/mcp.json` or `~/.cursor/mcp.json`):**

```json
{
  "mcpServers": {
    "atlassian": {
      "command": "npx",
      "args": ["-y", "mcp-atlassian"],
      "env": {
        "JIRA_URL": "https://yourcompany.atlassian.net",
        "JIRA_EMAIL": "your.email@company.com",
        "JIRA_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### 4. Restart Your AI Agent

Restart your agent so it reloads the MCP configuration and newly installed `/jira-task` skill.

### 5. Verify MCP Config

```bash
npx @aloha_kaptoxa/jira-task-formatter verify-mcp

# Expected output:
# 🔍 Verifying MCP Atlassian configuration...
#   ✅ Found Atlassian MCP in: ~/.config/opencode/opencode.jsonc
#   ✅ MCP Atlassian verification passed
```

Then run `/jira-task` inside your AI agent chat to initialize `.jira-config.json`.

---

## Configuration Options

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `JIRA_URL` | Jira base URL | `https://company.atlassian.net` |
| `JIRA_EMAIL` | Atlassian account email (Cloud) | `john@company.com` |
| `JIRA_API_TOKEN` | API token from id.atlassian.com (Cloud) | `ATATT3xFfGF0...` |

### Optional / Server-DC Variables

| Variable | Description |
|----------|-------------|
| `JIRA_PERSONAL_ACCESS_TOKEN` | Personal Access Token for Jira Server / Data Center |
| `CONFLUENCE_URL` | Optional Confluence URL if also using Confluence tools |

---

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| `No MCP configuration files found` | Missing MCP config | Create `~/.config/opencode/opencode.jsonc`, `~/.claude/mcp.json`, or `~/.cursor/mcp.json` |
| `Atlassian MCP server not configured` | Server key doesn't contain `atlassian` | Name the server `"atlassian"` or `"mcp-atlassian"` |
| `401 Unauthorized` | Invalid token or email | Regenerate token at id.atlassian.com |
| `403 Forbidden` | Insufficient permissions | Request "Browse Projects" and "Create Issues" in Jira |
| `npx -y mcp-atlassian` fails | Network/registry or runtime issue | Test `npx -y mcp-atlassian --help` or run via Docker `ghcr.io/sooperset/mcp-atlassian:latest` |

---

## Related

- [Hierarchy Patterns](/docs/hierarchy.md) — Epic → BT → Story → Subtask workflows
- [Issue Types](/docs/issue-types.md) — All 10 templates and field rules
- [Comparison](/docs/comparison.md) — MCP vs manual vs jira-task-formatter
