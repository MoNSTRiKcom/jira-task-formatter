# Jira Task Formatter Skill (Русский)

### Обзор

OpenCode-навык для создания задач в Jira с правильным форматированием, валидацией и интеграцией через **MCP Atlassian**. Поддерживает 10 типов задач, иерархические черновики (Epic → BT → Story → Subtasks) и пакетное создание. Работает прямо в чате — без отдельной консоли и CLI-скриптов.

### Возможности

- **10 типов задач**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Интерактивный режим**: запрашивает обязательные поля с подсказками формата и автодополнением из MCP
- **Валидация**: формат Summary, обязательные поля, существование компонента/спринта/эпика
- **Движок черновиков**: пакетное создание иерархических структур (полное, частичное)
- **Наследование**: подзадачи наследуют компонент, epic link, спринт от родителя
- **Вывод**: JSON для API + Markdown для ревью
- **MCP Atlassian**: все операции через инструменты `mcp-atlassian`

### Проверка MCP Atlassian

При первом запуске `/jira-task` навык проверяет, доступны ли инструменты `mcp-atlassian.jira_*`. Если MCP не настроен — выводит предупреждение и работает только в режиме превью (JSON/Markdown) без создания задач в Jira.

### Требования

1. OpenCode с настроенным MCP Atlassian
2. Доступ к проекту Jira

### Установка

#### Через npx (рекомендуется)

```bash
# Глобальная установка в ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# С указанием целевой директории
npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skills
```

#### Удаление

```bash
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Вручную

```bash
# Глобальная установка (рекомендуется)
cp -r jira-task-formatter ~/.config/opencode/skills/

# Локальная установка в проекте
cp -r jira-task-formatter .opencode/skill/
```

Перезапустите OpenCode после установки.

### Конфигурация (интерактивная, в чате)

При первом запуске `/jira-task` агент проверяет `.jira-config.json` в корне проекта:

- **Файл не существует** — запускается полная пошаговая настройка через диалог в чате.
- **Файл существует и заполнен `projectKey`** — настройка пропускается.
- **Полная перенастройка** — `/jira-task config`.

### Шаги настройки:

1. **Язык интерфейса** — выбор: Русский / English / 中文 / Español / Авто (по чату)
2. **Проект Jira** — ввод ключа проекта (PROJ, DEV, ACV2...), проверка через MCP
3. **Board ID** (опционально) — для доступа к спринтам, берётся из URL доски
4. **Типы задач** — **автоматическая загрузка из Jira** через `jira_get_create_fields`:
   - Родительские типы (Standard): Epic, Story, Task, Bug, кастомные
   - Типы подзадач (Sub-task): Sub-task, DevTask, AnalysisTask, TestingTask, кастомные
   - Пользователь подтверждает или вводит вручную
5. **Компонент по умолчанию** (опционально) — свободный ввод, авто-добавляется в задачи
6. **Кэш** — загружается автоматически в фоне (компоненты, эпики, спринты)

### Структура `.jira-config.json`:

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "Backend",
  "issueTypes": {
    "parent": ["Epic", "Story", "Task", "Bug"],
    "subtask": ["Sub-task", "DevTask", "AnalysisTask", "TestingTask"]
  },
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...],
  "configVersion": 2
}
```

**Ключевая особенность:** типы задач загружаются динамически из вашего Jira проекта — никаких хардкодов. Кастомные типы задач (DevTask, AnalysisTask и др.) подхватываются автоматически.

### Использование

Команда: `/jira-task`

#### Интерактивное меню (без аргументов)

Запустите `/jira-task` без аргументов для главного меню. Вам предложат:

1. Тип задачи (выбор из 10 типов)
2. Обязательные поля (Summary, Description и т.д.)
3. Опциональные поля (Components, Sprint, Labels и т.д.)
4. Просмотр сгенерированного JSON + Markdown
5. Подтверждение для создания через MCP Atlassian

#### Быстрые команды

| Команда | Описание |
|---------|----------|
| `/jira-task` | Главное интерактивное меню |
| `/jira-task config` | Настройка/переконфигурация проекта |
| `/jira-task epic` | Быстрое создание Epic |
| `/jira-task story` | Быстрое создание Story |
| `/jira-task task` | Быстрое создание Task (BT) |
| `/jira-task bug` | Быстрое создание Bug |
| `/jira-task subtask` | Создание подзадачи с выбором типа |
| `/jira-task draft full` | Полный иерархический черновик (Epic → BT → Story → AnalysisTask + DevTask) |
| `/jira-task draft bt-story` | Черновик BT + Story от существующего Epica |
| `/jira-task draft story-subtasks` | Черновик подзадач (AnalysisTask + DevTask) от существующей Story |
| `/jira-task validate` | Валидация JSON задачи |
| `/jira-task preview` | Превью без создания в Jira |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов |

### Форматы Summary (обязательные)

| Тип | Формат | Пример |
|-----|--------|--------|
| **Epic** | 2–3 слова, цель инициативы | `Авторизация пользователей` |
| **Story** | 1–5 слов, декомпозированная задача | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` или `D: {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` (фронт) / `B: {app} - {what}` (бэк) | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика` или `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1–6 слов, отвечает на "Что сделать?" | `Написать юнит-тесты` |
| **TestingTask** | Свободный формат, что тестировать | `Проверить регресс авторизации` |
| **DesignTask** | Свободный формат, что проектировать | `Сделать макет экрана логина` |
| **Defect** | Свободный формат, что исправить | `Исправить отступы на мобильном` |

### Шаблон описания (для родительских типов: Epic, Story, Task, Bug)

```
Wiki: {wikiUrl}

Кратко: {brief}
```

### Черновики (иерархия)

| Режим | Описание | Структура |
|-------|----------|-----------|
| `draft full` | Полный черновик | Epic → BT → Story → AnalysisTask → DevTask |
| `draft bt-story` | От существующего Epica | BT (если отсутствует) + Story + AnalysisTask + DevTask |
| `draft story-subtasks` | От существующей Story | AnalysisTask + DevTask |

### Наследование полей (подзадачи)

| Поле | Источник |
|------|----------|
| Component | Копируется из родительской задачи |
| Epic Link | Разрешается через цепочку родителей |
| Sprint | Копируется из родительской задачи |
| Labels | Добавляется `draft` |

### Вывод

Каждая команда выдаёт:

- **JSON** — готовый для `mcp-atlassian.jira_create_issue` или `mcp-atlassian.jira_batch_create_issues`
- **Markdown** — человекочитаемый формат для ревью

### Шаблоны

10 шаблонов задач в `templates/`:
- `epic.json`, `story.json`, `task.json`, `bug.json`
- `devtask.json`, `analysistask.json`, `subtask.json`
- `testingtask.json`, `designtask.json`, `defect.json`

3 шаблона черновиков в `drafts/`:
- `full-draft.json`
- `partial-bt-story.json`
- `partial-story-subtasks.json`

### Переводы

- [English](README.md)
- [中文](README_ZH.md)
- [Español](README_ES.md)

### Лицензия

MIT