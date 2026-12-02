# Jira Task Formatter Skill (中文)

### 概览

用于创建 Jira 问题的 OpenCode 技能，支持正确格式化、验证和 MCP Atlassian 集成。支持 10 种问题类型、分层草稿（Epic → BT → Story → Subtasks）和批量创建。直接在聊天中工作，无需单独控制台和 CLI 脚本。

### 功能特性

- **10 种问题类型**：Epic、Story、Task (BT)、Bug、DevTask、AnalysisTask、SubTask、TestingTask、DesignTask、Defect
- **交互模式**：提示必填字段，提供格式提示和来自 MCP 的自动补全
- **验证**：Summary 格式、必填字段、组件/冲刺/史诗是否存在
- **草稿引擎**：批量创建分层结构（完整、部分）
- **继承**：子任务从父级继承组件、Epic 链接、冲刺
- **输出**：JSON 用于 API + Markdown 用于审查
- **MCP Atlassian**：所有操作通过 `mcp-atlassian` 工具

### MCP Atlassian 检查

首次运行 `/jira-task` 时，技能会检查 `mcp-atlassian.jira_*` 工具是否可用。如果 MCP 未配置，会输出警告并仅在预览模式（JSON/Markdown）下工作，不在 Jira 中创建任务。

### 前置要求

1. 配置了 MCP Atlassian 的 OpenCode
2. Jira 项目访问权限

### 安装

#### 通过 npx（推荐）

```bash
# 全局安装到 ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# 指定目标目录
npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skills
```

#### 卸载

```bash
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### 手动复制

```bash
# 全局安装（推荐）
cp -r jira-task-formatter ~/.config/opencode/skills/

# 项目本地安装
cp -r jira-task-formatter .opencode/skill/
```

安装后重启 OpenCode。

### 配置

首次运行时，技能会提示：

- `project_key` - 您的 Jira 项目键（如 `PROJ`、`DEV`、`ACV2`）
- `board_id` - 可选，用于冲刺选择（在 Board Settings URL 中找到：`boardId=123`）

配置保存到项目根目录的 `.jira-config.json`。

### 使用

命令：`/jira-task`

#### 交互菜单（无参数）

运行 `/jira-task` 无参数进入主菜单。将提示：

1. 问题类型（从 10 种类型中选择）
2. 必填字段（Summary、Description 等）
3. 可选字段（Components、Sprint、Labels 等）
4. 查看生成的 JSON + Markdown
5. 确认通过 MCP Atlassian 创建

#### 快速命令

| 命令 | 说明 |
|------|------|
| `/jira-task` | 主交互菜单 |
| `/jira-task config` | 配置/重新配置项目 |
| `/jira-task epic` | 快速创建 Epic |
| `/jira-task story` | 快速创建 Story |
| `/jira-task task` | 快速创建 Task (BT) |
| `/jira-task bug` | 快速创建 Bug |
| `/jira-task subtask` | 创建子任务（选择类型） |
| `/jira-task draft full` | 完整分层草稿（Epic → BT → Story → AnalysisTask + DevTask） |
| `/jira-task draft bt-story` | 从现有 Epic 创建 BT + Story |
| `/jira-task draft story-subtasks` | 从现有 Story 创建子任务 |
| `/jira-task validate` | 验证 JSON 任务 |
| `/jira-task preview` | 预览，不在 Jira 中创建 |
| `/jira-task refresh-cache` | 刷新组件/史诗/冲刺缓存 |

### Summary 格式（必填）

| 类型 | 格式 | 示例 |
|------|------|------|
| **Epic** | 2–3 个词，目标 | `Авторизация пользователей` |
| **Story** | 1–5 个词，分解的任务 | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` 或 `D: {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` (前端) / `B: {app} - {what}` (后端) | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика` 或 `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1–6 个词，回答“做什么？” | `Написать юнит-тесты` |
| **TestingTask** | 自由格式，要测试什么 | `Проверить регресс авторизации` |
| **DesignTask** | 自由格式，要设计什么 | `Сделать макет экрана логина` |
| **Defect** | 自由格式，要修复什么 | `Исправить отступы на мобильном` |

### 输出

每个命令产生：

- **JSON** - 可用于 `mcp-atlassian.jira_create_issue` 或 `mcp-atlassian.jira_batch_create_issues`
- **Markdown** - 人类可读的审查格式

### 模板

`templates/` 中的 10 个问题模板：

- `epic.json`, `story.json`, `task.json`, `bug.json`
- `devtask.json`, `analysistask.json`, `subtask.json`
- `testingtask.json`, `designtask.json`, `defect.json`

`drafts/` 中的 3 个草稿模板：

- `full-draft.json`
- `partial-bt-story.json`
- `partial-story-subtasks.json`

### 翻译

- [English](README.md)
- [Русский](README_RU.md)
- [Español](README_ES.md)

### 许可证

MIT