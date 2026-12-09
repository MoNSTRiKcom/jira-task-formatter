# Jira Issue Types Reference

Complete field schemas, templates, and usage for all 10 issue types in jira-task-formatter.

---

## Issue Type Hierarchy

```
Epic (Level 1) — Initiative
├── Business Task (Level 2) — Business capability
├── Story (Level 3) — User feature
├── Task (Level 3) — Technical work
├── Bug (Level 3) — Defect
├── Spike (Level 3) — Research
├── Subtask (Level 4) — Implementation unit
└── Analysis Task (Level 3) — Discovery
    └── Design Task (Level 3) — UX/UI design
        └── Testing Task (Level 3) — QA work
```

---

## Quick Reference Table

| Type | Key | Parent Required | Children Allowed | Typical Duration |
|------|-----|-----------------|------------------|------------------|
| **Epic** | `EPIC` | None | BT, Story, Task | Weeks-Months |
| **Business Task** | `BT` | Epic | Story, Task | 1-3 Weeks |
| **Story** | `STORY` | BT | Subtask | 1-5 Days |
| **Task** | `TASK` | BT/Epic | Subtask | 1-3 Days |
| **Bug** | `BUG` | BT/Epic | Subtask | Hours-Days |
| **Spike** | `SPIKE` | BT/Epic | Subtask | 1-2 Days |
| **Analysis Task** | `ANALYSIS` | BT/Epic | Subtask | 1-3 Days |
| **Design Task** | `DESIGN` | BT/Epic/Story | Subtask | 1-5 Days |
| **Testing Task** | `TESTING` | BT/Epic/Story | Subtask | 1-3 Days |
| **Subtask** | `SUBTASK` | Story/Task/Bug/Spike | None | Hours-Day |

---

## Detailed Schemas

### 1. Epic

**Purpose:** Large initiative spanning multiple sprints/teams

```json
{
  "type": "Epic",
  "required": ["summary", "description"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "fixVersions": "string[]",
    "epicName": "string (auto from summary)",
    "epicColor": "color_1...color_9"
  }
}
```

**CLI:**
```bash
/jira-task epic "Payment System v2" \
  --description="Complete rewrite of payment processing" \
  --priority=High \
  --labels="payments,platform" \
  --components="Billing,API"
```

**Template:** `templates/epic.json`

---

### 2. Business Task (BT)

**Purpose:** Business capability or deliverable within an Epic

```json
{
  "type": "Business Task",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "EPIC-123 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "storyPoints": "number (1,2,3,5,8,13,21)",
    "businessValue": "number (1-100)"
  }
}
```

**CLI:**
```bash
/jira-task bt "Tokenization Service" \
  --epic=PAY-123 \
  --description="PCI-compliant token vault" \
  --assignee=backend-lead \
  --story-points=13 \
  --business-value=90
```

**Template:** `templates/bt.json`

---

### 3. Story

**Purpose:** User-facing feature delivering value

```json
{
  "type": "Story",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "storyPoints": "number (1,2,3,5,8,13)",
    "acceptanceCriteria": "string (Markdown checklist)",
    "definitionOfDone": "string (Markdown)",
    "epicLink": "EPIC-123 (auto from parent)"
  }
}
```

**CLI:**
```bash
/jira-task story "Vault API" \
  --bt=PAY-124 \
  --description="As a developer, I want a token vault API, so that I can securely store payment tokens" \
  --acceptance-criteria="POST /tokens creates token\nGET /tokens/{id} retrieves token\nDELETE /tokens/{id} revokes token" \
  --story-points=8
```

**Template:** `templates/story.json`

---

### 4. Task

**Purpose:** Technical work not directly user-facing

```json
{
  "type": "Task",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "storyPoints": "number (1,2,3,5,8)",
    "taskType": "refactor | infrastructure | documentation | devops | security"
  }
}
```

**CLI:**
```bash
/jira-task task "Update Dependencies" \
  --bt=PAY-124 \
  --task-type=refactor \
  --description="Upgrade Node 18→20, TypeScript 4→5" \
  --story-points=5
```

**Template:** `templates/task.json`

---

### 5. Bug

**Purpose:** Defect in existing functionality

```json
{
  "type": "Bug",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "severity": "Critical | Major | Minor | Cosmetic",
    "environment": "string (prod, staging, dev)",
    "stepsToReproduce": "string (numbered list)",
    "expectedBehavior": "string",
    "actualBehavior": "string",
    "rootCause": "string (optional, post-fix)"
  }
}
```

**CLI:**
```bash
/jira-task bug "Token expiry not checked" \
  --bt=PAY-124 \
  --severity=Critical \
  --environment=prod \
  --steps="1. Get valid token\n2. Wait 25 hours\n3. Use token\n4. Token accepted (should reject)" \
  --expected="401 Unauthorized" \
  --actual="200 OK"
```

**Template:** `templates/bug.json`

---

### 6. Spike

**Purpose:** Time-boxed research/investigation

```json
{
  "type": "Spike",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "timeboxHours": "number (default: 8)",
    "spikeType": "technical | architectural | security | performance",
    "questions": "string[] (what to answer)",
    "deliverable": "document | prototype | decision | estimate"
  }
}
```

**CLI:**
```bash
/jira-task spike "Evaluate GraphQL vs REST" \
  --bt=PAY-124 \
  --timebox=16 \
  --spike-type=architectural \
  --questions="Performance? Team experience? Migration cost?" \
  --deliverable=decision
```

**Template:** `templates/spike.json`

---

### 7. Analysis Task

**Purpose:** Discovery and requirements gathering

```json
{
  "type": "Analysis Task",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "analysisType": "requirements | feasibility | impact | competitor",
    "stakeholders": "string[]",
    "deliverable": "spec | decision | estimate | diagram"
  }
}
```

**CLI:**
```bash
/jira-task analysis "Payment Provider Comparison" \
  --bt=PAY-124 \
  --analysis-type=competitor \
  --stakeholders="product,engineering,finance" \
  --deliverable=spec
```

**Template:** `templates/analysistask.json`

---

### 8. Design Task

**Purpose:** UX/UI design work

```json
{
  "type": "Design Task",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 or STORY-789 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "designType": "wireframe | prototype | hifi | design-system | accessibility",
    "figmaLink": "string (URL)",
    "platforms": "web | ios | android | desktop",
    "deliverable": "figma | zeplin | storybook | spec"
  }
}
```

**CLI:**
```bash
/jira-task design "Payment Flow Wireframes" \
  --story=PAY-125 \
  --design-type=wireframe \
  --figma-link="https://figma.com/file/..." \
  --platforms="web,ios,android"
```

**Template:** `templates/designtask.json`

---

### 9. Testing Task

**Purpose:** QA and testing work

```json
{
  "type": "Testing Task",
  "required": ["summary", "description", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown)",
    "parent": "BT-456 or EPIC-123 or STORY-789 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "testType": "manual | automation | performance | security | regression | exploratory",
    "testPlanLink": "string (URL)",
    "environments": "string[]",
    "deliverable": "test-report | automation-suite | bug-list"
  }
}
```

**CLI:**
```bash
/jira-task testing "Vault API Test Automation" \
  --story=PAY-125 \
  --test-type=automation \
  --environments="staging,prod" \
  --test-plan-link="https://confluence.company.com/..."
```

**Template:** `templates/testingtask.json`

---

### 10. Subtask

**Purpose:** Atomic implementation unit

```json
{
  "type": "Subtask",
  "required": ["summary", "parent"],
  "fields": {
    "summary": "string (max 255)",
    "description": "string (ADF/Markdown, optional)",
    "parent": "STORY-789 or TASK-789 or BUG-789 or SPIKE-789 (required)",
    "labels": "string[]",
    "components": "string[]",
    "priority": "Highest | High | Medium | Low | Lowest",
    "assignee": "accountId",
    "originalEstimate": "string (e.g., 4h, 1d)",
    "remainingEstimate": "string (auto-tracked)",
    "subtaskType": "frontend | backend | devops | qa | docs | design"
  }
}
```

**CLI:**
```bash
# Interactive (prompts for each)
/jira-task subtask --story=PAY-125

# Bulk generic
/jira-task subtask --story=PAY-125 --count=5

# Custom list
/jira-task subtask "DB schema,API endpoints,Unit tests,Integration tests,Docs" --story=PAY-125

# With template
/jira-task subtask --story=PAY-125 --template=dev
```

**Template:** `templates/subtask.json`

---

## Subtask Templates

### Template: `dev` (Standard Development)
```
1. Design & Planning
2. Implementation
3. Code Review
4. Testing
5. Documentation
6. Deploy & Verify
```

### Template: `qa` (QA-Focused)
```
1. Test Case Design
2. Automation Scripts
3. Manual Test Execution
4. Regression Testing
5. Bug Verification
6. Sign-off
```

### Template: `devops` (DevOps)
```
1. CI Pipeline Update
2. Infrastructure Changes
3. Deployment Script
4. Rollback Plan
5. Monitoring/Alerts
6. Post-deploy Verification
```

### Template: `frontend` / `backend`
```
Frontend: Components, State, API Integration, Styles, Tests, Storybook
Backend: Schema, API, Logic, Tests, Migration, Docs
```

---

## Field Validation Rules

| Field | Validation |
|-------|------------|
| `summary` | Required, 1-255 chars |
| `description` | Required for Epic/BT/Story/Task/Bug/Spike/Analysis/Design/Testing |
| `parent` | Required for all except Epic; must exist; correct hierarchy level |
| `storyPoints` | Fibonacci: 1,2,3,5,8,13,21 (Epic/BT), 1,2,3,5,8,13 (Story/Task) |
| `priority` | Highest, High, Medium, Low, Lowest |
| `labels` | Array, max 20, each 1-100 chars, no spaces |
| `components` | Must exist in project |
| `assignee` | Valid accountId or email |
| `acceptanceCriteria` | Markdown checklist format |
| `stepsToReproduce` | Numbered list for Bugs |

---

## CLI Usage Patterns

### Create Single Issue
```bash
/jira-task <type> "Summary" [options]
```

### Create Multiple (Stories/Subtasks)
```bash
/jira-task story "Story A,Story B,Story C" --bt=BT-123
/jira-task subtask "Task 1,Task 2,Task 3" --story=STORY-456
```

### From File (JSON/CSV)
```bash
/jira-task import --file=issues.json --validate
/jira-task import --file=sprint.csv
```

### Dry-run Validation
```bash
/jira-task epic "Test" --dry-run
# Shows: validation errors, would-create preview, no API calls
```

---

## Template Files

Located in `templates/` directory:

| File | Issue Type |
|------|------------|
| `epic.json` | Epic |
| `bt.json` | Business Task |
| `story.json` | Story |
| `task.json` | Task |
| `bug.json` | Bug |
| `spike.json` | Spike |
| `analysistask.json` | Analysis Task |
| `designtask.json` | Design Task |
| `testingtask.json` | Testing Task |
| `subtask.json` | Subtask |

Each template contains default field values and structure.

---

## Related

- [Hierarchy Patterns](/docs/hierarchy.md) — Combining types into hierarchies
- [MCP Setup](/docs/mcp-setup.md) — Atlassian MCP field mapping
- [Comparison](/docs/comparison.md) — vs manual Jira issue creation