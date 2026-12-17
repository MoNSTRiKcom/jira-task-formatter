# Jira Issue Hierarchy Patterns

Guide to Epic → Business Requirement (BT) → Story → Subtask hierarchies in `jira-task-formatter`.

---

## Hierarchy Overview

```
Epic (Initiative)
├── Business Requirement / Task (BT) — linked to Epic via Epic Link
└── Story — linked to Epic via Epic Link, linked to BT via Issue Link (Parent-Child)
    ├── Analysis Subtask (parent = Story)
    └── Dev Subtask (parent = Story)
```

| Level | Issue Type | Relationship |
|-------|------------|--------------|
| 1 | **Epic** | Root initiative (no parent required) |
| 2 | **Business Requirement / Task (BT)** | Linked to Epic via `additional_fields.epicKey` |
| 2 | **Story** | Linked to Epic via `additional_fields.epicKey` + Issue Link to BT (`10401`) |
| 3 | **Subtasks** (`AnalysisTask`, `DevTask`, etc.) | Linked to Story via `additional_fields.parent` |

---

## Creating Hierarchies in Chat

### 1. Full Draft (`draft full`)

Creates the entire hierarchy sequentially in auto-fill mode (using template defaults + `defaultComponent` + active sprint from `.jira-config.json`), showing a preview table + ASCII tree before creating anything:

```bash
/jira-task draft full
```

Created sequence:
1. **Epic** (`DRAFT: Инициатива`)
2. **BT** (`DRAFT: БТ`, Epic Link → `#1`)
3. **Story** (`DRAFT: Часть истории инициативы`, Epic Link → `#1`)
4. **Issue Link** Story → BT (`linkTypeId: 10401`)
5. **Analysis Subtask** (`parent` → Story)
6. **Dev Subtask** (`parent` → Story)

### 2. BT + Story under Existing Epic (`draft bt-story`)

Asks only for the existing Epic key (e.g., `PROJ-123`), then creates BT, Story, the Story → BT link, and two subtasks (Analysis + Dev) after preview confirmation:

```bash
/jira-task draft bt-story
```

### 3. Single Draft Epic or Story

```bash
# Interactive prompts with draft defaults
/jira-task draft epic
/jira-task draft story
```

### 4. Step-by-Step Single Issues & Subtasks

```bash
/jira-task epic
/jira-task task
/jira-task story
/jira-task bug
/jira-task subtask
```

---

## Validation & Safety Rules

| Rule | Description |
|------|-------------|
| Epic Link required | All parent types except `Epic` require an Epic Link before creation |
| Exact localized types | `issue_type` is resolved dynamically from `issueTypes.parent` / `issueTypes.subtask` in `.jira-config.json` |
| Sequential creation | Hierarchies are created sequentially with `jira_create_issue` (not `jira_batch_create_issues`) so keys resolve cleanly |
| Post-creation Epic Link check | BT and Story are checked via `jira_get_issue`, with `jira_link_to_epic` fallback if missing |
| Mandatory confirmation | Every create, edit, or delete operation requires interactive confirmation via `question()` |

---

## Related

- [Issue Types Reference](/docs/issue-types.md) — Field schemas per template
- [Comparison Guide](/docs/comparison.md) — vs manual/raw MCP
- [MCP Setup](/docs/mcp-setup.md) — Atlassian MCP configuration
