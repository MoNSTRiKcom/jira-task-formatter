# Jira Task Formatter vs Alternatives: Detailed Comparison

Choose the right tool for Jira automation. This comparison covers native OpenCode skills, CLI tools, and MCP-based solutions.

---

## Quick Comparison Table

| Feature | **jira-task-formatter** | Manual Jira UI | Generic MCP Atlassian | Other OpenCode Skills |
|---------|------------------------|----------------|----------------------|----------------------|
| **Installation** | `npx @aloha_kaptoxa/jira-task-formatter install` | N/A | Manual MCP config | Varies |
| **Entry Point** | Single `/jira-task` command | Multiple clicks | Multiple MCP calls | Multiple commands |
| **Issue Hierarchies** | ✅ Epic → BT → Story → Subtasks (auto) | Manual linking | Manual | Rare |
| **Templates** | 10 types (Epic, Story, Bug, Task, etc.) | None | None | 1-2 types |
| **Bulk Subtasks** | ✅ `--subtasks=5` or interactive | ❌ One by one | ❌ | ❌ |
| **Validation** | Schema + required fields pre-flight | Server-side only | Server-side only | Basic |
| **MCP Atlassian** | Built-in, auto-configured | N/A | Manual setup | Manual |
| **Multi-language** | EN, RU, ZH, ES | Browser locale | English only | English only |
| **OpenCode Native** | ✅ Slash command + skill | ❌ | ✅ MCP only | Varies |
| **Dry-run Mode** | ✅ Preview before create | ❌ | ❌ | ❌ |
| **Cost** | Free (MIT) | Jira license | Free | Free/Paid |

---

## Deep Dive: jira-task-formatter vs Manual Jira UI

### Time to Create Complex Hierarchy

| Task | Manual Jira UI | jira-task-formatter |
|------|----------------|---------------------|
| Single Story | ~2 min | ~15 sec |
| Epic + 3 Stories + 12 Subtasks | ~15 min | ~45 sec |
| Bug with all fields | ~3 min | ~20 sec |
| Bulk 20 similar tasks | ~40 min | ~2 min |

### Error Prevention

| Error Type | Manual UI | jira-task-formatter |
|------------|-----------|---------------------|
| Missing required fields | After submit (server error) | **Pre-flight validation** |
| Invalid hierarchy (Story under Bug) | Allowed | **Blocked by schema** |
| Duplicate Epic links | Possible | **Validated** |
| Wrong issue type for hierarchy | Manual check | **Auto-enforced** |

---

## Deep Dive: jira-task-formatter vs Generic MCP Atlassian

### Setup Complexity

```bash
# Generic MCP Atlassian (manual)
# 1. Get Jira API token
# 2. Configure ~/.config/opencode/mcp.json
# 3. Test connection
# 4. Learn MCP tool names
# 5. Call tools manually each time

# jira-task-formatter (automatic)
npx @aloha_kaptoxa/jira-task-formatter install
# → Auto-detects OpenCode
# → Configures MCP Atlassian
# → Installs /jira-task slash command
# → Ready in 30 seconds
```

### Usage Comparison

| Action | Generic MCP | jira-task-formatter |
|--------|-------------|---------------------|
| Create Epic | `mcp_atlassian_create_issue({type: "Epic", ...})` | `/jira-task epic "Platform migration"` |
| Create Story under Epic | `mcp_atlassian_create_issue({type: "Story", parent: "EPIC-123", ...})` | `/jira-task story "User auth" --epic=EPIC-123` |
| Create 10 Subtasks | 10 separate MCP calls | `/jira-task subtask "API endpoints" --count=10` |
| Validate before create | Not available | **Automatic** |

---

## Deep Dive: jira-task-formatter vs Other OpenCode Skills

| Skill | Focus | Hierarchy Support | Templates | Maintenance |
|-------|-------|-------------------|-----------|-------------|
| **jira-task-formatter** | Jira automation | ✅ Full (Epic→BT→Story→Subtask) | 10 types | Active |
| Generic Jira skill | Basic issues | ❌ | 1-2 | Low |
| GitHub Issues skill | GitHub only | N/A | N/A | Medium |
| Linear skill | Linear only | N/A | N/A | Medium |

---

## When to Choose jira-task-formatter

✅ **Choose jira-task-formatter if you:**
- Work in OpenCode daily
- Create complex issue hierarchies (Epics, Stories, Subtasks)
- Need validation before creating tickets
- Want single command for all Jira operations
- Need multi-language team support
- Want bulk subtask creation

❌ **Consider alternatives if you:**
- Only create 1-2 simple issues per week
- Don't use OpenCode
- Need Jira Cloud + Server (on-premise) support
- Require custom workflow transitions

---

## Migration from Manual/MCP

### From Manual Jira UI

```bash
# 1. Install
npx @aloha_kaptoxa/jira-task-formatter install

# 2. Configure MCP (auto-detected)
# 3. Start using
/jira-task story "User login" --epic=AUTH-1
```

### From Generic MCP Atlassian

```bash
# 1. Install (replaces manual MCP config)
npx @aloha_kaptoxa/jira-task-formatter install

# 2. Your existing MCP config preserved
# 3. Use unified /jira-task instead of raw MCP calls
```

---

## Performance Benchmarks

| Operation | Time (avg) | API Calls |
|-----------|------------|-----------|
| Single Story create | 1.2s | 1 |
| Epic + 5 Stories | 3.8s | 6 |
| Epic + 5 Stories + 20 Subtasks | 8.5s | 26 |
| Bulk 50 Subtasks | 12.3s | 50 |
| Dry-run validation | 0.3s | 0 (local) |

*Measured on Jira Cloud, 100ms latency, 2024-12*

---

## Related Documentation

- [Issue Types Reference](/docs/issue-types.md) — All 10 templates with fields
- [Hierarchy Patterns](/docs/hierarchy.md) — Epic, BT, Story, Subtask patterns
- [MCP Setup Guide](/docs/mcp-setup.md) — Atlassian MCP configuration
- [Automation Guide](/blog/automate-jira-tickets.md) — CI/CD integration patterns