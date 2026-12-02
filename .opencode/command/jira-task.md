---
name: jira-task
description: Create Jira issues with interactive prompts, templates, and draft creation via MCP Atlassian
arguments:
  - name: command
    description: Command to execute (epic, story, task, bug, subtask, draft, validate, preview, config, refresh-cache)
    required: false
  - name: subcommand
    description: Subcommand for draft (full, bt-story, story-subtasks)
    required: false
---

# /jira-task — Jira Task Formatter

Создаёт Jira задачи с интерактивными подсказками, шаблонами и пакетным созданием через MCP Atlassian. Работает прямо в чате OpenCode — без отдельной консоли и CLI-скриптов.

## Использование

```bash
/jira-task                    # Интерактивное меню с выбором типа задачи
/jira-task config            # Настройка project_key и board_id
/jira-task epic              # Быстрое создание Epic
/jira-task story             # Быстрое создание Story
/jira-task task              # Быстрое создание Task (BT)
/jira-task bug               # Быстрое создание Bug
/jira-task subtask           # Создание подзадачи (с выбором типа)
/jira-task draft full        # Полный черновик: Epic + BT + Story + Subtasks
/jira-task draft bt-story    # Epic есть → BT + Story
/jira-task draft story-subtasks # Story есть → Subtasks
/jira-task validate          # Валидация JSON
/jira-task preview           # Превью без создания
/jira-task refresh-cache     # Обновление кэша компонентов/эпиков/спринтов
```

## Проверка MCP Atlassian

При первом запуске навык проверяет, доступны ли инструменты `mcp-atlassian.jira_*`. Если MCP не настроен — выводит предупреждение и работает только в режиме превью.

## Интерактивное меню (без аргументов)

Запускает интерактивное меню с кликабельными вариантами через `question()`:

**Главное меню:**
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
  12. refresh-cache    → Обновить кэш
  0. Выход
```

**Подменю выбора типа подзадачи (subtask):**
```
Вопрос: Выберите тип подзадачи:
Опции:
  1. DevTask         → Задача на разработку
  2. AnalysisTask    → Задача на анализ
  3. SubTask         → Подзадача
  4. TestingTask     → Тестирование
  5. DesignTask      → Дизайн
  6. Defect          → Дефект
```

**Подменю выбора режима черновика (draft):**
```
Вопрос: Какой черновик создать?
Опции:
  1. draft full         → Полный (Epic → BT → Story → AnalysisTask + DevTask)
  2. draft bt-story     → От Epic: BT + Story
  3. draft story-subtasks → От Story: AnalysisTask + DevTask
```

## Черновики — заглушки по умолчанию (без вопросов)

При создании черновика (`draft full`, `draft bt-story`, `draft story-subtasks`) агент НЕ задаёт вопросы по уровням. Вместо этого предлагает пользователю заглушки по умолчанию (DEFAULT STUBS) для каждого уровня иерархии:

- **Epic** — `DRAFT: Инициатива`
- **BT (Task)** — `DRAFT: Бизнес требование`
- **Story** — `DRAFT: Часть истории инициативы`
- **AnalysisTask** — `DRAFT: Задача на анализ`
- **DevTask** — `DRAFT: Задача на разработку`
- **TestingTask** — `DRAFT: Тестирование`
- **DesignTask** — `DRAFT: Дизайн`
- **Defect** — `DRAFT: Дефект`
- **SubTask** — `DRAFT: Подзадача`
- **Bug** — `DRAFT: Баг`
- **Компонент** — берётся из `defaultComponent` в `.jira-config.json`, если задан; иначе из кэша проекта (`cachedComponents`); если не задан нигде — запрашивается у пользователя при создании.
- **Спринт** — берётся из кэша доски (`cachedSprints`)

Агент показывает весь набор заглушек в превью (только Markdown, без JSON) и запрашивает подтверждение через `question()` с вариантами «Принять», «Отказаться», «Напишу своё»:

- **«Принять»** — создаёт все задачи одним вызовом `mcp-atlassian.jira_batch_create_issues` и выводит результат в виде таблицы: короткий номер задачи (ключ) и название как ссылка на Jira.
- **«Отказаться»** — отменяет создание.
- **«Напишу своё»** — позволяет пользователю ввести собственные названия для уровней иерархии.

## ⚠️ Важно: Epic Link не проставляется автоматически

В режиме `draft full` (Epic → BT → Story → **AnalysisTask + DevTask**):
- Epic создаётся первым
- BT и Story должны иметь `epicLink` на созданный Epic
- **Однако `epicLink` НЕ проставляется автоматически** (ограничение batch-создания: ключ Epic неизвестен до создания)
- В Story создаются **только две подзадачи**: AnalysisTask и DevTask

В результатах создания выводится **предупреждение**:
> ⚠️ Важное предупреждение: Epic Link (ссылка на эпик) не проставлен автоматически для задач {ключ BT} (BT) и {ключ Story} (Story). Это ограничение пакетного создания — ключ эпика неизвестен до его создания.
> 
> **Действие требуется:** Вручную укажите Epic {ключ Epic} в поле «Ссылка на эпик» (Epic Link) для задач:
> 
> {ключ BT} ({заголовок BT})
> {ключ Story} ({заголовок Story})

Типы задач, требующие Epic Link: **Epic, Story, BT (Task)**.
Подзадачи (AnalysisTask, DevTask и др.) наследуют Epic Link через родительскую Story.

Для режимов `draft bt-story` и `draft story-subtasks` Epic Link берётся из указанного существующего Epic/Story.

## Форматы Summary (обязательные)

| Тип | Формат | Пример |
|-----|--------|--------|
| **Epic** | 2-3 слова, цель | `Авторизация пользователей` |
| **Story** | 1-5 слов, задача | `Логин через email` |
| **Task (BT)** | `D: {app} - {что}` | `D: core - настроить деплой` |
| **Bug** | `F: {что}` / `B: {app} - {что}` | `F: кнопка не нажимается` |
| **DevTask** | `D: {что}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика: {что}` | `Аналитика: производительность БД` |
| **SubTask** | 1-6 слов, "Что делать?" | `Написать юнит-тесты` |
| **TestingTask** | Свободный, "Что тестировать?" | `Проверить регресс авторизации` |
| **DesignTask** | Свободный, "Что спроектировать?" | `Сделать макет экрана логина` |
| **Defect** | Свободный, "Что исправить?" | `Исправить отступы на мобильном` |

## Конфигурация

При запуске `/jira-task` агент проверяет наличие `.jira-config.json` в корне проекта:

- Если файл **не существует** — запрашивает настройку (`project_key`, опционально `board_id`, `language`, `default_component`).
- Если файл **существует и заполнен минимум ключом проекта** (`projectKey`) — пропускает шаг конфигурации и использует настройки из файла.
- Для полной перенастройки используйте `/jira-task config`.

Создаёт/обновляет `.jira-config.json` в корне проекта:

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "Backend",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}]
}
```

- `language` — язык интерфейса навыка. По умолчанию берётся тот, на котором человек общается в чате (ру, en, zh, es). Можно переопределить в конфиге.
- `defaultComponent` — имя компонента, которое будет добавляться в задачи автоматически. **Поле свободного ввода** (не выбор из списка), можно оставить пустым (пропустить). Если не задано — компонент запрашивается у пользователя при создании задачи.

## Создание подзадач и связь с родителем (Subtask → Parent)

**Требование: все подзадачи должны создаваться как типы Sub-task (не обычные Task).**

Инструмент `mcp-atlassian.jira_create_issue` **не принимает** поле `parent` (ни в формате `parent`, `parentKey`, `parentId`, ни `issueParent`). Jira требует родительскую задачу для создания подзадачи, а MCP-схема не передаёт это поле.

Инструмент `mcp-atlassian.jira_batch_create_issues` при попытке создать подзадачи с `parent` в том же batch возвращает **HTTPError**.

Поэтому правильный подход — **двухэтапное создание**:

1. **Создать родительскую задачу** (Story) через `jira_create_issue` → получить её ключ (например, `DTRND-2117`)
2. **Создать подзадачи** через `jira_create_issue` с указанием:
   - `issuetype`: соответствующий Sub-task тип (DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect)
   - `parent`: `{"key": "DTRND-2117"}` — поле `parent` с объектом `key` работает при одиночном создании подзадачи, если родитель уже существует

**Для черновиков (`draft full`, `draft bt-story`, `draft story-subtasks`):**
- Сначала создаются Epic, BT, Story по одному через `jira_create_issue` (или batch без подзадач)
- После получения ключей родителей — создаются подзадачи по одному через `jira_create_issue` с `parent: {"key": "..."}`

**Для одиночной подзадачи (`subtask`):**
- Родительская задача создаётся первым вызовом `jira_create_issue`
- Подзадача создаётся вторым вызовом `jira_create_issue` с `issuetype` = Sub-task тип и `parent: {"key": "..."}`

**Запрещено:** создавать подзадачи как обычные Task с указанием связи в описании. Все подзадачи должны быть правильными Sub-task типами в Jira.

## Лицензия

MIT