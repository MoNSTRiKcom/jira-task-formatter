# Jira Task Formatter Skill (Русский)

### Обзор

OpenCode навык для создания Jira задач с правильным форматированием, валидацией и интеграцией MCP Atlassian. Поддерживает 10 типов задач, иерархические черновики (Epic → BT → Story → Subtasks) и пакетное создание.

### Возможности

- **10 типов задач**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Интерактивный режим**: Запрашивает обязательные поля с подсказками формата и автодополнением из MCP
- **Валидация**: Формат Summary, обязательные поля, существование компонента/спринта
- **Движок черновиков**: Пакетное создание иерархических структур (полное, частичное)
- **Наследование**: Подзадачи наследуют компонент, epic link, спринт от родителя
- **Вывод**: JSON для API + Markdown для ревью
- **MCP Atlassian**: Все операции через инструменты `mcp-atlassian`

### Требования

1. OpenCode с настроенным MCP Atlassian
2. Доступ к проекту Jira
3. Node.js 18+ (для скриптов валидации)

### Установка

#### Вариант 1: NPX из GitHub (рекомендуется, всегда актуальная версия)

```bash
# Глобальная установка в ~/.config/opencode/skills/
npx github:MoNSTRiKcom/jira-task-formatter install

# Локальная установка в проекте в .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Удаление
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Вариант 2: NPX из npm (после публикации)

```bash
# Глобальная установка в ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# Локальная установка в проекте в .opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install .opencode/skill

# Удаление
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Вариант 3: Ручное копирование

```bash
# Глобальная установка (рекомендуется)
cp -r jira-task-formatter ~/.config/opencode/skills/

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
| `/jira-task devtask` | Быстрое создание DevTask |
| `/jira-task analtask` | Быстрое создание AnalysisTask |
| `/jira-task subtask` | Быстрое создание SubTask |
| `/jira-task testtask` | Быстрое создание TestingTask |
| `/jira-task designtask` | Быстрое создание DesignTask |
| `/jira-task defect` | Быстрое создание Defect |
| `/jira-task draft full` | Создание полной иерархии Epic→BT→Story→Subtasks |
| `/jira-task draft bt-story` | Создание BT+Story из Epic |
| `/jira-task draft story-subtasks` | Создание Subtasks из Story |

#### Интерактивный режим

Запустите `/jira-task` без аргументов для главного меню. Вам предложат:

1. Тип задачи (выбор из 10 типов)
2. Обязательные поля (Summary, Description и т.д.)
3. Опциональные поля (Components, Sprint, Labels и т.д.)
4. Просмотр сгенерированного JSON + Markdown
5. Подтверждение для создания через MCP Atlassian

#### Вывод

Каждая команда выдает:

- **JSON** — Готовый для `jira_create_issue` или `jira_batch_create_issues`
- **Markdown** — Человекочитаемый формат для ревью

### Движок черновиков

Три режима иерархических черновиков:

| Режим | Описание | Плейсхолдеры |
|-------|----------|--------------|
| `full` | Epic → BT → Story → Subtasks | `{{EPIC_KEY}}`, `{{STORY_KEY}}` |
| `bt-story` | BT + Story из Epic | `{{EPIC_KEY}}` |
| `story-subtasks` | Subtasks из Story | `{{STORY_KEY}}` |

Плейсхолдеры разрешаются при пакетном создании.

### Наследование

Подзадачи автоматически наследуют от родителя:
- Components
- Epic Link
- Sprint
- Labels (объединяются)

### Шаблоны

10 шаблонов задач в `templates/`:
- `epic.md`, `story.md`, `task.md`, `bug.md`
- `devtask.md`, `analysistask.md`, `subtask.md`
- `testingtask.md`, `designtask.md`, `defect.md`

Шаблоны черновиков в `drafts/`:
- `full-hierarchy.md`
- `bt-story-from-epic.md`
- `subtasks-from-story.md`

### Переводы

- [English](README.md)
- [中文](README_ZH.md)
- [Español](README_ES.md)

### Лицензия

MIT