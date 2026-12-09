# Automate Jira Tickets with OpenCode: From Hours to Seconds

*Stop clicking through Jira UI. Start creating complex issue hierarchies with a single command.*

---

## The Problem: Manual Jira is Slow

Creating a single Epic with 3 Stories and 12 Subtasks manually:

| Step | Time |
|------|------|
| Create Epic | 2 min |
| Create 3 Stories (link to Epic) | 6 min |
| Create 12 Subtasks (link each to Story) | 24 min |
| **Total** | **~32 minutes** |

With **jira-task-formatter**: **~45 seconds**

---

## Installation (30 seconds)

```bash
# One command installs everything
npx @aloha_kaptoxa/jira-task-formatter install

# Or if you have the package locally
npm link
jira-task-formatter install
```

The installer:
1. Detects OpenCode
2. Configures MCP Atlassian automatically
3. Installs `/jira-task` slash command
4. Verifies Jira connection

---

## Basic Usage

### Single Issue
```bash
/jira-task story "User login with OAuth2"
```

### With Full Context
```bash
/jira-task story "Vault API" \
  --bt=PAY-124 \
  --description="As a dev, I want token vault API" \
  --acceptance-criteria="POST /tokens creates token\nGET /tokens/{id} retrieves" \
  --story-points=8 \
  --assignee=backend-lead
```

---

## Creating Full Hierarchies

### Interactive Wizard
```bash
/jira-task hierarchy
# Prompts: Epic name → BTs → Stories → Subtasks per story
```

### One-Liner (CI/CD Friendly)
```bash
/jira-task hierarchy \
  --epic="Q3 Platform Migration" \
  --bts="Auth Refactor,API Gateway,Database" \
  --stories-per-bt=3 \
  --subtasks-per-story=4
```

**Creates:** 1 Epic + 3 BTs + 9 Stories + 36 Subtasks = **49 issues in ~8 seconds**

---

## Bulk Subtask Patterns

### Standard Dev Template
```bash
/jira-task subtask --story=ABC-123 --template=dev
# Creates 6 subtasks: Design, Implementation, Review, Testing, Docs, Deploy
```

### Custom Count
```bash
/jira-task subtask --story=ABC-123 --count=8
# Creates: Subtask 1, Subtask 2... Subtask 8
```

### Custom List
```bash
/jira-task subtask "DB schema,API endpoints,Tests,Docs" --story=ABC-123
```

---

## CI/CD Integration

### GitHub Actions: Sprint Setup

```yaml
# .github/workflows/sprint-setup.yml
name: Sprint Setup
on:
  workflow_dispatch:
    inputs:
      sprint:
        description: 'Sprint name'
        required: true

jobs:
  create-hierarchy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Install jira-task-formatter
        run: npm install -g @aloha_kaptoxa/jira-task-formatter
        
      - name: Create Sprint Hierarchy
        env:
          JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN }}
          JIRA_EMAIL: ${{ secrets.JIRA_EMAIL }}
          JIRA_URL: ${{ vars.JIRA_URL }}
        run: |
          jira-task-formatter hierarchy \
            --epic="Sprint ${{ github.event.inputs.sprint }}" \
            --from-file=.github/sprint-plan.json
```

### Sprint Plan File (`.github/sprint-plan.json`)
```json
{
  "epic": "Sprint 42: Payment v2",
  "businessTasks": [
    {
      "summary": "Tokenization Service",
      "stories": [
        { "summary": "Vault API", "subtasks": 5 },
        { "summary": "Webhook Handler", "subtasks": 3 },
        { "summary": "Audit Log", "subtasks": 2 }
      ]
    },
    {
      "summary": "Migration Tooling",
      "stories": [
        { "summary": "Data Migration Script", "subtasks": 4 },
        { "summary": "Rollback Procedure", "subtasks": 2 }
      ]
    }
  ]
}
```

---

## Dry-Run: Validate Before Create

```bash
# Preview what would be created (no API calls)
/jira-task hierarchy \
  --epic="Test Epic" \
  --bts="BT1,BT2" \
  --stories-per-bt=2 \
  --subtasks-per-story=3 \
  --dry-run
```

**Output:**
```
🔍 DRY-RUN MODE: No changes will be made

📋 Would create:
  Epic: "Test Epic"
  ├── BT: "BT1"
  │   ├── Story: "BT1 Story 1"
  │   │   ├── Subtask 1
  │   │   ├── Subtask 2
  │   │   └── Subtask 3
  │   └── Story: "BT1 Story 2"
  │       ├── Subtask 1
  │       ├── Subtask 2
  │       └── Subtask 3
  └── BT: "BT2"
      ├── Story: "BT2 Story 1"
      └── Story: "BT2 Story 2"
          ├── Subtask 1
          ├── Subtask 2
          └── Subtask 3

Total: 1 Epic + 2 BTs + 4 Stories + 12 Subtasks = 19 issues
✅ Validation passed
```

---

## Real-World Time Savings

| Scenario | Manual | Automated | Savings |
|----------|--------|-----------|---------|
| Sprint planning (5 Epics, 50 Stories) | 4 hours | 5 minutes | **98%** |
| Bug triage (create 20 bugs with subtasks) | 45 min | 2 min | **95%** |
| Epic breakdown (quarterly planning) | 2 hours | 3 min | **97%** |
| Daily standup follow-up | 10 min | 30 sec | **95%** |

---

## Advanced: Import from CSV

### CSV Format
```csv
type,summary,parent,description,assignee,priority,storyPoints
Epic,"Q3 Platform Migration",,"Major platform upgrade",,High,
BT,"Auth Refactor",Q3-PLATFORM,"OAuth2 + SSO migration",backend-lead,High,13
Story,"OAuth2 Implementation",AUTH-REFACTOR,"Google + GitHub providers",dev-1,Medium,8
Subtask,"Google Provider",OAUTH2-IMPL,,dev-1,Medium,
Subtask,"GitHub Provider",OAUTH2-IMPL,,dev-1,Medium,
```

### Import Command
```bash
# Validate first
jira-task-formatter import --file=sprint-42.csv --validate-only

# Actually create
jira-task-formatter import --file=sprint-42.csv
```

---

## Team Workflow

### 1. Planning Session
```bash
# PM creates hierarchy interactively
/jira-task hierarchy
```

### 2. Developer Picks Up Work
```bash
# View assigned subtasks
/jira-task my-work

# Start subtask (transitions to In Progress)
/jira-task start PAY-128
```

### 3. Progress Tracking
```bash
# Epic progress
/jira-task progress PAY-123

# Tree view
/jira-task tree PAY-123
```

---

## Configuration for Teams

### Shared MCP Config (`.opencode/mcp.json`)
```json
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

### Per-User Secrets (`.opencode/mcp-secrets.json`, gitignored)
```json
{
  "atlassian": {
    "JIRA_EMAIL": "your.email@company.com",
    "JIRA_API_TOKEN": "your-token"
  }
}
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "MCP verification failed" | Run `jira-task-formatter verify-mcp` for details |
| "401 Unauthorized" | Regenerate API token at id.atlassian.com |
| "Parent not found" | Check Epic/BT key exists in Jira |
| Slow creation | Use `--dry-run` to validate, batch similar issues |

---

## Resources

- [Full Documentation](https://github.com/MoNSTRiKcom/jira-task-formatter)
- [Hierarchy Patterns](/docs/hierarchy.md)
- [Issue Types Reference](/docs/issue-types.md)
- [MCP Setup Guide](/docs/mcp-setup.md)
- [Comparison vs Alternatives](/docs/comparison.md)

---

## Start Automating Today

```bash
npx @aloha_kaptoxa/jira-task-formatter install
/jira-task hierarchy
```

**From 32 minutes to 45 seconds. Every sprint.**