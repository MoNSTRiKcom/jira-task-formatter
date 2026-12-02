# Jira Task Formatter Skill

[English](#english) | [Русский](#русский) | [中文](#中文) | [Español](#español)

---

## English

### Overview

A OpenCode skill for creating Jira issues with proper formatting, validation, and MCP Atlassian integration. Supports 10 issue types, hierarchical drafts (Epic → BT → Story → Subtasks), and batch creation.

### Features

- **10 Issue Types**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Interactive Mode**: Prompts for required fields with format hints and autocomplete from MCP
- **Validation**: Summary format, required fields, component/sprint existence
- **Draft Engine**: Batch create hierarchical structures (full, partial)
- **Inheritance**: Subtasks inherit component, epic link, sprint from parent
- **Output**: JSON for API + Markdown for review
- **MCP Atlassian**: All operations via `mcp-atlassian` tools

### Prerequisites

1. OpenCode with MCP Atlassian configured
2. Jira project access
3. Node.js 18+ (for validation scripts)

### Installation

#### Option 1: NPX from GitHub (recommended, always latest)

```bash
# Global installation to ~/.config/opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Uninstall
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Option 2: NPX from npm (after publishing)

```bash
# Global installation to ~/.config/opencode/skill/
npx @monstrikcom/jira-task-formatter install

# Project-local installation to .opencode/skill/
npx @monstrikcom/jira-task-formatter install .opencode/skill

# Uninstall
npx @monstrikcom/jira-task-formatter uninstall
```

#### Option 3: Manual copy

```bash
# Global installation (recommended)
cp -r jira-task-formatter ~/.config/opencode/skill/

# Project-local installation
cp -r jira-task-formatter .opencode/skill/
```

### Configuration

On first run, the skill will prompt for:

- `project_key` — Your Jira project key (e.g., `PROJ`, `DEV`, `ACV2`)
- `board_id` — Optional, for sprint selection (find in Board Settings URL: `boardId=123`)

Configuration is saved to `.jira-config.json` in your project root.

### Usage

#### Slash Commands

| Command | Description |
|---------|-------------|
| `/jira-task` | Main menu — create single issue |
| `/jira-task config` | Configure/Reconfigure |
| `/jira-task epic` | Quick create Epic |
| `/jira-task story` | Quick create Story |
| `/jira-task task` | Quick create Task (BT) |
| `/jira-task bug` | Quick create Bug |
| `/jira-task subtask` | Create subtask (prompts for parent & type) |
| `/jira-task draft full` | **Full draft**: Epic + BT + Story + AnalysisTask + DevTask |
| `/jira-task draft bt-story` | **Partial**: Epic exists → BT (if missing) + Story + Subtasks |
| `/jira-task draft story-subtasks` | **Partial**: Story exists → AnalysisTask + DevTask |
| `/jira-task validate` | Validate existing JSON |
| `/jira-task preview` | Preview JSON/Markdown without creating |
| `/jira-task refresh-cache` | Refresh components/epics/sprints from MCP |

#### Interactive Flow (Single Issue)

```bash
/jira-task story
# 1. Select Epic (from MCP search)
# 2. Enter Summary: "Login via email"
# 3. Enter Description (Wiki URL + brief)
# 4. Select Component (from cache/MCP)
# 5. Select Sprint (from cache/MCP)
# 6. Preview Markdown + JSON
# 7. Confirm → Created via MCP
```

#### Draft Flow (Full Hierarchy)

```bash
/jira-task draft full
# 1. Epic name: "User Authentication"
# 2. BT name: "D: core - Infrastructure" (or custom)
# 3. Story name: "Login via email"
# 4. AnalysisTask: "Analysis: investigate OAuth providers" (or default)
# 5. DevTask: "D: implement login via email" (or default)
# 6. Component: backend
# 7. Sprint: Sprint 23
# 8. Preview full hierarchy Markdown
# 9. Confirm → Batch created via MCP
```

### Summary Formats (Required)

| Type | Format | Example |
|------|--------|---------|
| **Epic** | 2-3 words, goal | `User Authentication` |
| **Story** | 1-5 words, decomposed task | `Login via email` |
| **Task (BT)** | `D: {app} - {what}` or `D: {what}` | `D: core - setup deploy` |
| **Bug** | `F: {what}` (front) / `B: {app} - {what}` (back) | `F: button not clickable` |
| **DevTask** | `D: {what}` | `D: add email validation` |
| **AnalysisTask** | `Analysis` or `Analysis: {what}` | `Analysis: DB performance` |
| **SubTask** | 1-6 words, answers "What to do?" | `Write unit tests` |
| **TestingTask** | Free, answers "What to do?" | `Test auth regression` |
| **DesignTask** | Free, answers "What to do?" | `Design login screen` |
| **Defect** | Free, answers "What to do?" | `Fix mobile padding` |

### Description Template

```
Wiki: {wikiUrl}

Brief: {brief}
```

### Field Inheritance (Subtasks)

| Field | Source |
|-------|--------|
| Component | Copied from parent |
| Epic Link | Resolved via parent chain |
| Sprint | Copied from parent |
| Labels | Optional: `draft` added |

### Configuration File (`.jira-config.json`)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "summaryFormats": { ... },
  "descriptionTemplate": "Wiki: {wikiUrl}\n\nBrief: {brief}",
  "issueTypeMapping": {
    "epic": "Epic",
    "story": "Story",
    "task": "Task",
    "bug": "Bug",
    "devtask": "Subtask",
    "analysistask": "Subtask",
    "subtask": "Subtask",
    "testingtask": "Subtask",
    "designtask": "Subtask",
    "defect": "Subtask"
  }
}
```

### MCP Atlassian Tools Used

| Operation | Tool |
|-----------|------|
| Create issue | `jira_create_issue` |
| Batch create | `jira_batch_create_issues` |
| Search epics/issues | `jira_search` |
| Get components | `jira_get_project_components` |
| Get sprints | `jira_get_sprints_from_board` |
| Get create fields | `jira_get_create_fields` |

### Development

#### Scripts

- `scripts/validate.ts` — Field validation
- `scripts/format-summary.ts` — Summary formatting per type
- `scripts/config-manager.ts` — Config read/write/cache
- `scripts/mcp-client.ts` — MCP Atlassian wrapper
- `scripts/draft-engine.ts` — Batch draft creation logic
- `scripts/inheritance.ts` — Parent→child field inheritance
- `scripts/cli.ts` — Main CLI entry point

#### Templates

- `templates/*.json` — 10 single-issue templates
- `drafts/*.json` — 3 draft hierarchy templates

### Error Handling

- MCP unavailable → Fallback: JSON output for manual import
- Invalid custom field IDs → Auto-resolve via `jira_get_create_fields`
- No create permissions → Clear error with required permissions
- Batch partial failure → `validate_only: true` pre-check, rollback on error

### License

MIT

---

## Русский

### Обзор

OpenCode скилл для создания задач в Jira с правильным форматированием, валидацией и интеграцией MCP Atlassian. Поддерживает 10 типов задач, иерархические черновики (Epic → BT → Story → Subtasks) и пакетное создание.

### Возможности

- **10 типов задач**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Интерактивный режим**: Опрос обязательных полей с подсказками форматов и автодополнением из MCP
- **Валидация**: Формат Summary, обязательные поля, существование компонентов/спринтов
- **Движок черновиков**: Пакетное создание иерархических структур (полный, частичный)
- **Наследование**: Подзадачи наследуют component, epic link, sprint от родителя
- **Выходные форматы**: JSON для API + Markdown для ревью
- **MCP Atlassian**: Все операции через инструменты `mcp-atlassian`

### Требования

1. OpenCode с настроенным MCP Atlassian
2. Доступ к проекту Jira
3. Node.js 18+ (для скриптов валидации)

### Установка

#### Вариант 1: NPX из GitHub (рекомендуется, всегда актуальная версия)

```bash
# Глобальная установка в ~/.config/opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install

# Локальная установка в проекте в .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Удаление
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Вариант 2: NPX из npm (после публикации)

```bash
# Глобальная установка в ~/.config/opencode/skill/
npx @monstrikcom/jira-task-formatter install

# Локальная установка в проекте в .opencode/skill/
npx @monstrikcom/jira-task-formatter install .opencode/skill

# Удаление
npx @monstrikcom/jira-task-formatter uninstall
```

#### Вариант 3: Ручное копирование

```bash
# Глобальная установка (рекомендуется)
cp -r jira-task-formatter ~/.config/opencode/skill/

# Локальная установка в проекте
cp -r jira-task-formatter .opencode/skill/
```

### Конфигурация

При первом запуске скилл спросит:

- `project_key` — Ключ вашего Jira проекта (например, `PROJ`, `DEV`, `ACV2`)
- `board_id` — Опционально, для выбора спринтов (найдите в URL Board Settings: `boardId=123`)

Конфигурация сохраняется в `.jira-config.json` в корне проекта.

### Использование

#### Slash-команды

| Команда | Описание |
|---------|----------|
| `/jira-task` | Главное меню — создание одиночной задачи |
| `/jira-task config` | Настройка/переконфигурация |
| `/jira-task epic` | Быстрое создание Epic |
| `/jira-task story` | Быстрое создание Story |
| `/jira-task task` | Быстрое создание Task (BT) |
| `/jira-task bug` | Быстрое создание Bug |
| `/jira-task subtask` | Создание подзадачи (спросит родителя и тип) |
| `/jira-task draft full` | **Полный черновик**: Epic + BT + Story + AnalysisTask + DevTask |
| `/jira-task draft bt-story` | **Частичный**: Epic есть → BT (если нет) + Story + Subtasks |
| `/jira-task draft story-subtasks` | **Частичный**: Story есть → AnalysisTask + DevTask |
| `/jira-task validate` | Валидация готового JSON |
| `/jira-task preview` | Превью JSON/Markdown без создания |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов из MCP |

#### Интерактивный поток (одиночная задача)

```bash
/jira-task story
# 1. Выбор Epic (из MCP поиска)
# 2. Ввод Summary: "Логин через email"
# 3. Ввод Description (Wiki URL + кратко)
# 4. Выбор Component (из кэша/MCP)
# 5. Выбор Sprint (из кэша/MCP)
# 6. Превью Markdown + JSON
# 7. Подтверждение → Создано через MCP
```

#### Поток черновиков (полная иерархия)

```bash
/jira-task draft full
# 1. Название Epic: "Авторизация пользователей"
# 2. Название BT: "D: core - Инфраструктура" (или своё)
# 3. Название Story: "Логин через email"
# 4. AnalysisTask: "Аналитика: разобраться с OAuth" (или дефолт)
# 5. DevTask: "D: реализовать логин через email" (или дефолт)
# 6. Component: backend
# 7. Sprint: Sprint 23
# 8. Превью полной иерархии в Markdown
# 9. Подтверждение → Batch создано через MCP
```

### Форматы Summary (Обязательные)

| Тип | Формат | Пример |
|-----|--------|--------|
| **Epic** | 2-3 слова, цель | `Авторизация пользователей` |
| **Story** | 1-5 слов, декомпозированная задача | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` или `D: {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` (фронт) / `B: {app} - {what}` (бэк) | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика` или `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1-6 слов, отвечает на "Что сделать?" | `Написать юнит-тесты` |
| **TestingTask** | Свободный, отвечает на "Что сделать?" | `Проверить регресс авторизации` |
| **DesignTask** | Свободный, отвечает на "Что сделать?" | `Сделать макет экрана логина` |
| **Defect** | Свободный, отвечает на "Что сделать?" | `Исправить отступы на мобильном` |

### Шаблон Description

```
Wiki: {wikiUrl}

Кратко: {brief}
```

### Наследование полей (Подзадачи)

| Поле | Источник |
|------|----------|
| Component | Копируется от родителя |
| Epic Link | Разрешается через цепочку родителей |
| Sprint | Копируется от родителя |
| Labels | Опционально: добавляется `draft` |

### Файл конфигурации (`.jira-config.json`)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "summaryFormats": { ... },
  "descriptionTemplate": "Wiki: {wikiUrl}\n\nКратко: {brief}",
  "issueTypeMapping": {
    "epic": "Epic",
    "story": "Story",
    "task": "Task",
    "bug": "Bug",
    "devtask": "Subtask",
    "analysistask": "Subtask",
    "subtask": "Subtask",
    "testingtask": "Subtask",
    "designtask": "Subtask",
    "defect": "Subtask"
  }
}
```

### Используемые MCP Atlassian инструменты

| Операция | Инструмент |
|----------|------------|
| Создание задачи | `jira_create_issue` |
| Пакетное создание | `jira_batch_create_issues` |
| Поиск эпиков/задач | `jira_search` |
| Получение компонентов | `jira_get_project_components` |
| Получение спринтов | `jira_get_sprints_from_board` |
| Метаданные полей | `jira_get_create_fields` |

### Разработка

#### Скрипты

- `scripts/validate.ts` — Валидация полей
- `scripts/format-summary.ts` — Форматирование Summary по типам
- `scripts/config-manager.ts` — Чтение/запись/кэш конфига
- `scripts/mcp-client.ts` — Обертка для MCP Atlassian
- `scripts/draft-engine.ts` — Логика batch создания черновиков
- `scripts/inheritance.ts` — Наследование полей родитель → подзадача
- `scripts/cli.ts` — Главная точка входа CLI

#### Шаблоны

- `templates/*.json` — 10 шаблонов одиночных задач
- `drafts/*.json` — 3 шаблона иерархических черновиков

### Обработка ошибок

- MCP недоступен → Fallback: JSON для ручного импорта
- Неверные ID кастомных полей → Автоопределение через `jira_get_create_fields`
- Нет прав на создание → Четкая ошибка с требуемыми правами
- Частичная ошибка batch → Предварительная проверка `validate_only: true`, откат при ошибке

### Лицензия

MIT

---

## 中文

### 概述

用于在 Jira 中创建任务的 OpenCode 技能，具有正确的格式化、验证和 MCP Atlassian 集成。支持 10 种问题类型、分层草稿（Epic → BT → Story → Subtasks）和批量创建。

### 功能

- **10 种问题类型**：Epic、Story、Task (BT)、Bug、DevTask、AnalysisTask、SubTask、TestingTask、DesignTask、Defect
- **交互模式**：提示必填字段，提供格式提示和来自 MCP 的自动完成
- **验证**：Summary 格式、必填字段、组件/冲刺存在性
- **草稿引擎**：批量创建分层结构（完整、部分）
- **继承**：子任务从父级继承 component、epic link、sprint
- **输出格式**：用于 API 的 JSON + 用于审查的 Markdown
- **MCP Atlassian**：所有操作通过 `mcp-atlassian` 工具

### 先决条件

1. 配置了 MCP Atlassian 的 OpenCode
2. Jira 项目访问权限
3. Node.js 18+（用于验证脚本）

### 安装

#### 方式 1：NPX 从 GitHub（推荐，始终获取最新版本）

```bash
# 全局安装到 ~/.config/opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install

# 项目本地安装到 .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# 卸载
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### 方式 2：NPX 从 npm（发布后）

```bash
# 全局安装到 ~/.config/opencode/skill/
npx @monstrikcom/jira-task-formatter install

# 项目本地安装到 .opencode/skill/
npx @monstrikcom/jira-task-formatter install .opencode/skill

# 卸载
npx @monstrikcom/jira-task-formatter uninstall
```

#### 方式 3：手动复制

```bash
# 全局安装（推荐）
cp -r jira-task-formatter ~/.config/opencode/skill/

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
| `/jira-task subtask` | 创建子任务（提示父级和类型） |
| `/jira-task draft full` | **完整草稿**：Epic + BT + Story + AnalysisTask + DevTask |
| `/jira-task draft bt-story` | **部分**：Epic 存在 → BT（如缺失）+ Story + Subtasks |
| `/jira-task draft story-subtasks` | **部分**：Story 存在 → AnalysisTask + DevTask |
| `/jira-task validate` | 验证现有 JSON |
| `/jira-task preview` | 预览 JSON/Markdown 而不创建 |
| `/jira-task refresh-cache` | 从 MCP 刷新组件/epic/冲刺 |

#### 交互流程（单个问题）

```bash
/jira-task story
# 1. 选择 Epic（来自 MCP 搜索）
# 2. 输入 Summary："通过邮箱登录"
# 3. 输入描述（Wiki URL + 简述）
# 4. 选择 Component（来自缓存/MCP）
# 5. 选择 Sprint（来自缓存/MCP）
# 6. 预览 Markdown + JSON
# 7. 确认 → 通过 MCP 创建
```

#### 草稿流程（完整层级）

```bash
/jira-task draft full
# 1. Epic 名称："用户认证"
# 2. BT 名称："D: core - 基础设施"（或自定义）
# 3. Story 名称："通过邮箱登录"
# 4. AnalysisTask："分析：调查 OAuth 提供商"（或默认）
# 5. DevTask："D: 实现通过邮箱登录"（或默认）
# 6. Component：backend
# 7. Sprint：Sprint 23
# 8. 预览完整层级 Markdown
# 9. 确认 → 通过 MCP 批量创建
```

### Summary 格式（必需）

| 类型 | 格式 | 示例 |
|------|------|------|
| **Epic** | 2-3 个词，目标 | `用户认证` |
| **Story** | 1-5 个词，分解任务 | `通过邮箱登录` |
| **Task (BT)** | `D: {app} - {what}` 或 `D: {what}` | `D: core - 设置部署` |
| **Bug** | `F: {what}` (前端) / `B: {app} - {what}` (后端) | `F: 按钮不可点击` |
| **DevTask** | `D: {what}` | `D: 添加邮箱验证` |
| **AnalysisTask** | `分析` 或 `分析: {what}` | `分析: 数据库性能` |
| **SubTask** | 1-6 个词，回答"做什么？" | `编写单元测试` |
| **TestingTask** | 自由，回答"做什么？" | `测试认证回归` |
| **DesignTask** | 自由，回答"做什么？" | `设计登录屏幕` |
| **Defect** | 自由，回答"做什么？" | `修复移动端内边距` |

### 描述模板

```
Wiki: {wikiUrl}

简述: {brief}
```

### 字段继承（子任务）

| 字段 | 来源 |
|------|------|
| Component | 从父级复制 |
| Epic Link | 通过父级链解析 |
| Sprint | 从父级复制 |
| Labels | 可选：添加 `draft` |

### 配置文件 (`.jira-config.json`)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "summaryFormats": { ... },
  "descriptionTemplate": "Wiki: {wikiUrl}\n\n简述: {brief}",
  "issueTypeMapping": {
    "epic": "Epic",
    "story": "Story",
    "task": "Task",
    "bug": "Bug",
    "devtask": "Subtask",
    "analysistask": "Subtask",
    "subtask": "Subtask",
    "testingtask": "Subtask",
    "designtask": "Subtask",
    "defect": "Subtask"
  }
}
```

### 使用的 MCP Atlassian 工具

| 操作 | 工具 |
|------|------|
| 创建问题 | `jira_create_issue` |
| 批量创建 | `jira_batch_create_issues` |
| 搜索 epic/问题 | `jira_search` |
| 获取组件 | `jira_get_project_components` |
| 获取冲刺 | `jira_get_sprints_from_board` |
| 获取创建字段 | `jira_get_create_fields` |

### 许可证

MIT

---

## Español

### Descripción General

Una skill de OpenCode para crear issues en Jira con formato correcto, validación e integración MCP Atlassian. Soporta 10 tipos de issues, drafts jerárquicos (Epic → BT → Story → Subtasks) y creación en lote.

### Características

- **10 Tipos de Issues**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Modo Interactivo**: Solicita campos requeridos con pistas de formato y autocompletado desde MCP
- **Validación**: Formato Summary, campos requeridos, existencia de componente/sprint
- **Motor de Drafts**: Creación en lote de estructuras jerárquicas (completo, parcial)
- **Herencia**: Subtasks heredan component, epic link, sprint del padre
- **Salida**: JSON para API + Markdown para revisión
- **MCP Atlassian**: Todas las operaciones via herramientas `mcp-atlassian`

### Requisitos Previos

1. OpenCode con MCP Atlassian configurado
2. Acceso a proyecto Jira
3. Node.js 18+ (para scripts de validación)

### Instalación

#### Opción 1: NPX desde GitHub (recomendada, siempre la última versión)

```bash
# Instalación global en ~/.config/opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install

# Instalación local en proyecto en .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Desinstalar
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Opción 2: NPX desde npm (después de publicar)

```bash
# Instalación global en ~/.config/opencode/skill/
npx @monstrikcom/jira-task-formatter install

# Instalación local en proyecto en .opencode/skill/
npx @monstrikcom/jira-task-formatter install .opencode/skill

# Desinstalar
npx @monstrikcom/jira-task-formatter uninstall
```

#### Opción 3: Copia manual

```bash
# Instalación global (recomendada)
cp -r jira-task-formatter ~/.config/opencode/skill/

# Instalación local en proyecto
cp -r jira-task-formatter .opencode/skill/
```

### Configuración

En la primera ejecución, la skill preguntará:

- `project_key` — Clave de tu proyecto Jira (ej. `PROJ`, `DEV`, `ACV2`)
- `board_id` — Opcional, para selección de sprint (encontrar en Board Settings URL: `boardId=123`)

La configuración se guarda en `.jira-config.json` en la raíz del proyecto.

### Uso

#### Comandos Slash

| Comando | Descripción |
|---------|-------------|
| `/jira-task` | Menú principal — crear issue individual |
| `/jira-task config` | Configurar/Reconfigurar |
| `/jira-task epic` | Crear Epic rápido |
| `/jira-task story` | Crear Story rápido |
| `/jira-task task` | Crear Task (BT) rápido |
| `/jira-task bug` | Crear Bug rápido |
| `/jira-task subtask` | Crear subtarea (pide padre y tipo) |
| `/jira-task draft full` | **Draft completo**: Epic + BT + Story + AnalysisTask + DevTask |
| `/jira-task draft bt-story` | **Parcial**: Epic existe → BT (si falta) + Story + Subtasks |
| `/jira-task draft story-subtasks` | **Parcial**: Story existe → AnalysisTask + DevTask |
| `/jira-task validate` | Validar JSON existente |
| `/jira-task preview` | Vista previa JSON/Markdown sin crear |
| `/jira-task refresh-cache` | Actualizar componentes/epics/sprints desde MCP |

#### Flujo Interactivo (Issue Individual)

```bash
/jira-task story
# 1. Seleccionar Epic (desde búsqueda MCP)
# 2. Ingresar Summary: "Login via email"
# 3. Ingresar Descripción (Wiki URL + breve)
# 4. Seleccionar Component (desde cache/MCP)
# 5. Seleccionar Sprint (desde cache/MCP)
# 6. Vista previa Markdown + JSON
# 7. Confirmar → Creado via MCP
```

#### Flujo de Draft (Jerarquía Completa)

```bash
/jira-task draft full
# 1. Nombre Epic: "Autenticación de usuarios"
# 2. Nombre BT: "D: core - Infraestructura" (o personalizado)
# 3. Nombre Story: "Login via email"
# 4. AnalysisTask: "Análisis: investigar proveedores OAuth" (o default)
# 5. DevTask: "D: implementar login via email" (o default)
# 6. Component: backend
# 7. Sprint: Sprint 23
# 8. Vista previa jerarquía completa Markdown
# 9. Confirmar → Creado en lote via MCP
```

### Formatos Summary (Requeridos)

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| **Epic** | 2-3 palabras, objetivo | `Autenticación de usuarios` |
| **Story** | 1-5 palabras, tarea descompuesta | `Login via email` |
| **Task (BT)** | `D: {app} - {what}` o `D: {what}` | `D: core - configurar deploy` |
| **Bug** | `F: {what}` (front) / `B: {app} - {what}` (back) | `F: botón no clickeable` |
| **DevTask** | `D: {what}` | `D: agregar validación email` |
| **AnalysisTask** | `Análisis` o `Análisis: {what}` | `Análisis: rendimiento BD` |
| **SubTask** | 1-6 palabras, responde "¿Qué hacer?" | `Escribir tests unitarios` |
| **TestingTask** | Libre, responde "¿Qué hacer?" | `Testear regresión auth` |
| **DesignTask** | Libre, responde "¿Qué hacer?" | `Diseñar pantalla login` |
| **Defect** | Libre, responde "¿Qué hacer?" | `Corregir padding móvil` |

### Plantilla de Descripción

```
Wiki: {wikiUrl}

Breve: {brief}
```

### Herencia de Campos (Subtasks)

| Campo | Origen |
|-------|--------|
| Component | Copiado del padre |
| Epic Link | Resuelto via cadena padre |
| Sprint | Copiado del padre |
| Labels | Opcional: se añade `draft` |

### Archivo de Configuración (`.jira-config.json`)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "summaryFormats": { ... },
  "descriptionTemplate": "Wiki: {wikiUrl}\n\nBreve: {brief}",
  "issueTypeMapping": {
    "epic": "Epic",
    "story": "Story",
    "task": "Task",
    "bug": "Bug",
    "devtask": "Subtask",
    "analysistask": "Subtask",
    "subtask": "Subtask",
    "testingtask": "Subtask",
    "designtask": "Subtask",
    "defect": "Subtask"
  }
}
```

### Herramientas MCP Atlassian Usadas

| Operación | Herramienta |
|-----------|-------------|
| Crear issue | `jira_create_issue` |
| Crear en lote | `jira_batch_create_issues` |
| Buscar epics/issues | `jira_search` |
| Obtener componentes | `jira_get_project_components` |
| Obtener sprints | `jira_get_sprints_from_board` |
| Obtener campos de creación | `jira_get_create_fields` |

### Licencia

MIT