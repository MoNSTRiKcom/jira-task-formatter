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

### Принцип работы

При запуске `/jira-task` агент проверяет наличие файла `.jira-config.json` в корне проекта:

- **Файл не существует** — запускается полная интерактивная настройка (см. ниже).
- **Файл существует и заполнен минимум `projectKey`** — конфигурация пропускается, используются настройки из файла.
- **Полная перенастройка** — команда `/jira-task config` (игнорирует существующий файл).

---

### Интерактивная настройка (пошагово, в чате)

Агент ведёт диалог через `question()` с кликабельными опциями. Каждый шаг — отдельный вопрос.

#### Шаг 1: Язык интерфейса

```
Вопрос: Выберите язык интерфейса навыка:
Опции:
  1. Русский (ru)
  2. English (en)
  3. 中文 (zh)
  4. Español (es)
  5. Авто (по языку чата)
```
- По умолчанию — «Авто» (определяется по языку сообщений пользователя).
- Выбор сохраняется в `language`.

#### Шаг 2: Проект Jira

```
Вопрос: Введите ключ проекта Jira (например, PROJ, DEV, ACV2):
```
- Свободный ввод текста.
- Агент проверяет существование проекта через `mcp-atlassian.jira_get_project_components` (если MCP доступен).
- Сохраняется в `projectKey`.

#### Шаг 3: Доска (опционально, для спринтов)

```
Вопрос: Укажите Board ID для доступа к спринтам (опционально, Enter — пропустить):
```
- Свободный ввод числа.
- Берётся из URL настроек доски: `.../secure/RapidBoard.jspa?rapidView=123` → `boardId=123`.
- Если пропущен — спринты недоступны, `boardId` не сохраняется.
- Сохраняется в `boardId`.

#### Шаг 4: Типы задач (Issue Types) — загрузка из Jira

**Критически важно:** типы задач могут быть кастомными в каждом проекте. Агент **обязательно** запрашивает их из Jira.

```
Вопрос: Загрузить типы задач из проекта {projectKey}?
Опции:
  1. Да, загрузить автоматически (рекомендуется)
  2. Нет, я укажу вручную
```

**Если «Да, загрузить автоматически»:**
1. Агент вызывает `mcp-atlassian.jira_get_create_fields` (или `jira_search` с `issuetype` для проекта) для получения всех типов задач.
2. Разделяет их на две группы:
   - **Родительские типы** (Standard Issue Types): Epic, Story, Task, Bug и кастомные типы уровня задачи
   - **Типы подзадач** (Sub-task Issue Types): Sub-task, DevTask, AnalysisTask, TestingTask и кастомные подзадачи
3. Показывает пользователю найденные типы для подтверждения:

```
Найдены типы задач в проекте {projectKey}:

📋 Родительские типы (Standard):
  • Epic — Эпик
  • Story — История
  • Task — Задача
  • Bug — Баг
  • {CustomType1} — {Название}

🔧 Типы подзадач (Sub-task):
  • Sub-task — Подзадача
  • DevTask — Задача на разработку
  • AnalysisTask — Задача на анализ
  • TestingTask — Задача на тестирование
  • {CustomSubTask1} — {Название}

Всё верно?
Опции:
  1. Да, сохранить
  2. Нет, я укажу вручную
```

**Если «Нет, я укажу вручную» или загрузка не удалась:**
- Агент поочерёдно спрашивает названия типов (свободный ввод):
  - «Введите названия родительских типов через запятую (Epic, Story, Task, Bug, ...):»
  - «Введите названия типов подзадач через запятую (Sub-task, DevTask, AnalysisTask, ...):»
- Пользователь может скопировать названия из Jira (Settings → Issues → Issue types).

Сохраняется в структуру:
```json
"issueTypes": {
  "parent": ["Epic", "Story", "Task", "Bug", "CustomType1"],
  "subtask": ["Sub-task", "DevTask", "AnalysisTask", "TestingTask", "CustomSubTask1"]
}
```

#### Шаг 5: Компонент по умолчанию (опционально)

```
Вопрос: Компонент по умолчанию (авто-добавляется в задачи, Enter — пропустить):
```
- Свободный ввод текста (не выбор из списка).
- Можно оставить пустым — тогда компонент будет запрашиваться при создании каждой задачи.
- Агент **не валидирует** название против кэша компонентов на этом этапе (валидация при создании задачи).
- Сохраняется в `defaultComponent`.

#### Шаг 6: Кэш (автоматически в фоне)

После сохранения конфигурации агент в фоне:
1. Загружает компоненты: `jira_get_project_components` → `cachedComponents`
2. Загружает эпики: `jira_search` с `issuetype = Epic` → `cachedEpics`
3. Если есть `boardId` — загружает спринты: `jira_get_sprints_from_board` → `cachedSprints`

---

### Структура .jira-config.json (расширенная)

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "Backend",
  "issueTypes": {
    "parent": ["Epic", "Story", "Task", "Bug"],
    "subtask": ["Sub-task", "DevTask", "AnalysisTask", "TestingTask", "DesignTask", "Defect"]
  },
  "cachedComponents": [{"name": "Backend", "id": "10001"}, {"name": "Frontend", "id": "10002"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}],
  "configVersion": 2
}
```

**Новые поля:**
- `issueTypes.parent` — массив названий родительских типов задач (Standard Issue Types)
- `issueTypes.subtask` — массив названий типов подзадач (Sub-task Issue Types)
- `configVersion` — версия схемы конфига (текущая: 2)

---

### Поведение при создании задач

- **Родительские типы** используются для: Epic, Story, Task (BT), Bug и одиночных задач.
- **Типы подзадач** используются для: всех подзадач в черновиках и одиночных подзадач.
- Агент **не хардкодит** названия типов — берёт из `issueTypes` конфига.
- Меню выбора типа задачи строится динамически из `issueTypes.parent`.
- Меню выбора типа подзадачи строится динамически из `issueTypes.subtask`.

---

### Команда /jira-task config

Полная перезапуск настройки:
1. Удаляет текущий `.jira-config.json`
2. Запускает все шаги 1–6 заново
3. Пересоздаёт кэш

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