---
name: jira-task-formatter
description: Создание задач в Jira через MCP Atlassian. Команда /jira-task — интерактивное меню, 10 типов задач, иерархические черновики (Epic → BT → Story → Subtasks), валидация заголовков, кэш компонентов/спринтов/эпиков.
---

# Jira Task Formatter — навык для OpenCode

Команда: `/jira-task`

Создаёт задачи в Jira с правильным форматированием, валидацией и интеграцией через **MCP Atlassian**. Поддерживает одиночные задачи и иерархические черновики.

## Проверка MCP Atlassian (обязательно при запуске)

При первом вызове `/jira-task` навык проверяет, доступны ли инструменты `mcp-atlassian`:

- `mcp-atlassian.jira_create_issue`
- `mcp-atlassian.jira_batch_create_issues`
- `mcp-atlassian.jira_search`
- `mcp-atlassian.jira_get_project_components`
- `mcp-atlassian.jira_get_sprints_from_board`
- `mcp-atlassian.jira_get_create_fields`

**Если MCP Atlassian не настроен или инструменты недоступны** — вывести предупреждение и прекратить создание задач:

```
⚠️ MCP Atlassian не обнаружен.
Навык будет работать только в режиме превью (JSON/Markdown) без создания задач в Jira.
Настройте mcp-atlassian в OpenCode и повторите попытку.
```

**Если MCP доступен** — продолжить нормально, все операции выполняются через соответствующие `mcp-atlassian.jira_*` инструменты.

## Конфигурация (.jira-config.json)

При первом запуске `/jira-task` (или `/jira-task config`) агент запрашивает у пользователя:

- `project_key` — ключ проекта Jira (например, `PROJ`, `DEV`, `ACV2`)
- `board_id` — опционально, ID доски для доступа к спринтам (берётся из URL настроек доски: `boardId=123`)
- `language` — язык интерфейса навыка. По умолчанию берётся тот, на котором человек общается в чате (русский, английский, китайский, испанский и т.д.). Можно переопределить в конфиге.

Сохраняет в `.jira-config.json` в корне проекта:

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "ru",
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...]
}
```

Поддерживаемые языки: `ru` (по умолчанию при общении по-русски), `en`, `zh`, `es`.

## Команда /jira-task — интерактивное меню

При вызове без аргументов агент отображает **интерактивное меню с кликабельными вариантами** через инструмент `question()`, а не простой текст:

### Главное меню (question)

```
Вопрос: Что создать?
Опции:
  1. epic              → Создать Epic
  2. story             → Создать Story
  3. task              → Создать Task (BT)
  4. bug               → Создать Bug
  5. subtask           → Создать подзадачу (выбор типа)
  6. draft full        → Полный черновик (Epic → BT → Story → Subtasks)
  7. draft bt-story    → Epic есть → BT + Story
  8. draft story-subtasks → Story есть → Subtasks
  9. validate          → Валидация JSON
  10. preview          → Превью без создания
  11. config           → Переконфигурация
  12. refresh-cache    → Обновить кэш (компоненты, эпики, спринты)
  0. Выход
```

Агент вызывает `question()` с перечислением опций выше. Пользователь выбирает вариант кликом или цифрой. Агент не выводит просто список текстом — меню отображается как интерактивный диалог с выбором.

### Подменю выбора типа подзадачи (для subtask)

Если пользователь выбирает `subtask`, агент показывает второй `question()`:

```
Вопрос: Выберите тип подзадачи:
Опции:
  1. DevTask         → Разработка
  2. AnalysisTask    → Аналитика
  3. SubTask         → Подзадача
  4. TestingTask     → Тестирование
  5. DesignTask      → Дизайн
  6. Defect          → Дефект
```

### Подменю выбора draft режима

Если пользователь выбирает `draft`, агент показывает второй `question()`:

```
Вопрос: Какой черновик создать?
Опции:
  1. draft full         → Полный (Epic → BT → Story → Subtasks)
  2. draft bt-story     → От Epic: BT + Story
  3. draft story-subtasks → От Story: подзадачи
```

Агент ведёт интервью в чате: задаёт вопросы по полям, проверяет форматы, показывает превью (Markdown + JSON) и создаёт задачу через `mcp-atlassian.jira_create_issue` или `mcp-atlassian.jira_batch_create_issues` после подтверждения пользователем.

### Быстрые команды (аргументы)

| Команда | Описание |
|---------|----------|
| `/jira-task` | Главное интерактивное меню |
| `/jira-task config` | Настроить / переконфигурировать проект |
| `/jira-task epic` | Быстрое создание Epic |
| `/jira-task story` | Быстрое создание Story |
| `/jira-task task` | Быстрое создание Task (BT) |
| `/jira-task bug` | Быстрое создание Bug |
| `/jira-task subtask` | Создание подзадачи с выбором типа |
| `/jira-task draft full` | Полный иерархический черновик |
| `/jira-task draft bt-story` | Черновик BT + Story от существующего Epica |
| `/jira-task draft story-subtasks` | Черновик подзадач от существующей Story |
| `/jira-task validate` | Валидация JSON задачи |
| `/jira-task preview` | Превью без создания в Jira |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов через MCP |

## Типы задач и форматы заголовков (Summary)

| Тип | Формат заголовка | Пример |
|-----|------------------|--------|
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

## Черновики (иерархия)

| Режим | Описание | Структура |
|-------|----------|-----------|
| `draft full` | Полный черновик | Epic → BT → Story → AnalysisTask → DevTask |
| `draft bt-story` | От существующего Epica | BT (если отсутствует) + Story + Subtasks |
| `draft story-subtasks` | От существующей Story | AnalysisTask + DevTask |

При создании черновика агент:
1. Запрашивает названия уровней и поля (компонент, спринт).
2. Показывает превью всей иерархии в Markdown.
3. Создаёт все задачи одним вызовом `mcp-atlassian.jira_batch_create_issues` (`validate_only: false` после成功 `validate_only: true`).

## Наследование полей (подзадачи)

| Поле | Источник |
|------|----------|
| Component | Копируется из родительской задачи |
| Epic Link | Разрешается через цепочку родителей |
| Sprint | Копируется из родительской задачи |
| Labels | Добавляется `draft` |

## Поля по типам

**Родительские типы (Epic, Story, Task, Bug):**
- `summary` — заголовок (обязателен, валидируется по формату типа)
- `description` — описание (Wiki ссылка + кратко, обязательно)
- `component` — компонент (из кэша проекта)
- `sprint` — спринт (из кэша доски)
- `epicLink` — для Story, Task, Bug (выбор из существующих эпиков через MCP поиск)

**Подзадачи (DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect):**
- `summary` — заголовок (обязателен)
- `component` — компонент (обязателен, наследуется от родителя если не указан)
- `parent` — ключ родительской задачи (Story или Bug)
- `epicLink`, `sprint` — наследуются от родителя

## Валидация

Перед созданием агент проверяет:
1. Формат заголовка соответствует типу задачи.
2. Все обязательные поля заполнены.
3. Описание содержит `Wiki:` и `Кратко:` (для родительских типов).
4. Указанный компонент/спринт/эпик существует в кэше (предупреждение, не ошибка).

Если валидация не прошла — показать ошибки и запросить исправление, не создавая задачу.

## Кеш (config/.jira-config.json)

Агент поддерживает в `.jira-config.json` кэшированные списки:
- `cachedComponents` — компоненты проекта (`jira_get_project_components`)
- `cachedEpics` — эпики проекта (`jira_search` с `issuetype = Epic`)
- `cachedSprints` — спринты доски (`jira_get_sprints_from_board`, нужен `board_id`)

Команда `/jira-task refresh-cache` обновляет эти списки через MCP перед работой.

## MCP инструменты, используемые навыком

| Операция | Инструмент |
|----------|------------|
| Создать задачу | `mcp-atlassian.jira_create_issue` |
| Пакетное создание | `mcp-atlassian.jira_batch_create_issues` |
| Поиск эпиков/задач | `mcp-atlassian.jira_search` |
| Компоненты проекта | `mcp-atlassian.jira_get_project_components` |
| Спринты доски | `mcp-atlassian.jira_get_sprints_from_board` |
| Поля создания | `mcp-atlassian.jira_get_create_fields` |

## Лицензия

MIT