# Jira Task Formatter — MCP Atlassian 安装指南

在 macOS 和 Windows 上为技能 `jira-task-formatter` 配置 **MCP Atlassian** 的完整指南。

---

## 📋 什么是 MCP Atlassian？

**MCP (Model Context Protocol) Atlassian** 是一个通过标准 MCP 协议为 OpenCode 提供 Jira 工具的服务器。技能 `jira-task-formatter` **仅** 使用 `mcp-atlassian.jira_*` 工具进行所有 Jira 操作。

### 技能使用的工具：

| 工具 | 用途 |
|------|------|
| `jira_create_issue` | 创建单个任务 (Epic, Story, Task, Bug, Sub-task) |
| `jira_batch_create_issues` | 批量创建 (不用于 Sub-task) |
| `jira_search` | 搜索 Epic、任务、冲刺 |
| `jira_get_project_components` | 获取项目组件 |
| `jira_get_sprints_from_board` | 获取看板冲刺 |
| `jira_get_project_issue_types` | **从项目自动加载问题类型** (关键！) |
| `jira_get_create_fields` | 创建字段 (用于验证) |
| `jira_delete_issue` | 删除任务 |
| `jira_link_to_epic` | 关联 Epic (通过 customfield_10101) |
| `jira_create_issue_link` | 创建任务间链接 |
| `jira_update_issue` | 更新字段 (通过 customfield_10101 设置 Epic Link) |

---

## 🍎 macOS 安装

### 方式 1：通过 Homebrew (推荐)

```bash
# 1. 安装 Node.js (如果没有)
brew install node@20
# 或
brew install nvm && nvm install 20

# 2. 安装 OpenCode
brew install opencode

# 3. 全局安装 mcp-atlassian
npm install -g mcp-atlassian

# 4. 验证安装
mcp-atlassian --version
```

### 方式 2：通过 npx (无需全局安装)

```bash
# OpenCode 有配置时会自动通过 npx 启动 MCP
# 无需全局安装 mcp-atlassian
```

### 配置 OpenCode 的 MCP

创建/编辑 `~/.config/opencode/opencode.jsonc`：

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

### 生成 Jira Cloud API Token

1. 访问 [Atlassian Account Settings → Security → API tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. 点击 **Create API token**
3. 命名 (例如 "OpenCode MCP")
4. 复制令牌 — **仅显示一次**
5. 粘贴到上方配置的 `JIRA_API_TOKEN`

> ⚠️ **Jira Server/Data Center** 请用 `JIRA_PERSONAL_ACCESS_TOKEN` 代替 `JIRA_API_TOKEN`

---

## 🪟 Windows 安装

### 方式 1：通过 PowerShell (推荐)

```powershell
# 1. 安装 Node.js
winget install OpenJS.NodeJS.LTS
# 或从 https://nodejs.org/ 下载

# 2. 重启终端并验证
node --version
npm --version

# 3. 安装 OpenCode
winget install OpenCode.OpenCode
# 或通过 npm
npm install -g opencode

# 4. 安装 mcp-atlassian
npm install -g mcp-atlassian

# 5. 验证
mcp-atlassian --version
```

### 方式 2：通过 Chocolatey

```powershell
# 安装 Node.js
choco install nodejs-lts

# 安装 OpenCode (如果 choco 有)
choco install opencode

# 安装 mcp-atlassian
npm install -g mcp-atlassian
```

### Windows 下配置 OpenCode 的 MCP

创建/编辑 `%USERPROFILE%\.config\opencode\opencode.jsonc`：

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

> 💡 **Windows 配置路径：** `%USERPROFILE%\.config\opencode\opencode.jsonc`
> 编辑命令：`notepad %USERPROFILE%\.config\opencode\opencode.jsonc`

---

## ✅ 验证安装

### 1. 重启 OpenCode

修改 `opencode.jsonc` 后**必须完全重启 OpenCode** (关闭后重新打开)。

### 2. 验证 MCP 连接

在 OpenCode 聊天中输入：
```
/jira-task
```

应显示主菜单 (3 项)：
```
1. draft   - 创建草稿
2. task    - 创建任务
3. config  - 配置项目
```

### 3. MCP 未找到时的警告：

```
⚠️ MCP Atlassian 未检测到。

技能 jira-task-formatter 需要配置好的 MCP Atlassian
来操作 Jira (创建任务、搜索 Epic、加载类型)。

请在 OpenCode 中配置 mcp-atlassian 后重试。

文档: https://github.com/atlassian/mcp-atlassian
```

### 4. 故障排查

```bash
# 验证 mcp-atlassian 能否启动
npx -y mcp-atlassian --help

# 检查环境变量
echo $JIRA_URL
echo $JIRA_EMAIL
# 不要在控制台输出 JIRA_API_TOKEN!

# 检查 OpenCode 配置
cat ~/.config/opencode/opencode.jsonc
```

---

## 🔧 安装 jira-task-formatter 技能

### 通过 npx (推荐)

```bash
# 全局安装到 ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install

# 或指定目录
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install ~/.config/opencode/skills
```

### 手动安装

```bash
# 复制技能文件夹
cp -r jira-task-formatter ~/.config/opencode/skills/
```

### 安装后重启 OpenCode

---

## 🎯 首次项目配置 (通过技能)

安装技能和 MCP 后：

1. 运行 `/jira-task`
2. 选择 **3. config** → **配置项目**
3. 完成 6 步向导：
   - **Project Key** — Jira 项目键 (如 `DTRND`, `PROJ`, `DEV`)
   - **Board ID** — 看板 ID (可选，在 Board Settings URL 中找到)
   - **Language** — 界面语言 (ru/en/zh/es/auto)
   - **Default Component** — 默认组件 (可选，自由文本)
   - **自动加载问题类型** — 技能调用 `jira_get_project_issue_types` 获取所有类型
   - **确认** — 保存到 `.jira-config.json`

### `.jira-config.json` 示例：

```json
{
  "projectKey": "DTRND",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "DOM.INSIDER",
  "issueTypes": {
    "parent": ["Epic", "История", "Задача", "Ошибка", "Бизнес-требование", "Разработка", "DevOps", "Задача ИБ", "Архитектура"],
    "subtask": ["Подзадача", "Дефект", "Задача на тестирование", "Задача на дизайн", "Задача на анализ", "Зада任务 на разработку"]
  },
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...],
  "configVersion": 2
}
```

---

## 📚 文档与实现一致性验证

使用此清单验证 README/SKILL.md 与 `main` 分支代码一致：

### ✅ 验证清单

| # | 功能 | 验证文件 | 状态 |
|---|------|----------|------|
| 1 | 主菜单: 3 项 (draft, task, config) | `SKILL.md` 行 ~50 | ✅ |
| 2 | draft 子菜单: 4 项 (epic, story, full, bt-story) | `SKILL.md` 行 ~55 | ✅ |
| 3 | Draft full: Epic → BT → Story → 2 Subtasks | `SKILL.md` 行 ~60, `drafts/full-draft.json` | ✅ |
| 4 | Draft bt-story: BT + Story 依 Epic + 2 Subtasks | `SKILL.md` 行 ~65, `drafts/bt-story-draft.json` | ✅ |
| 5 | 通过 `additional_fields` JSON 创建子任务 | `SKILL.md` 行 292, 423-430 | ✅ |
| 6 | Epic Link 通过 `customfield_10101` + `jira_update_issue` | `SKILL.md` 行 468 | ✅ |
| 7 | Issue Link "父子关系" (10401) | `SKILL.md` 行 471, `drafts/*.json` | ✅ |
| 8 | 通过 `jira_get_project_issue_types` 自动加载类型 | `SKILL.md` 行 84-90, `config/schema.json` | ✅ |
| 9 | 配置 v2 带 `issueTypes.parent/subtask` | `config/schema.json`, `SKILL.md` | ✅ |
| 10 | 6 步配置向导 | `SKILL.md` 行 69-120 | ✅ |
| 11 | 删除需表格确认 | `SKILL.md` 行 540-555 | ✅ |
| 12 | 组件/Epic/冲刺缓存 + refresh-cache | `SKILL.md` 行 347, 491 | ✅ |
| 13 | Summary 格式验证 | `SKILL.md` 行 351-365 | ✅ |
| 14 | Preview 模式 (JSON + Markdown) | `SKILL.md` 行 401 | ✅ |
| 15 | 命令: epic, story, task, bug, subtask, draft, config, validate, preview, refresh-cache | `.opencode/command/jira-task.json` | ✅ |

### 验证命令

```bash
# 1. 检查包版本
npm view @aloha_kaptoxa/jira-task-formatter@2.0.1

# 2. 检查 SKILL.md 实现一致性
grep -n "draft full\|draft bt-story\|additional_fields\|customfield_10101\|父子关系" SKILL.md

# 3. 检查 drafts/
cat drafts/full-draft.json | jq '.hierarchy[].issueType'
cat drafts/bt-story-draft.json | jq '.hierarchy[].issueType'

# 4. 检查配置 schema
cat config/schema.json | jq '.properties.issueTypes'

# 5. 检查命令定义
cat .opencode/command/jira-task.json | jq '.arguments'
```

---

## 🚨 常见问题与解决

| 问题 | 解决方案 |
|------|----------|
| `MCP Atlassian 未检测到` | 检查 `opencode.jsonc`，重启 OpenCode |
| `JIRA_API_TOKEN` 无效 | 确认令牌对应正确账户，无多余空格 |
| `401 Unauthorized` | 检查 `JIRA_EMAIL` 和 `JIRA_API_TOKEN`，Server 请用 PAT |
| `403 Forbidden` | 令牌权限不足 — 检查 Jira 权限 (浏览项目、创建任务) |
| 问题类型加载失败 | 检查项目访问权，手动调用 `jira_get_project_issue_types` |
| 子任务创建失败 | 确认 `issue_type` = `issueTypes.subtask` 中的准确本地化名称 |
| Epic Link 不生效 | 用 `jira_update_issue` 配合 `customfield_10101`，而非 `epic_link` 参数 |

---

## 📦 有用链接

- **MCP Atlassian 仓库**: https://github.com/atlassian/mcp-atlassian
- **OpenCode 文档**: https://opencode.ai
- **Jira REST API**: https://developer.atlassian.com/cloud/jira/platform/rest/v3/
- **npm 包**: https://www.npmjs.com/package/@aloha_kaptoxa/jira-task-formatter
- **GitHub 仓库**: https://github.com/MoNSTRiKcom/jira-task-formatter

---

## 📝 版本历史

| 版本 | 日期 | 变更 |
|------|------|------|
| 2.0.1 | 2024-12-03 | Story/BT 强制 Epic Link, SETUP.md, Windows 安装 |
| 2.0.0 | 2024-12-03 | 重新设计: 3 项菜单, 4 种草稿, 自动加载类型, MCP 子任务, Epic Link 修复 |
| 1.x | — | 早期版本 |

---

> **注:** `SETUP_ZH.md` 面向首次安装技能的用户，涵盖从安装 MCP Atlassian 到首个可用项目配置的完整路径。