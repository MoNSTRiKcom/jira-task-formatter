# Jira Task Formatter Skill (中文)

### 概览

用于创建 Jira 问题的 OpenCode 技能，支持正确格式化、验证和 MCP Atlassian 集成。支持 10 种问题类型、分层草稿（Epic → BT → Story → Subtasks）和批量创建。

### 功能特性

- **10 种问题类型**：Epic、Story、Task (BT)、Bug、DevTask、AnalysisTask、SubTask、TestingTask、DesignTask、Defect
- **交互模式**：提示必填字段，提供格式提示和来自 MCP 的自动补全
- **验证**：Summary 格式、必填字段、组件/冲刺是否存在
- **草稿引擎**：批量创建分层结构（完整、部分）
- **继承**：子任务从父级继承组件、Epic 链接、冲刺
- **输出**：JSON 用于 API + Markdown 用于审查
- **MCP Atlassian**：所有操作通过 `mcp-atlassian` 工具

### 前置要求

1. 配置了 MCP Atlassian 的 OpenCode
2. Jira 项目访问权限
3. Node.js 18+（用于验证脚本）

### 安装

#### 方式 1：NPX 从 GitHub（推荐，始终获取最新版本）

```bash
# 全局安装到 ~/.config/opencode/skills/
npx github:MoNSTRiKcom/jira-task-formatter install

# 项目本地安装到 .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# 卸载
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### 方式 2：NPX 从 npm（发布后）

```bash
# 全局安装到 ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# 项目本地安装到 .opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install .opencode/skill

# 卸载
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### 方式 3：手动复制

```bash
# 全局安装（推荐）
cp -r jira-task-formatter ~/.config/opencode/skills/

# 项目本地安装
cp -r jira-task-formatter .opencode/skill/
```

### 配置

首次运行时，技能会提示：

- `project_key` - 您的 Jira 项目键（如 `PROJ`、`DEV`、`ACV2`）
- `board_id` - 可选，用于冲刺选择（在 Board Settings URL 中找到：`boardId=123`）

配置保存到项目根目录的 `.jira-config.json`。

### 使用

#### 斜杠命令

| 命令 | 说明 |
|------|------|
| `/jira-task` | 主菜单 - 创建单个问题 |
| `/jira-task config` | 配置/重新配置 |
| `/jira-task epic` | 快速创建 Epic |
| `/jira-task story` | 快速创建 Story |
| `/jira-task task` | 快速创建 Task (BT) |
| `/jira-task bug` | 快速创建 Bug |
| `/jira-task devtask` | 快速创建 DevTask |
| `/jira-task analtask` | 快速创建 AnalysisTask |
| `/jira-task subtask` | 快速创建 SubTask |
| `/jira-task testtask` | 快速创建 TestingTask |
| `/jira-task designtask` | 快速创建 DesignTask |
| `/jira-task defect` | 快速创建 Defect |
| `/jira-task draft full` | 创建完整 Epic→BT→Story→Subtasks 层级 |
| `/jira-task draft bt-story` | 从 Epic 创建 BT+Story |
| `/jira-task draft story-subtasks` | 从 Story 创建 Subtasks |

#### 交互模式

运行 `/jira-task` 无参数进入主菜单。将提示：

1. 问题类型（从 10 种类型中选择）
2. 必填字段（Summary、Description 等）
3. 可选字段（Components、Sprint、Labels 等）
4. 查看生成的 JSON + Markdown
5. 确认通过 MCP Atlassian 创建

#### 输出

每个命令产生：

- **JSON** - 可用于 `jira_create_issue` 或 `jira_batch_create_issues`
- **Markdown** - 人类可读的审查格式

### 草稿引擎

三种分层草稿模式：

| 模式 | 说明 | 占位符 |
|------|------|--------|
| `full` | Epic → BT → Story → Subtasks | `{{EPIC_KEY}}`, `{{STORY_KEY}}` |
| `bt-story` | 从 Epic 创建 BT + Story | `{{EPIC_KEY}}` |
| `story-subtasks` | 从 Story 创建 Subtasks | `{{STORY_KEY}}` |

占位符在批量创建期间解析。

### 继承

子任务自动从父级继承：

- Components
- Epic Link
- Sprint
- Labels（合并）

### 模板

`templates/` 中的 10 个问题模板：

- `epic.md`, `story.md`, `task.md`, `bug.md`
- `devtask.md`, `analysistask.md`, `subtask.md`
- `testingtask.md`, `designtask.md`, `defect.md`

`drafts/` 中的草稿模板：

- `full-hierarchy.md`
- `bt-story-from-epic.md`
- `subtasks-from-story.md`

### 翻译

- [English](README.md)
- [Русский](README_RU.md)
- [Español](README_ES.md)

### 许可证

MIT