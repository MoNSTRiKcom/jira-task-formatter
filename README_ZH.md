# Jira Task Formatter Skill (中文)

### 概览

用于 **Jira 任务自动化** 的 OpenCode 技能 (skill)，支持正确格式化、验证和 MCP Atlassian 集成。支持 10 种问题类型、**分层草稿**（Epic → BT → Story → Subtasks）和 **批量子任务创建**。直接在聊天中工作，**无需单独控制台和 CLI 脚本**。支持 **6 个 AI Agent**: OpenCode, Claude Code, Cursor, Hermes, Codex, **Antigravity**。

### 为什么选择 jira-task-formatter

| 痛点 | 解决方案 |
|---|---|
| 手动复制 Jira 工单耗费开发时间 | **Jira task automation** 直接在 AI 助手聊天中 |
| 团队缺乏统一模板 | **10 种问题类型** 带验证：Epic, Story, Bug, Task, Subtask, Analysis, Design, Dev, Testing, Defect |
| Epic → Story → Subtask 层级创建繁琐 | **分层草稿** 一条命令搞定：`/jira-task draft full` |
| 官方 Atlassian CLI 对日常工作过于复杂 | **轻量替代方案** — OpenCode, Claude Code, Cursor 原生技能 |
| 自建 Python 脚本和 GitHub Actions 需维护 | **零代码库** — 聊天对话配置，通过 MCP Atlassian 工作 |

> **对比：** 不同于 `go-jira`、`atlassian-cli`、自建脚本或 Zapier/Make — jira-task-formatter 运行在 **你的 AI 助手内部**，使用 **MCP Atlassian** 安全连接 Jira，无需额外 CI/CD 基础设施。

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

### 通用安装

安装程序自动检测已安装的代理并提供选择。

#### 通过 npx（推荐）

```bash
# 交互模式 — 自动检测代理 + 选择
npx @aloha_kaptoxa/jira-task-formatter install

# 指定特定代理
npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode

# 安装到所有检测到的代理
npx @aloha_kaptoxa/jira-task-formatter install --agent=all

# 自定义目录
npx @aloha_kaptoxa/jira-task-formatter install --agent=cursor --dir=~/.cursor/rules
```

#### 支持的代理

| 代理 | 安装位置 | 格式 |
|------|----------|------|
| **OpenCode** | `~/.config/opencode/skills/jira-task-formatter/` | 原生技能 |
| **Claude Code** | `~/.claude/agents/jira-task.md` + `~/.claude/commands/jira-task.md` | Agent + Command |
| **Cursor** | `~/.cursor/rules/jira-task.mdc` + 支持文件 | `.mdc` 规则 |
| **Hermes** | `~/.hermes/skills/jira-task-formatter/` | 原生技能 |
| **Codex** | `~/.codex/skills/jira-task-formatter/` + `codex-manifest.json` | 原生技能 + 清单 |
| **Antigravity** | `~/.gemini/config/skills/jira-task-formatter/` | 原生技能 |

#### 卸载

```bash
# 指定代理卸载
npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=cursor

# 默认 — 所有代理 (包括 Antigravity)
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### 列出检测到的代理

```bash
npx @aloha_kaptoxa/jira-task-formatter list
```

#### 手动复制（仅 OpenCode）

```bash
# 全局安装（推荐）
cp -r jira-task-formatter ~/.config/opencode/skills/

# 项目本地安装
cp -r jira-task-formatter .opencode/skill/
```

安装后重启您的 AI 代理。

### 配置（交互式，在聊天中）

首次运行 `/jira-task` 时，代理会检查项目根目录下的 `.jira-config.json`：

- **文件不存在** — 启动完整的分步配置，通过聊天对话进行。
- **文件存在且填有 `projectKey`** — 跳过配置。
- **完全重新配置** — `/jira-task config`。

### 配置步骤：

1. **界面语言** — 选择：中文 / English / Русский / Español / 自动（按聊天语言检测）
2. **Jira 项目** — 输入项目键（PROJ, DEV, ACV2...），通过 MCP 验证
3. **Board ID**（可选） — 用于冲刺访问，从看板 URL 中获取
4. **问题类型** — **通过 `jira_get_project_issue_types` 自动从 Jira 加载**：
   - 代理自动调用 MCP 获取项目的**所有**问题类型
   - 按 `subtask` 字段分类：`false` → 父级类型，`true` → 子任务类型
   - 显示完整列表供确认（回车 = 确认，"нет" = 手动输入）
   - 配置中保存 **Jira 中的原始名称**（任何语言）
5. **默认组件**（可选） — 自由文本输入，自动添加到创建的问题中
6. **缓存** — 后台自动加载（组件、史诗、冲刺）

### `.jira-config.json` 结构（包含中文/俄文名称的项目示例）：

```json
{
  "projectKey": "AKDT",
  "boardId": "1492",
  "language": "ru",
  "defaultComponent": "ALOHA.KAPTOXA",
  "issueTypes": {
    "parent": ["Epic", "История", "Задача", "Ошибка", "Бизнес-требование", "Разработка", "DevOps", "Задача ИБ", "Архитектура"],
    "subtask": ["Подзадача", "Дефект", "Задача на тестирование", "Задача на дизайн", "Задача на анализ", "Задача на разработку"]
  },
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...],
  "configVersion": 2
}
```

**关键特性：** 问题类型通过 `jira_get_project_issue_types` **自动** 从您的 Jira 项目加载 — 无硬编码。所有自定义问题类型自动检测。配置中保存 **Jira 中的原始名称**（任何语言）。

### 使用

**Slash-命令 `/jira-task`** — Jira 工作的统一入口：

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
| `/jira-task draft epic` | 创建草稿 Epic |
| `/jira-task draft story` | 在现有 Epic 下创建 Story |
| `/jira-task draft full` | 完整草稿：Epic → BT → Story → 子任务 (分析 + 开发)  — **批量子任务创建** |
| `/jira-task draft bt-story` | BT + Story 在现有 Epic 下 + 子任务 |
| `/jira-task subtask` | 创建子任务（选择类型）(**bulk subtasks**) |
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

`drafts/` 中的 2 个草稿模板：

- `full-draft.json` — 完整草稿（Epic → BT → Story → 子任务）
- `bt-story-draft.json` — BT + Story 在现有 Epic 下 + 子任务

### 翻译

- [English](README.md)
- [Русский](README_RU.md)
- [Español](README_ES.md)

### 许可证

MIT