# Jira Issue Hierarchy Patterns

Complete guide to Epic → BT → Story → Subtask hierarchies with jira-task-formatter.

---

## Hierarchy Overview

```
Epic (Initiative)
└── Business Task (BT) — Business capability
    └── Story — User-facing feature
        └── Subtask — Technical implementation unit
```

| Level | Issue Type | Purpose | Typical Count |
|-------|------------|---------|---------------|
| 1 | **Epic** | Large initiative spanning months | 1 per quarter |
| 2 | **Business Task** | Business capability/deliverable | 3-8 per Epic |
| 3 | **Story** | User-facing feature | 2-5 per BT |
| 4 | **Subtask** | Technical work unit | 3-10 per Story |

---

## Creating Hierarchies

### Single Command: Full Hierarchy

```bash
# Interactive wizard creates all levels
/jira-task hierarchy

# Or direct with all params
/jira-task epic "Q3 Platform Migration" \
  --bt="Auth Refactor" \
  --stories="OAuth2,SSO,MFA" \
  --subtasks=5
```

### Level-by-Level Creation

#### 1. Create Epic

```bash
/jira-task epic "Payment System v2" \
  --description="Complete rewrite of payment processing" \
  --labels="payments,platform,q3" \
  --components="Billing,API"
```

**Output:**
```
✅ Created Epic: PAY-123 "Payment System v2"
   Key: PAY-123 | Status: Backlog
```

#### 2. Create Business Task under Epic

```bash
/jira-task bt "Tokenization Service" \
  --epic=PAY-123 \
  --description="PCI-compliant token vault" \
  --assignee=backend-lead
```

**Output:**
```
✅ Created BT: PAY-124 "Tokenization Service"
   Parent: PAY-123 (Epic) | Status: Backlog
```

#### 3. Create Stories under BT

```bash
# Single story
/jira-task story "Vault API" --bt=PAY-124

# Multiple stories at once
/jira-task story "Vault API,Webhook Handler,Audit Log" --bt=PAY-124
```

**Output:**
```
✅ Created 3 Stories under PAY-124:
   PAY-125 "Vault API"
   PAY-126 "Webhook Handler"
   PAY-127 "Audit Log"
```

#### 4. Create Subtasks under Stories

```bash
# Interactive (prompts for each story)
/jira-task subtask --story=PAY-125

# Bulk with count
/jira-task subtask --story=PAY-125 --count=5

# Custom subtasks
/jira-task subtask "DB schema,API endpoints,Tests,Docs,Review" --story=PAY-125
```

**Output:**
```
✅ Created 5 Subtasks under PAY-125:
   PAY-128 "DB schema"
   PAY-129 "API endpoints"
   PAY-130 "Tests"
   PAY-131 "Docs"
   PAY-132 "Review"
```

---

## Hierarchy Templates

### Template 1: Feature Epic (Standard)

```
Epic: "User Dashboard Redesign"
├── BT: "Frontend Migration"
│   ├── Story: "React 18 Upgrade"
│   │   ├── Subtask: "Update dependencies"
│   │   ├── Subtask: "Fix breaking changes"
│   │   └── Subtask: "Test suite update"
│   └── Story: "New Design System"
│       ├── Subtask: "Token migration"
│       ├── Subtask: "Component library"
│       └── Subtask: "Storybook setup"
└── BT: "Backend API v2"
    ├── Story: "GraphQL Migration"
    └── Story: "Performance Optimization"
```

```bash
# One command creates all
/jira-task hierarchy \
  --epic="User Dashboard Redesign" \
  --bts="Frontend Migration,Backend API v2" \
  --stories-per-bt=2 \
  --subtasks-per-story=3
```

### Template 2: Bug Fix Epic

```
Epic: "Critical Security Patches"
├── BT: "Auth Vulnerabilities"
│   ├── Story: "JWT Expiration Fix"
│   │   ├── Subtask: "Update token TTL"
│   │   ├── Subtask: "Refresh token rotation"
│   │   └── Subtask: "Integration tests"
│   └── Story: "Rate Limiting"
│       ├── Subtask: "Redis limiter"
│       └── Subtask: "Config tuning"
└── BT: "Data Encryption"
    └── Story: "PII Encryption at Rest"
```

```bash
/jira-task hierarchy \
  --epic="Critical Security Patches" \
  --template=security \
  --priority=Highest
```

### Template 3: Technical Debt Epic

```
Epic: "Legacy Code Cleanup"
├── BT: "Module Extraction"
│   ├── Story: "Extract Auth Module"
│   │   ├── Subtask: "Identify boundaries"
│   │   ├── Subtask: "Create package"
│   │   ├── Subtask: "Update imports"
│   │   └── Subtask: "E2E tests"
│   └── Story: "Extract Payment Module"
└── BT: "Dependency Updates"
    ├── Story: "Node 18 → 20"
    └── Story: "TypeScript 4 → 5"
```

---

## Bulk Subtask Patterns

### Pattern 1: Standard Development Subtasks

```bash
/jira-task subtask --story=ABC-123 --template=dev
```

Creates:
- `Design & Planning`
- `Implementation`
- `Code Review`
- `Testing`
- `Documentation`
- `Deploy & Verify`

### Pattern 2: QA-Focused Subtasks

```bash
/jira-task subtask --story=ABC-123 --template=qa
```

Creates:
- `Test Case Design`
- `Automation Scripts`
- `Manual Test Execution`
- `Regression Testing`
- `Bug Verification`
- `Sign-off`

### Pattern 3: DevOps Subtasks

```bash
/jira-task subtask --story=ABC-123 --template=devops
```

Creates:
- `CI Pipeline Update`
- `Infrastructure Changes`
- `Deployment Script`
- `Rollback Plan`
- `Monitoring/Alerts`
- `Post-deploy Verification`

### Pattern 4: Custom Count (Generic)

```bash
# Creates N generic subtasks: "Subtask 1", "Subtask 2"...
/jira-task subtask --story=ABC-123 --count=8

# With prefix
/jira-task subtask --story=ABC-123 --count=5 --prefix="API "
# Creates: "API 1", "API 2", "API 3", "API 4", "API 5"
```

---

## Validation Rules

| Rule | Enforced | Description |
|------|----------|-------------|
| Epic cannot have parent | ✅ | Top level only |
| BT must have Epic parent | ✅ | `--epic` required |
| Story must have BT parent | ✅ | `--bt` required |
| Subtask must have Story parent | ✅ | `--story` required |
| No circular references | ✅ | Auto-detected |
| Max depth: 4 levels | ✅ | Epic→BT→Story→Subtask |
| Subtask cannot have children | ✅ | Leaf nodes only |

---

## Visualizing Hierarchies

### CLI Tree View

```bash
/jira-task tree PAY-123
```

**Output:**
```
PAY-123 Epic: Payment System v2 [Backlog]
└── PAY-124 BT: Tokenization Service [Backlog]
    ├── PAY-125 Story: Vault API [To Do]
    │   ├── PAY-128 Subtask: DB schema [To Do]
    │   ├── PAY-129 Subtask: API endpoints [In Progress]
    │   ├── PAY-130 Subtask: Tests [To Do]
    │   ├── PAY-131 Subtask: Docs [To Do]
    │   └── PAY-132 Subtask: Review [To Do]
    ├── PAY-126 Story: Webhook Handler [To Do]
    └── PAY-127 Story: Audit Log [To Do]
```

### Progress Tracking

```bash
/jira-task progress PAY-123
```

**Output:**
```
Epic PAY-123: Payment System v2
├── 2/3 BTs started (67%)
├── 5/12 Stories done (42%)
├── 18/45 Subtasks done (40%)
└── Estimated completion: 2024-08-15
```

---

## Best Practices

### 1. Name Epics with Outcomes, Not Activities
| ❌ Bad | ✅ Good |
|--------|---------|
| "Refactor Auth" | "Passwordless Authentication" |
| "Update Dependencies" | "Node 20 Compatibility" |
| "Fix Bugs" | "Zero Critical Vulnerabilities" |

### 2. Keep BTs Business-Oriented
| ❌ Technical | ✅ Business |
|--------------|-------------|
| "Database Migration" | "Customer Data Portability" |
| "API Refactor" | "Third-party Integration Ready" |
| "Cache Implementation" | "Sub-100ms Response Times" |

### 3. Stories = User Value
Format: `As a [role], I want [action], so that [benefit]`

### 4. Subtasks = Single Developer, Single Day
- If > 1 day → split further
- If requires 2 people → make 2 subtasks
- Each subtask = one commit/PR ideally

---

## Automation Examples

### CI/CD: Auto-create Sprint Hierarchy

```yaml
# .github/workflows/sprint-setup.yml
- name: Create Sprint Hierarchy
  run: |
    npx @aloha_kaptoxa/jira-task-formatter hierarchy \
      --epic="Sprint ${{ github.event.inputs.sprint }}" \
      --from-file=sprint-plan.json \
      --dry-run=false
```

### Bulk Import from CSV

```bash
# CSV: epic,bt,story,subtask,assignee,priority
/jira-task import --file=sprint-42.csv --validate-only
/jira-task import --file=sprint-42.csv
```

---

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| "Parent not found" | Wrong key or deleted | Verify parent exists: `/jira-task view PAY-123` |
| "Circular reference" | Subtask linked to Epic | Check hierarchy: `/jira-task tree PAY-123` |
| "Max depth exceeded" | Trying to nest under Subtask | Subtasks are leaf nodes only |
| "Validation failed" | Missing required fields | Run with `--dry-run` to see errors |

---

## Related

- [Issue Types Reference](/docs/issue-types.md) — Field schemas per type
- [Comparison Guide](/docs/comparison.md) — vs manual/MCP/other skills
- [MCP Setup](/docs/mcp-setup.md) — Atlassian MCP configuration