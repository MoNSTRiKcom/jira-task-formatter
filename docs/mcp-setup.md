# MCP Atlassian Setup Guide

Complete configuration guide for MCP Atlassian integration with jira-task-formatter.

---

## Prerequisites

- Jira Cloud account (Server/DC not yet supported)
- Jira API token (not password)
- OpenCode installed
- Node.js 18+

---

## Quick Setup (Automatic)

```bash
# 1. Install jira-task-formatter (auto-configures MCP)
npx @aloha_kaptoxa/jira-task-formatter install

# 2. Verify MCP connection
npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

The installer:
1. Detects your Jira instance from existing MCP config or prompts
2. Creates/updates `~/.config/opencode/mcp.json`
3. Tests connection with a dry-run
4. Installs `/jira-task` slash command

---

## Manual MCP Configuration

### 1. Get Jira API Token

1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens
2. Click **"Create API token"**
3. Label: `opencode-mcp`
4. Copy token (shown once!)

### 2. Find Your Jira Cloud URL

| Format | Example |
|--------|---------|
| Standard | `https://yourcompany.atlassian.net` |
| Custom domain | `https://jira.yourcompany.com` |

**Test:** Open URL in browser → should show Jira dashboard

### 3. Configure MCP File

**Location:** `~/.config/opencode/mcp.json` (Linux/macOS)
**Location:** `%APPDATA%\opencode\mcp.json` (Windows)

```json
{
  "mcpServers": {
    "atlassian": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-atlassian"
      ],
      "env": {
        "JIRA_URL": "https://yourcompany.atlassian.net",
        "JIRA_EMAIL": "your.email@company.com",
        "JIRA_API_TOKEN": "your-api-token-here",
        "CONFLUENCE_URL": "https://yourcompany.atlassian.net/wiki"
      }
    }
  }
}
```

### 4. Restart OpenCode

```bash
# Kill and restart OpenCode to reload MCP config
pkill -f opencode
opencode
```

### 5. Verify Connection

```bash
# Test MCP Atlassian
npx @aloha_kaptoxa/jira-task-formatter verify-mcp

# Expected output:
# 🔍 Verifying MCP Atlassian configuration...
#   ✅ Found Atlassian MCP in: ~/.config/opencode/mcp.json
#   ✅ Connected to: https://yourcompany.atlassian.net
#   ✅ User: your.email@company.com
#   ✅ MCP Atlassian verification passed
```

---

## Configuration Options

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `JIRA_URL` | Jira Cloud base URL | `https://company.atlassian.net` |
| `JIRA_EMAIL` | Atlassian account email | `john@company.com` |
| `JIRA_API_TOKEN` | API token from id.atlassian.com | `ATATT3xFfGF0...` |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CONFLUENCE_URL` | Auto-detected | Confluence wiki URL |
| `JIRA_PROJECT_KEY` | None | Default project for operations |
| `MCP_LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |

---

## Multi-Instance Setup

### Multiple Jira Cloud Sites

```json
{
  "mcpServers": {
    "atlassian-prod": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-atlassian"],
      "env": {
        "JIRA_URL": "https://prod.atlassian.net",
        "JIRA_EMAIL": "user@company.com",
        "JIRA_API_TOKEN": "prod-token"
      }
    },
    "atlassian-staging": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-atlassian"],
      "env": {
        "JIRA_URL": "https://staging.atlassian.net",
        "JIRA_EMAIL": "user@company.com",
        "JIRA_API_TOKEN": "staging-token"
      }
    }
  }
}
```

**Usage:**
```bash
# Use specific instance
/jira-task story "Feature" --mcp=atlassian-staging
```

---

## Team Configuration (Shared)

### 1. Shared Config Repository

```bash
# team-config/mcp.json (committed to repo)
{
  "mcpServers": {
    "atlassian": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-atlassian"],
      "env": {
        "JIRA_URL": "https://company.atlassian.net",
        "CONFLUENCE_URL": "https://company.atlassian.net/wiki"
      }
    }
  }
}
```

### 2. Per-User Secrets (Not Committed)

```bash
# ~/.config/opencode/mcp-secrets.json (gitignored)
{
  "atlassian": {
    "JIRA_EMAIL": "your.email@company.com",
    "JIRA_API_TOKEN": "your-personal-token"
  }
}
```

### 3. Merge at Runtime

The installer supports merging shared config with personal secrets automatically.

---

## Troubleshooting

### "MCP verification failed"

| Error | Cause | Fix |
|-------|-------|-----|
| `No MCP configuration files found` | Config missing | Run `npx @aloha_kaptoxa/jira-task-formatter install` |
| `Atlassian MCP server not configured` | Wrong server name | Ensure `"atlassian"` key in mcpServers |
| `Connection timeout` | Network/firewall | Check VPN, corporate firewall |
| `401 Unauthorized` | Invalid token | Regenerate API token at id.atlassian.com |
| `403 Forbidden` | Insufficient permissions | Ask admin for "Browse Projects" + "Create Issues" |
| `ENOTFOUND` | Wrong Jira URL | Verify URL opens in browser |

### Debug Mode

```bash
# Enable debug logging
MCP_LOG_LEVEL=debug npx @aloha_kaptoxa/jira-task-formatter verify-mcp

# Test raw MCP connection
npx @modelcontextprotocol/server-atlassian --help
```

### Common Fixes

```bash
# 1. Token expired → regenerate
# 2. Email mismatch → use exact Atlassian account email
# 3. URL format → must include https://, no trailing slash
# 4. Permissions → need "Jira User" + "Create Issues" in project
```

---

## Security Best Practices

### 1. Token Rotation

```bash
# Rotate every 90 days
# 1. Create new token at id.atlassian.com
# 2. Update mcp.json
# 3. Revoke old token
# 4. Verify: npx @aloha_kaptoxa/jira-task-formatter verify-mcp
```

### 2. Least Privilege

Create dedicated service account:
- Email: `opencode-bot@company.com`
- Permissions: Only required projects
- Token: Scoped to service account

### 3. Environment Variables (CI/CD)

```bash
# GitHub Actions / GitLab CI
JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN }}
JIRA_EMAIL: ${{ secrets.JIRA_EMAIL }}
JIRA_URL: ${{ vars.JIRA_URL }}
```

---

## Verification Checklist

- [ ] Jira Cloud URL accessible in browser
- [ ] API token created at id.atlassian.com
- [ ] Email matches Atlassian account exactly
- [ ] `~/.config/opencode/mcp.json` exists with `atlassian` server
- [ ] `verify-mcp` passes without errors
- [ ] `/jira-task epic "Test"` creates issue in Jira
- [ ] Issue appears in correct project

---

## Advanced: Custom MCP Server

For on-premise Jira or advanced needs, use custom MCP server:

```json
{
  "mcpServers": {
    "atlassian-custom": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-e", "JIRA_URL",
        "-e", "JIRA_EMAIL",
        "-e", "JIRA_API_TOKEN",
        "mcp/atlassian:latest"
      ],
      "env": {
        "JIRA_URL": "https://jira.internal.company.com",
        "JIRA_EMAIL": "bot@company.com",
        "JIRA_API_TOKEN": "${JIRA_API_TOKEN}"
      }
    }
  }
}
```

---

## Related

- [Hierarchy Patterns](/docs/hierarchy.md) — Using MCP for complex hierarchies
- [Issue Types](/docs/issue-types.md) — All templates with MCP field mapping
- [Automation](/blog/automate-jira-tickets.md) — CI/CD with MCP
- [Comparison](/docs/comparison.md) — MCP vs manual vs jira-task-formatter