# Jira Issue Types Reference

Reference for all **10 issue type templates** in `templates/*.json` used by `jira-task-formatter`.

> **Note:** At runtime, exact Jira issue type names are loaded dynamically from your Jira project via `jira_get_project_issue_types` and stored in `.jira-config.json` under `issueTypes.parent` and `issueTypes.subtask`.

---

## Quick Reference Table (10 Templates)

| Template File | Type | Kind (`isParent`) | Summary Format | Epic Link / Parent Required |
|---------------|------|-------------------|----------------|-----------------------------|
| `epic.json` | **Epic** | `true` | `{goal}` (2–3 words) | None |
| `story.json` | **Story** | `true` | `{title}` (1–5 words) | `epicLink` required |
| `task.json` | **Task (BT)** | `true` | `D: {app? - }{what}` | `epicLink` required |
| `bug.json` | **Bug** | `true` | `F: {what}` / `B: {app} - {what}` | `epicLink` required |
| `devtask.json` | **DevTask** | `false` (Sub-task) | `D: {what}` | `parent` required |
| `analysistask.json` | **AnalysisTask** | `false` (Sub-task) | `Аналитика` or `Аналитика: {what}` | `parent` required |
| `subtask.json` | **SubTask** | `false` (Sub-task) | `{what}` (1–6 words) | `parent` required |
| `testingtask.json` | **TestingTask** | `false` (Sub-task) | Free format | `parent` required |
| `designtask.json` | **DesignTask** | `false` (Sub-task) | Free format | `parent` required |
| `defect.json` | **Defect** | `false` (Sub-task) | Free format | `parent` required |

---

## Parent Issue Types (`isParent: true`)

### 1. Epic (`templates/epic.json`)
- **Summary:** 2–3 words describing the initiative goal (e.g., `Авторизация пользователей`)
- **Description:** Required (`Wiki: {wikiUrl}\n\nКратко: {brief}`)
- **Fields:** `component`, `sprint`, `timetracking_originalestimate` (optional, Jira duration e.g. `2d`)
- **Command:** `/jira-task epic` or `/jira-task draft epic`

### 2. Story (`templates/story.json`)
- **Summary:** 1–5 words describing the decomposed story (forbids `D:`, `F:`, `B:`, `Аналитика` prefixes)
- **Description:** Required (`Wiki: {wikiUrl}\n\nКратко: {brief}`)
- **Fields:** `epicLink` (required), `component`, `sprint`, `timetracking_originalestimate` (optional)
- **Command:** `/jira-task story` or `/jira-task draft story`

### 3. Task / BT (`templates/task.json`)
- **Summary:** `D: {app} - {what}` or `D: {what}` (requires `D: ` prefix)
- **Description:** Required (`Wiki: {wikiUrl}\n\nКратко: {brief}`)
- **Fields:** `epicLink` (required), `component`, `sprint`, `timetracking_originalestimate` (optional)
- **Command:** `/jira-task task`

### 4. Bug (`templates/bug.json`)
- **Summary:** `F: {what}` (frontend) or `B: {app} - {what}` (backend)
- **Description:** Required (`Wiki: {wikiUrl}\n\nКратко: {brief}`)
- **Fields:** `epicLink` (required), `component`, `sprint`, `timetracking_originalestimate` (optional)
- **Command:** `/jira-task bug`

---

## Sub-task Issue Types (`isParent: false`)

All 6 sub-task types are created via `jira_create_issue` with `additional_fields: '{"parent": "PARENT-KEY"}'` and exact localized `issue_type` from `issueTypes.subtask`. All support optional `timetracking_originalestimate` (`1h 30m`, `4h`, `2d`, `30m`).

### 5. DevTask (`templates/devtask.json`)
- **Summary:** `D: {what}` (requires `D: ` prefix)
- **Fields:** `parent` (required), `component` (inherits from parent), `sprint` (inherits from parent), `timetracking_originalestimate`

### 6. AnalysisTask (`templates/analysistask.json`)
- **Summary:** `Аналитика` or `Аналитика: {what}`
- **Fields:** `parent` (required), `component`, `sprint`, `timetracking_originalestimate`

### 7. SubTask (`templates/subtask.json`)
- **Summary:** 1–6 words answering "What needs to be done?"
- **Fields:** `parent` (required), `component`, `sprint`, `timetracking_originalestimate`

### 8. TestingTask (`templates/testingtask.json`)
- **Summary:** Free format describing what to test
- **Fields:** `parent` (required), `component`, `sprint`, `timetracking_originalestimate`

### 9. DesignTask (`templates/designtask.json`)
- **Summary:** Free format describing what to design
- **Fields:** `parent` (required), `component`, `sprint`, `timetracking_originalestimate`

### 10. Defect (`templates/defect.json`)
- **Summary:** Free format describing what to fix
- **Fields:** `parent` (required), `component`, `sprint`, `timetracking_originalestimate`

---

## Commands

```bash
/jira-task               # Interactive menu (draft / task / config)
/jira-task epic          # Create Epic
/jira-task story         # Create Story
/jira-task task          # Create Task (BT)
/jira-task bug           # Create Bug
/jira-task subtask       # Create Subtask (dynamic type menu)
/jira-task estimate      # Set/view timetracking_originalestimate
/jira-task preview       # Preview without creating in Jira
/jira-task validate      # Validate issue JSON
```

---

## Related

- [Hierarchy Patterns](/docs/hierarchy.md) — Combining types into hierarchies
- [MCP Setup](/docs/mcp-setup.md) — Atlassian MCP setup
- [Comparison](/docs/comparison.md) — vs manual Jira issue creation
