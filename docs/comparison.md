# Jira Task Formatter vs Alternatives: Detailed Comparison

Choose the right approach for Jira automation. This comparison covers native AI agent skills, manual Jira UI, and raw MCP tool calls.

---

## Quick Comparison Table

| Feature | **jira-task-formatter** | Manual Jira UI | Raw MCP Atlassian |
|---------|------------------------|----------------|-------------------|
| **Installation** | `npx @aloha_kaptoxa/jira-task-formatter install` | N/A | Manual MCP config |
| **Entry Point** | Single `/jira-task` command | Multiple clicks | Multiple MCP tool calls |
| **Issue Hierarchies** | ✅ `draft full` & `draft bt-story` (sequential create + link verification) | Manual linking | Manual calls |
| **Templates** | 10 types (`templates/*.json`) | None | None |
| **Validation** | Summary format, required Epic Link, confirmation preview | Server-side only | Server-side only |
| **MCP Atlassian** | Uses `mcp-atlassian.jira_*` tools | N/A | Raw tool calls |
| **Multi-language** | EN, RU, ZH, ES, Auto | Browser locale | Prompt-dependent |
| **Supported Agents** | OpenCode, Claude Code, Cursor, Hermes, Codex, Antigravity | N/A | Depends on client |
| **Preview Before Write** | ✅ Table + hierarchy tree + JSON + confirmation before create/edit/delete | ❌ | ❌ |
| **License** | MIT | Jira license | Open source |

---

## How jira-task-formatter Helps

### Error Prevention Before Creation
- **Summary format checks:** enforces team prefixes like `D: {what}`, `F: {what}`, `B: {app} - {what}`, `Аналитика: {what}`.
- **Required Epic Link:** blocks creating Story, Task/BT, Bug, etc. without an Epic Link.
- **Reliable Epic Link & Subtasks:** passes `additional_fields.epicKey` / `additional_fields.parent` as JSON strings and runs post-creation `jira_get_issue` + `jira_link_to_epic` fallback for hierarchies.
- **Safe deletion & editing:** shows diff tables before edits and cascade warnings + exclusion checklists before deleting issues.

### Usage Comparison

| Action | Raw MCP | jira-task-formatter |
|--------|---------|---------------------|
| Create Epic | Call `jira_create_issue` with manual payload | `/jira-task epic` (guided prompts + preview) |
| Create Story under Epic | Call `jira_create_issue` with `additional_fields: '{"epicKey": "..."}'` | `/jira-task story` (select Epic from cache + preview) |
| Create Subtask | Remember exact localized `issue_type` and JSON string `parent` | `/jira-task subtask` (reads `issueTypes.subtask` from `.jira-config.json`) |
| Full Initiative Draft | 6+ manual calls (`jira_create_issue`, `jira_create_issue_link`, `jira_get_issue`) | `/jira-task draft full` |

---

## When to Choose jira-task-formatter

✅ **Choose jira-task-formatter if you:**
- Work inside OpenCode, Claude Code, Cursor, Hermes, Codex, or Antigravity
- Want consistent Summary/Description formatting and time estimate prompts (`timetracking_originalestimate`)
- Create Epic → BT → Story → Subtask hierarchies regularly
- Want mandatory preview & confirmation before creating, editing, or deleting Jira issues

❌ **Consider alternatives if you:**
- Prefer traditional non-AI shell scripts (`go-jira`, `jira-cli`) in headless CI pipelines
- Need complex Jira workflow transition automation outside MCP Atlassian

---

## Related Documentation

- [Issue Types Reference](/docs/issue-types.md) — All 10 templates with fields
- [Hierarchy Patterns](/docs/hierarchy.md) — Epic, BT, Story, Subtask patterns
- [MCP Setup Guide](/docs/mcp-setup.md) — Atlassian MCP configuration
- [Automation Guide](/blog/automate-jira-tickets.md) — Workflow overview
