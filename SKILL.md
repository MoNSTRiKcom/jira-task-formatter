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

#### Шаг 4: Типы задач (Issue Types) — автоматическая загрузка из Jira

**Критически важно:** типы задач могут быть кастомными в каждом проекте. Агент **автоматически** загружает их из Jira через MCP Atlassian — ручной ввод не нужен.

```
Загружаю типы задач из проекта {projectKey}...
```

Агент вызывает `mcp-atlassian.jira_get_project_issue_types` для получения **всех** типов задач проекта.
Разделяет их на две группы по полю `subtask`:
- **Родительские типы** (Standard Issue Types): `subtask === false` — Epic, Story, Task, Bug, Business Requirement, DevOps и др.
- **Типы подзадач** (Sub-task Issue Types): `subtask === true` — Sub-task, DevTask, AnalysisTask, TestingTask, DesignTask, Defect и др.

Показывает пользователю полный список для подтверждения:

```
Найдены типы задач в проекте {projectKey}:

📋 Родительские типы (Standard):
  • Epic — Эпик
  • История — Story
  • Задача — Task
  • Ошибка — Bug
  • Бизнес-требование — Business Requirement
  • Разработка — Development
  • DevOps — DevOps
  • Задача ИБ — Security Task
  • Архитектура — Architecture

🔧 Типы подзадач (Sub-task):
  • Подзадача — Sub-task
  • Дефект — Defect
  • Задача на тестирование — TestingTask
  • Задача на дизайн — DesignTask
  • Задача на анализ — AnalysisTask
  • Задача на разработку — DevTask

Всё верно? (Нажмите Enter для подтверждения или введите «нет» для ручного ввода)
```

**Если загрузка не удалась (MCP недоступен):**
- Агент показывает предупреждение и предлагает ручной ввод:
  - «Введите названия родительских типов через запятую:»
  - «Введите названия типов подзадач через запятую:»

Сохраняется в структуру (используются **точные названия из Jira**):
```json
"issueTypes": {
  "parent": ["Epic", "История", "Задача", "Ошибка", "Бизнес-требование", "Разработка", "DevOps", "Задача ИБ", "Архитектура"],
  "subtask": ["Подзадача", "Дефект", "Задача на тестирование", "Задача на дизайн", "Задача на анализ", "Задача на разработку"]
}
```

> **Важно:** В конфиг сохраняются оригинальные названия из Jira (на русском/английском), а не английские алиасы. При создании задач агент передаёт именно эти названия в поле `issuetype`.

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

## Команда /jira-task — интерактивное меню

При вызове без аргументов агент отображает **интерактивное меню с кликабельными вариантами** через инструмент `question()`, а не простой текст:

### Главное меню (question) — 3 пункта

```
Вопрос: Что создать?
Опции:
  1. draft          → Создать черновик
  2. task           → Создать задачу
  3. config         → Поправить конфигурацию проекта
  0. Выход
```

Агент вызывает `question()` с перечислением опций выше. Пользователь выбирает вариант кликом или цифрой.

---

### Подменю 1: Создать черновик (draft)

```
Вопрос: Какой черновик создать?
Опции:
  1. epic           → Создать драфтовый Epic
  2. story          → Создать Историю под существующим Epic (запросит Epic ID)
  3. full           → Полный черновик: Epic → BT → Story → Подзадачи (Анализ + Разработка)
  4. bt-story       → Создать BT + Story под Epic + Подзадачи (Анализ + Разработка)
  0. Назад
```

**Драфтовый Epic (epic)** — создаёт Epic с дефолтным заголовком `DRAFT: Инициатива` и описанием-шаблоном (Wiki + Кратко). Пользователь может принять дефолт или ввести своё.

**История под Epic (story)** — агент запрашивает ключ существующего Epic (например, `PROJ-12345`), затем создаёт Story с дефолтным заголовком `DRAFT: Часть истории инициативы` и Epic Link на указанный Epic через `additional_fields.epicKey`. Пользователь может принять дефолт или ввести своё.

**Полный черновик (full)** — создаёт полную иерархию в режиме **автозаполнения** (без промптов для полей):
1. **Epic** — `DRAFT: Инициатива` (дефолт из шаблона)
2. **BT (Бизнес-требование)** — `DRAFT: БТ` + Epic Link на Epic (через `additional_fields.epicKey`)
   - **Тип задачи** берётся **точно из конфига** `issueTypes.parent` (например, "Бизнес-требование")
3. **Story (История)** — `DRAFT: Часть истории инициативы` + Epic Link на Epic (через `additional_fields.epicKey`)
   - **Тип задачи** берётся **точно из конфига** `issueTypes.parent` (например, "История")
4. **Issue Link Story → BT** — тип "Родитель-потомок" (10401)
5. **Подзадача "Задача на анализ"** — под Story (parent = Story)
   - **Тип подзадачи** из `issueTypes.subtask` (например, "Задача на анализ")
6. **Подзадача "Задача на разработку"** — под Story (parent = Story)
   - **Тип подзадачи** из `issueTypes.subtask` (например, "Задача на разработку")

**BT + Story (bt-story)** — создаёт BT и Story под существующим Epic в режиме **автозаполнения**:
1. Агент запрашивает **только** ключ существующего Epic
2. **BT (Бизнес-требование)** — `DRAFT: БТ` + Epic Link на Epic (через `additional_fields.epicKey`)
   - **Тип** из `issueTypes.parent` (например, "Бизнес-требование")
3. **Story (История)** — `DRAFT: Часть истории инициативы` + Epic Link на Epic (через `additional_fields.epicKey`)
   - **Тип** из `issueTypes.parent` (например, "История")
4. **Issue Link Story → BT** — тип "Родитель-потомок" (10401)
5. **Подзадача "Задача на анализ"** — под Story
   - **Тип** из `issueTypes.subtask` (например, "Задача на анализ")
6. **Подзадача "Задача на разработку"** — под Story
   - **Тип** из `issueTypes.subtask` (например, "Задача на разработку")

> **Важно:**
> - Для BT и Story Epic Link передаётся через `additional_fields.epicKey` (НЕ верхнеуровневое `epicLink`). После создания проверяется через `jira_get_issue` и при необходимости восстанавливается через `jira_link_to_epic`.
> - Тип задачи для BT берётся **точно из конфига** `issueTypes.parent`, а не хардкодится из JSON шаблона.
> - Подзадачи создаются через `additional_fields` с `parent`. Тип подзадачи — точно из `issueTypes.subtask`.
> - Одна Issue Link Story → BT **НЕ** заменяет Epic Link.
> - **Epic создается только один раз** (первый элемент иерархии). BT и Story ссылаются на него через реф `#1`.

---

### Подменю 2: Создать задачу (task) — динамическое из `issueTypes.parent`

```
Вопрос: Тип задачи:
Опции (подгружаются из конфига issueTypes.parent):
  1. Epic                    → Создать Epic
  2. История                 → Создать Story
  3. Задача                  → Создать Task (BT)
  4. Ошибка                  → Создать Bug
  5. Бизнес-требование       → Создать Business Requirement
  6. Разработка              → Создать Development
  7. DevOps                  → Создать DevOps
  8. Задача ИБ               → Создать Security Task
  9. Архитектура             → Создать Architecture
  0. Назад
```

Меню строится **динамически** из `issueTypes.parent` конфига. Для каждого типа агент ведёт интервью: спрашивает summary, description, component, sprint, **epicLink (ОБЯЗАТЕЛЕН для Story, Business Requirement, Task, Bug, Development, DevOps, Security Task, Architecture — выбор из кэша эпиков; без Epic создание блокируется)**, timetracking_originalestimate.

### Процесс создания одиночной задачи

1. **Сбор полей** — интервью для выбранного типа (summary, description, component, sprint, epicLink, timetracking_originalestimate)
2. **Валидация** — проверка формата заголовка, обязательных полей, наличия epicLink где требуется
3. **ПРЕВЬЮ + ПОДТВЕРЖДЕНИЕ** — вызов `showCreationPreview([issue], { mode: 'single' })`:
   - Таблица с полями задачи
   - `question()` с вариантами: ✅ Создать / ❌ Отменить / ✏️ Изменить / 📋 Показать JSON
4. **При подтверждении** — создание через `jira_create_issue`
5. **Результат** — ключ задачи + ссылка на Jira

> **Для Epic** — epicLink не запрашивается (Epic может существовать без родителя).

---

### Подменю 3: Поправить конфигурацию (config)

```
Вопрос: Что поправить?
Опции:
  1. full-reconfig    → Полная переконфигурация (удалить .jira-config.json и настроить заново)
  2. issue-types      → Перезагрузить типы задач из Jira
  3. default-component → Изменить компонент по умолчанию
  4. board-id         → Изменить Board ID
  5. language         → Изменить язык
  0. Назад
```

---

### Подменю выбора типа подзадачи (для создания подзадачи под существующей задачей)

**Подзадачи создаются корректно через MCP** с параметром `additional_fields` как JSON-строка:

```js
jira_create_issue({
  project_key: "PROJ",
  issue_type: "Подзадача",        // точное локализованное название из issueTypes.subtask
  summary: "Текст подзадачи",
  description: "Описание...",
  components: "Backend",
  additional_fields: '{"parent": "PROJ-2032"}',  // JSON-строка с ключом родителя
  timetracking_originalestimate: "4h"            // оценка времени (опционально)
})
```

Если пользователь в процессе создания задачи выбирает добавить подзадачу, агент показывает меню:

```
Вопрос: Выберите тип подзадачи:
Опции (подгружаются из конфига issueTypes.subtask):
  1. Подзадача              → Подзадача
  2. Дефект                 → Дефект
  3. Задача на тестирование → Задача на тестирование
  4. Задача на дизайн       → Задача на дизайн
  5. Задача на анализ       → Задача на анализ
  6. Задача на разработку   → Задача на разработку
  0. Назад
```

### Процесс создания подзадачи

1. **Выбор типа** — меню из `issueTypes.subtask`
2. **Сбор полей** — интервью: summary, description, component, sprint, timetracking_originalestimate
3. **ПРЕВЬЮ + ПОДТВЕРЖДЕНИЕ** — вызов `showCreationPreview([subtask], { mode: 'subtask', parentKey: 'KEY_РОДИТЕЛЯ' })`:
   - Таблица с полями подзадачи + указание Parent
   - `question()` с вариантами: ✅ Создать / ❌ Отменить / ✏️ Изменить / 📋 Показать JSON
4. **При подтверждении** — создание через `jira_create_issue` с `additional_fields: '{"parent": "KEY_РОДИТЕЛЯ"}'`
5. **Результат** — ключ подзадачи + ссылка на Jira

> **Критично:** `issue_type` должен быть **точным локализованным названием из Jira** (из конфига `issueTypes.subtask`: "Подзадача", "Дефект", "Задача на тестирование", "Задача на дизайн", "Задача на анализ", "Задача на разработку"). `additional_fields` — **JSON-строка** (не объект!) с полем `parent`.

Меню строится **динамически** из `issueTypes.subtask` конфига.

### Быстрые команды (аргументы)

| Команда | Описание |
|---------|----------|
| `/jira-task` | Главное интерактивное меню |
| `/jira-task config` | Настроить / переконфигурировать проект |
| `/jira-task epic` | Быстрое создание Epic (с превью и подтверждением) |
| `/jira-task story` | Быстрое создание Story (с превью и подтверждением) |
| `/jira-task task` | Быстрое создание Task/BT (с превью и подтверждением) |
| `/jira-task bug` | Быстрое создание Bug (с превью и подтверждением) |
| `/jira-task subtask` | Создание подзадачи под существующей задачей (с превью и подтверждением) |
| `/jira-task draft epic` | Создать драфтовый Epic (с превью и подтверждением) |
| `/jira-task draft story` | Создать Историю под существующим Epic (с превью и подтверждением) |
| `/jira-task draft full` | Полный черновик: Epic → BT → Story → Подзадачи (с детальным превью иерархии) |
| `/jira-task draft bt-story` | BT + Story под Epic + Подзадачи (с детальным превью иерархии) |
| `/jira-task validate` | Валидация JSON задачи |
| `/jira-task preview` | Превью без создания в Jira (показывает таблицу полей, не создаёт) |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов через MCP |
| `/jira-task estimate` | Установить/показать оценку времени (timetracking_originalestimate) для задачи |

> ⚠️ **Все команды создания теперь требуют подтверждения через превью** (таблица полей + опции ✅ Создать / ❌ Отменить / ✏️ Изменить / 📋 Показать JSON). Никакая задача не создаётся без явного подтверждения пользователя.

### Time Tracking Estimation (timetracking_originalestimate)

При создании задач (всех типов: Epic, Story, Task, Bug, подзадачи) агент **интерактивно запрашивает** оценку времени:

```
Вопрос: Оценка времени (timetracking_originalestimate, опционально):
Примеры: 1h 30m, 4h, 2d, 30m
Оставьте пустым для пропуска.
```

- **Формат**: стандартный Jira duration (`w` — недели, `d` — дни, `h` — часы, `m` — минуты)
- **Примеры**: `1h 30m`, `4h`, `2d`, `30m`, `1w 2d`
- **Поле опционально** — пользователь может нажать Enter для пропуска
- Значение передаётся в Jira через поле `timetracking_originalestimate` при создании задачи
- Для подзадач оценка также запрашивается (наследуется от родителя если не указана явно)

**Быстрая команда `/jira-task estimate`**:
- Без аргументов — показывает текущую оценку для задачи (требует ключ задачи)
- С аргументом — устанавливает оценку: `/jira-task estimate PROJ-123 4h`

## Типы задач и форматы заголовков (Summary)

| Тип | Формат заголовка | Пример | Статус MCP |
|-----|------------------|--------|------------|
| **Epic** | 2–3 слова, цель инициативы | `Авторизация пользователей` | ✅ Создаётся |
| **Story** | 1–5 слов, декомпозированная задача | `Логин через email` | ✅ Создаётся |
| **Task (BT)** | `D: {app} - {what}` или `D: {what}` | `D: core - настроить деплой` | ✅ Создаётся |
| **Bug** | `F: {what}` (фронт) / `B: {app} - {what}` (бэк) | `F: кнопка не нажимается` | ✅ Создаётся |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` | ✅ **Sub-task — создаётся через additional_fields** |
| **AnalysisTask** | `Аналитика` или `Аналитика: {what}` | `Аналитика: производительность БД` | ✅ **Sub-task — создаётся через additional_fields** |
| **SubTask** | 1–6 слов, отвечает на "Что сделать?" | `Написать юнит-тесты` | ✅ **Sub-task — создаётся через additional_fields** |
| **TestingTask** | Свободный формат, что тестировать | `Проверить регресс авторизации` | ✅ **Sub-task — создаётся через additional_fields** |
| **DesignTask** | Свободный формат, что проектировать | `Сделать макет экрана логина` | ✅ **Sub-task — создаётся через additional_fields** |
| **Defect** | Свободный формат, что исправить | `Исправить отступы на мобильном` | ✅ **Sub-task — создаётся через additional_fields** |

> ✅ **Все Sub-task типы создаются через MCP** с параметром `additional_fields: '{"parent": "KEY_РОДИТЕЛЯ"}'`. Используются локализованные названия типов из конфига `issueTypes.subtask`.

### Шаблон описания (для родительских типов: Epic, Story, Task, Bug)

```
Wiki: {wikiUrl}

Кратко: {brief}
```

### Оценка времени (timetracking_originalestimate)

При создании **любой задачи** (Epic, Story, Task, Bug, подзадачи) после ввода описания агент запрашивает:

```
Вопрос: Оценка времени (timetracking_originalestimate, опционально):
Примеры: 1h 30m, 4h, 2d, 30m
Оставьте пустым для пропуска.
```

- Пользователь вводит оценку в формате Jira duration (`w`/`d`/`h`/`m`) или пропускает (Enter)
- Значение передаётся в `jira_create_issue` через поле `timetracking_originalestimate`
- Для подзадач оценка также запрашивается индивидуально

## Черновики (упрощенные)

| Режим | Описание | Структура |
|-------|----------|-----------|
| `draft epic` | Создать драфтовый Epic | Epic |
| `draft story` | Создать Историю под Epic | Story (с epicLink на указанный Epic) |
| `draft full` | Полный черновик: Epic → BT → Story → Подзадачи | Epic + BT + Story + Issue Link + 2 Subtasks |
| `draft bt-story` | BT + Story под Epic + Подзадачи | BT + Story + Issue Link + 2 Subtasks |

При создании черновика агент предлагает дефолтные заголовки:
- **Epic** — `DRAFT: Инициатива`
- **BT** — `DRAFT: БТ`
- **Story** — `DRAFT: Часть истории инициативы`
- **Подзадача Анализ** — `Аналитика: {what}`
- **Подзадача Разработка** — `D: {what}`

Описание-шаблон для Epic, BT, Story:
```
Wiki: {wikiUrl}

Кратко: {brief}
```

**Компонент** — берётся из `defaultComponent` в `.jira-config.json`, если задан; иначе из кэша проекта (`cachedComponents`); если не задан нигде — запрашивается у пользователем при создании.
**Спринт** — берётся из кэша доски (`cachedSprints`, нужен `board_id`)

### Процесс создания черновика

**Режимы автозаполнения (`draft full`, `draft bt-story`):**
1. **Загрузка шаблона** — `loadDraftTemplate('full'|'bt-story', config, context)` читает JSON, резолвит `issueType` из конфига
2. **Автозаполнение** — агент **НЕ запрашивает** поля у пользователя:
   - `summary` = `default` из шаблона
   - `component` = `defaultComponent` из конфига
   - `sprint` = первый активный из `cachedSprints`
   - `description` = шаблон из конфига
   - `epicLink` → `additional_fields.epicKey` (через временный реф `#1`)
3. **Для `draft bt-story`** — спрашивается **только** ключ существующего Epic
4. **Подготовка черновиков** — `IssueDraft[]` с временными рефами `#1` (Epic), `#2` (BT/Story)
5. **ПРЕВЬЮ + ПОДТВЕРЖДЕНИЕ** — `showCreationPreview()` с таблицей + ASCII-деревом + `question()`
6. **При подтверждении** — `createIssuesSequentially()` с пост-проверкой Epic Link
7. **Результат** — таблица созданных задач с ключами и ссылками на Jira

**Режимы с интервью (`draft epic`, `draft story`):**
1. **Сбор полей** — интервью: summary, description, component, sprint, timetracking_originalestimate
2. **Подготовка черновиков** — `IssueDraft[]` с временными рефами для Epic/parent
3. **ПРЕВЬЮ + ПОДТВЕРЖДЕНИЕ** — `showCreationPreview()` с таблицей + `question()`
4. **При подтверждении** — создание через `createIssuesSequentially()` / `jira_create_issue` (Epic Link через `additional_fields.epicKey`)
5. **Результат** — ключ задачи + ссылка на Jira

> **Подзадачи в черновиках:** в `draft full` и `draft bt-story` создаются автоматически (Задача на анализ + Задача на разработка под Story). В `draft epic` и `draft story` — нет, используйте меню «Создать задачу» → тип подзадачи.

## Наследование полей (для Story под Epic)

| Поле | Источник |
|------|----------|
| Component | Копируется из `defaultComponent` или кэша проекта |
| Epic Link | **Проставляется автоматически через `additional_fields.epicKey`** (пользователь указывает Epic ID, агент передаёт в `additional_fields.epicKey`) |
| Sprint | Берётся из кэша доски (`cachedSprints`) |
| Labels | Добавляется `draft` |

## ⚠️ Важно: Epic Link проставляется автоматически через additional_fields.epicKey

В режиме `draft story`:
- Пользователь указывает ключ существующего Epic (например, `PROJ-12345`)
- Агент создаёт Story с Epic Link на указанный Epic через `additional_fields.epicKey` в `jira_create_issue`
- Ключ Epic известен до создания, поэтому Epic Link проставляется **автоматически**

## ✅ Подзадачи (Sub-task) ПОДДЕРЖИВАЮТСЯ MCP

**Инструмент `mcp-atlassian.jira_create_issue` УМЕЕТ создавать задачи типа Sub-task** через параметр `additional_fields` как JSON-строка:

```js
jira_create_issue({
  project_key: "PROJ",
  issue_type: "Подзадача",        // точное название из issueTypes.subtask конфига
  summary: "Текст подзадачи",
  description: "Описание...",
  components: "Backend",
  additional_fields: '{"parent": "PROJ-2032"}'  // JSON-строка с ключом родителя
})
```

### Статус возможностей:

| Возможность | Статус |
|-------------|--------|
| Создание Epic, Story, Task, Bug через MCP | ✅ Работает |
| Epic Link для Story/Task/BT под Epic | ✅ Работает через `additional_fields.epicKey` (+ фоллбек `jira_link_to_epic`) |
| Создание Sub-task типов (AnalysisTask, DevTask, TestingTask, DesignTask, Defect, Подзадача) | ✅ **РАБОТАЕТ** через `additional_fields` |
| `jira_link_to_epic` — привязка к Epic ПОСЛЕ создания | ✅ Работает (фоллбек для Epic Link) |
| `jira_create_issue_link` — создание связи между задачами | ✅ Работает (для других типов связей) |

### Как создавать подзадачи через MCP:

1. `issue_type` — точное локализованное название из `issueTypes.subtask` (например: "Подзадача", "Дефект", "Задача на анализ", "Задача на разработку", "Задача на тестирование", "Задача на дизайн")
2. `additional_fields` — **JSON-строка** (не объект!) с полем `parent`: `'{"parent": "PROJ-12345"}'`
3. Остальные поля — как обычно (`summary`, `description`, `components`, `sprint`)

### Меню создания подзадач:

- Пункт меню «Создать задачу» → тип подзадачи — **работает**, создаёт настоящую подзадачу с полем `parent`
- Меню выбора типа подзадачи строится динамически из `issueTypes.subtask`

> **Важно:** `additional_fields` должен быть строкой JSON. Если передать объект `{"parent": "..."}` — не сработает.

## Поля по типам

**Родительские типы (Epic, Story, Task, Bug):**
- `summary` — заголовок (обязателен, валидируется по формату типа)
- `description` — описание (Wiki ссылка + кратко, обязательно)
- `component` — компонент (из `defaultComponent` в конфиге, если задан, иначе из кэша проекта; при отсутствии — запрашивается при создании)
- `sprint` — спринт (из кэша доски)
- `epicLink` — **ОБЯЗАТЕЛЕН для Story, Business Requirement (BT), Task, Bug, Development, DevOps, Security Task, Architecture**. Выбор из существующих эпиков через MCP поиск. **Без epicLink создание запрещено.**
- `timetracking_originalestimate` — оценка времени (опционально, запрашивается интерактивно). Формат: Jira duration (`1h 30m`, `4h`, `2d`, `30m`, `1w 2d`)

> ⚠️ **Правило иерархии:** Story (История) и Бизнес-требование (BT) **всегда** должны принадлежать к Epic. Создание без указания Epic Link блокируется валидацией. Epic — единственный тип, который может существовать без родителя.

**Подзадачи (DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect):**
- ✅ **СОЗДАЮТСЯ ЧЕРЕЗ MCP** с параметром `additional_fields: '{"parent": "KEY_РОДИТЕЛЯ"}'`
- Поля: `summary`, `description`, `component` (из `defaultComponent` или кэша), `parent` (ключ родителя, передаётся в `additional_fields`), `sprint` (наследуется от родителя или берётся из кэша), `epicLink` (не нужен — наследуется через parent), `timetracking_originalestimate` — оценка времени (опционально, запрашивается интерактивно)

## Валидация

Перед созданием агент проверяет:
1. Формат заголовка соответствует типу задачи.
2. Все обязательные поля заполнены.
3. Описание содержит `Wiki:` и `Кратко:` (для родительских типов).
4. Указанный компонент/спринт/эпик существует в кэше (предупреждение, не ошибка).
5. **Epic Link обязателен для Story, Business Requirement (BT), Task, Bug, Development, DevOps, Security Task, Architecture** — если не выбран Epic, создание блокируется с ошибкой: "Для типа {Story|BT|...} необходимо указать Epic. Выберите Epic из списка или создайте новый через /jira-task epic".

Если валидация не прошла — показать ошибки и запросить исправление, не создавая задачу.

## Кеш (.jira-config.json)

Агент поддерживает в `.jira-config.json` кэшированные списки:
- `cachedComponents` — компоненты проекта (`jira_get_project_components`)
- `cachedEpics` — эпики проекта (`jira_search` с `issuetype = Epic`)
- `cachedSprints` — спринты доски (`jira_get_sprints_from_board`, нужен `board_id`)

Команда `/jira-task refresh-cache` обновляет эти списки через MCP перед работой.

## Утилиты рендера и подтверждения (внутренние функции)

> Эти функции используются агентом для отображения превью и получения подтверждений. Они не вызываются пользователем напрямую.

### `renderPreviewTable(issues: IssueDraft[]): string`

Рендерит markdown-таблицу с деталями задач, которые будут созданы.

**Колонки:**
| # | Тип | Summary | Epic Link / Parent | Компонент | Спринт | Оценка | Описание (preview) |
|---|-----|---------|-------------------|-----------|--------|--------|-------------------|

**Пример вывода:**
```
| # | Тип | Summary | Epic Link / Parent | Компонент | Спринт | Оценка | Описание |
|---|-----|---------|-------------------|-----------|--------|--------|----------|
| 1 | Epic | Авторизация пользователей | — | Backend | Sprint 23 | 2d | Wiki: ...\nКратко: ... |
| 2 | Task | D: core - настроить деплой | Epic: PROJ-100 | Backend | Sprint 23 | 4h | Wiki: ...\nКратко: ... |
| 3 | Story | Логин через email | Epic: PROJ-100 | Backend | Sprint 23 | 1h 30m | Wiki: ...\nКратко: ... |
```

**Правила:**
- Описание обрезается до 80 символов + `...`
- Epic Link / Parent: для Epic — `—`, для Story/Task/Bug — `Epic: KEY`, для подзадач — `Parent: KEY`
- Спринт: если не выбран — `-`
- Оценка: если не указана — `-`

---

### `renderHierarchyTree(issues: IssueDraft[], mode: 'full' | 'bt-story'): string`

Рендерит ASCII-дерево иерархии для draft-режимов.

**Для `draft full`:**
```
📋 Будет создано (draft full):
┌─────────────────────────────────────────────────────────────┐
│ 1. EPIC        │ DRAFT: Инициатива                          │
│    └── 2. BT   │ DRAFT: БТ              │ Epic Link → #1    │
│    └── 3. STORY│ DRAFT: Часть истории   │ Epic Link → #1    │
│         └── 4. LINK (Story→BT, type=Parent-Child)           │
│         └── 5. SUBTASK (Analysis)    │ Parent → #3         │
│         └── 6. SUBTASK (Dev)         │ Parent → #3         │
└─────────────────────────────────────────────────────────────┘
```

**Для `draft bt-story`:**
```
📋 Будет создано (draft bt-story):
┌─────────────────────────────────────────────────────────────┐
│ 1. BT (внешний Epic: PROJ-123)  │ DRAFT: БТ                │
│ 2. STORY                        │ DRAFT: Часть истории     │
│     └── LINK (Story→BT, 10401)                              │
│     └── 3. SUBTASK (Analysis)    │ Parent → #2            │
│     └── 4. SUBTASK (Dev)         │ Parent → #2            │
└─────────────────────────────────────────────────────────────┘
```

---

### `renderDiffTable(before: IssueFields, after: IssueFields): string`

Рендерит diff-таблицу для редактирования.

```
| Поле | Было | Станет |
|------|------|--------|
| Summary | Старый заголовок | Новый заголовок |
| Description | Wiki: ...\nКратко: ... | Wiki: ...\nКратко: ... |
| Component | Backend | Frontend |
| Sprint | Sprint 23 | Sprint 24 |
| Timetracking | 4h | 8h |
```

---

### `confirmAction(message: string, options: ConfirmOption[]): Promise<ConfirmResult>`

Обёртка над `question()` с стандартными опциями для подтверждений.

**Стандартные наборы опций:**

**Для создания (`creation`):**
```js
[
  { label: "✅ Создать всё", value: "confirm" },
  { label: "❌ Отменить", value: "cancel" },
  { label: "✏️ Изменить", value: "edit" },
  { label: "📋 Показать JSON", value: "json" }
]
```

**Для редактирования (`edit`):**
```js
[
  { label: "💾 Сохранить изменения", value: "confirm" },
  { label: "❌ Отменить", value: "cancel" },
  { label: "📋 Показать JSON", value: "json" }
]
```

**Для удаления (`delete`):**
```js
[
  { label: "🗑️ Да, удалить все", value: "confirm" },
  { label: "❌ Нет, отменить", value: "cancel" },
  { label: "⚙️ Исключить некоторые", value: "exclude" }
]
```

**Возвращает:** `{ action: 'confirm' | 'cancel' | 'edit' | 'json' | 'exclude', excludedIndices?: number[] }`

---

### `showCreationPreview(issues: IssueDraft[], context: CreationContext): Promise<PreviewResult>`

**Главная функция превью создания** — вызывается перед ЛЮБЫМ созданием задач.

**Параметры:**
- `issues` — массив черновиков задач с полными полями
- `context` — `{ mode: 'single' | 'draft-full' | 'draft-bt-story' | 'subtask', parentKey?: string, epicKey?: string }`

**Логика:**
1. Рендерит `renderPreviewTable(issues)`
2. Если `mode` в `['draft-full', 'draft-bt-story']` — рендерит `renderHierarchyTree(issues, mode)`
3. Вызывает `confirmAction()` с набором `creation`
4. Возвращает `{ action, excludedIndices? }`

**Интеграция:** вызывается в конце сбора полей, перед вызовами MCP.

---

### Загрузка и обработка draft-шаблонов (`loadDraftTemplate`)

Агент загружает JSON-шаблон из `drafts/{full-draft.json|bt-story-draft.json}` и преобразует его в массив `IssueDraft[]` с резолвом типов задач из конфига.

```js
async function loadDraftTemplate(templateName: 'full' | 'bt-story', config: JiraConfig, context: DraftContext): Promise<IssueDraft[]> {
  const templatePath = `drafts/${templateName === 'full' ? 'full-draft.json' : 'bt-story-draft.json'}`;
  const template = JSON.parse(fs.readFileSync(templatePath, 'utf-8'));
  const descTpl = config.descriptionTemplate || 'Wiki: {wikiUrl}\n\nКратко: {brief}';
  
  const issues: IssueDraft[] = [];
  
  for (const item of template.hierarchy) {
    // Внешний существующий Epic не создаётся заново (ключ передаётся через context.epicKey)
    if (item.type === 'existing_epic') {
      continue;
    }

    // Резолвим issue_type из конфига
    let issueType = item.issueType; // дефолт из JSON
    
    if (item.type === 'business_requirement') {
      // Ищем "Бизнес-требование" или "Business Requirement" в parent типах
      issueType = config.issueTypes.parent.find(t => t.includes('Бизнес') || t.includes('Business')) || 'Бизнес-требование';
    } else if (item.type === 'story') {
      issueType = config.issueTypes.parent.find(t => t === 'История' || t === 'Story') || 'История';
    } else if (item.type === 'epic') {
      issueType = config.issueTypes.parent.find(t => t === 'Epic') || 'Epic';
    } else if (item.type === 'analysis_task') {
      issueType = config.issueTypes.subtask.find(t => t.includes('анализ') || t.includes('Analysis')) || 'Задача на анализ';
    } else if (item.type === 'dev_task') {
      issueType = config.issueTypes.subtask.find(t => t.includes('разработк') || t.includes('Development') || t.includes('Dev')) || 'Задача на разработку';
    }
    
    // Summary
    let summary = item.summary?.default || '';
    if (item.summary?.source === 'user_input' || item.summary?.source === 'user_input_optional') {
      // В автозаполнении (draft full/bt-story) используем default, НЕ спрашиваем пользователя
      summary = item.summary.default || '';
    }
    
    // Component
    let component = '';
    if (item.fields?.component?.source === 'default_component') {
      component = config.defaultComponent || '';
    } else if (item.fields?.component?.source === 'inherit') {
      // Наследуется от родительской задачи (будет заполнено позже)
      component = config.defaultComponent || '{INHERIT}';
    }
    
    // Sprint
    let sprint = '';
    if (item.fields?.sprint?.source === 'user_select') {
      // В автозаполнении берем первый активный спринт
      sprint = config.cachedSprints?.find(s => s.state === 'active')?.name || '';
    } else if (item.fields?.sprint?.source === 'inherit') {
      sprint = config.cachedSprints?.find(s => s.state === 'active')?.name || '{INHERIT}';
    }
    
    // Epic Link
    let epicLink = '';
    if (item.fields?.epicLink?.source === 'placeholder') {
      epicLink = context.epicKey || item.fields.epicLink.ref; // "{{EPIC_KEY}}" или "#1"
    }
    
    // Parent для подзадач
    let parent = '';
    if (item.fields?.parent?.source === 'placeholder') {
      parent = item.fields.parent.ref; // "{{STORY_KEY}}" или "#2"
    }
    
    // Description template
    const description = descTpl
      .replace('{wikiUrl}', 'TBD')
      .replace('{brief}', 'TBD');
    
    const issueDraft: IssueDraft = {
      project_key: config.projectKey,
      issue_type: issueType,
      summary,
      description,
      ...(component && { components: component }),
      ...(sprint && { sprint }),
    };
    
    // Epic Link через additional_fields.epicKey (НЕ epicLink!)
    if (epicLink) {
      issueDraft.additional_fields = JSON.stringify({ epicKey: epicLink });
    }
    
    // Parent для подзадач
    if (parent) {
      const af = issueDraft.additional_fields ? JSON.parse(issueDraft.additional_fields) : {};
      af.parent = parent;
      issueDraft.additional_fields = JSON.stringify(af);
    }
    
    // Сохраняем метаданные для резолва
    issueDraft._meta = {
      key: item.key,
      level: item.level,
      type: item.type,
      parentRef: item.parent,
      epicLinkRef: epicLink,
      parentRefField: parent,
    };
    
    issues.push(issueDraft);
  }
  
  return issues;
}
```

### Последовательное создание задач (`createIssuesSequentially`) с post-creation verification

> **Важно:** НЕ используем `jira_batch_create_issues` для создания иерархий. Используем последовательные вызовы `jira_create_issue`, чтобы корректно резолвить `parent` и `epicLink` от уже созданных задач.

```js
async function createIssuesSequentially(issues: IssueDraft[], context: CreationContext, config: JiraConfig) {
  const created = [];
  const keyMap: Record<number, string> = {}; // локальный индекс -> реальный Jira key
  let createdEpicKey = context.epicKey || '';
  let createdStoryKey = '';
  
  for (let i = 0; i < issues.length; i++) {
    const issue = { ...issues[i] };
    const issueType = issue._meta?.type;
    
    // Резолвим epicLink/parent через keyMap (#1, #2) или плейсхолдеры ({{EPIC_KEY}}, {{STORY_KEY}})
    const af = issue.additional_fields ? JSON.parse(issue.additional_fields) : {};
    const rawEpicRef = issue._meta?.epicLinkRef || af.epicKey;
    if (rawEpicRef) {
      if (rawEpicRef.startsWith('#')) {
        const refIndex = parseInt(rawEpicRef.slice(1), 10) - 1;
        af.epicKey = keyMap[refIndex] || createdEpicKey || rawEpicRef;
      } else if (rawEpicRef === '{{EPIC_KEY}}') {
        af.epicKey = createdEpicKey || rawEpicRef;
      }
    }
    if (af.parent) {
      if (af.parent.startsWith('#')) {
        const refIndex = parseInt(af.parent.slice(1), 10) - 1;
        af.parent = keyMap[refIndex] || af.parent;
      } else if (af.parent === '{{STORY_KEY}}') {
        af.parent = createdStoryKey || af.parent;
      }
    }
    if (Object.keys(af).length > 0) {
      issue.additional_fields = JSON.stringify(af);
    }
    
    // Удаляем epicLink верхнего уровня если есть (не используется Jira API)
    delete issue.epicLink;
    delete issue._meta;
    
    const result = await mcp.jira_create_issue(issue);
    keyMap[i] = result.key;
    if (issueType === 'epic') createdEpicKey = result.key;
    if (issueType === 'story') createdStoryKey = result.key;
    
    // POST-CREATION VERIFICATION: проверяем Epic Link для BT и Story
    if (issueType === 'business_requirement' || issueType === 'story') {
      const epicKey = createdEpicKey || af.epicKey;
      if (epicKey) {
        // Ждём немного и проверяем
        await new Promise(r => setTimeout(r, 500));
        const createdIssue = await mcp.jira_get_issue({ key: result.key });
        
        // Примечание: customfield_10101 — дефолт для многих Jira-инстансов (в вашем проекте ID поля может отличаться)
        const hasEpicLink = createdIssue.fields?.customfield_10101 || 
                           createdIssue.fields?.epicLink ||
                           (createdIssue.fields?.parent && createdIssue.fields.parent.key === epicKey);
        
        if (!hasEpicLink) {
          // Фоллбек: привязываем через jira_link_to_epic
          await mcp.jira_link_to_epic({ issueKey: result.key, epicKey });
          
          // Повторная проверка
          const verified = await mcp.jira_get_issue({ key: result.key });
          const verifiedLink = verified.fields?.customfield_10101 || verified.fields?.epicLink;
          if (!verifiedLink) {
            console.warn(`⚠️ Epic Link не установился для ${result.key} после фоллбека`);
          }
        }
      }
    }
    
    created.push({
      ...issue,
      key: result.key,
      url: result.url || `https://<your-jira-domain>/browse/${result.key}`,
      _type: issueType
    });
  }
  
  // Создаём Issue Link Story → BT (linkTypeId '10401' зависит от настроек вашего инстанса Jira)
  const storyIdx = created.findIndex(c => c._type === 'story');
  const btIdx = created.findIndex(c => c._type === 'business_requirement');
  if (storyIdx >= 0 && btIdx >= 0) {
    await mcp.jira_create_issue_link({
      inwardIssueKey: created[storyIdx].key,
      outwardIssueKey: created[btIdx].key,
      linkTypeId: '10401' // Родитель-потомок (уточните ID связи в вашем Jira)
    });
  }
  
  return created;
}
```

**Ссылки в черновиках:** при подготовке draft-режимов используем временные референсы `#1`, `#2` для Epic и `additional_fields.parent`. Для BT и Story Epic Link передаётся через `additional_fields.epicKey` (НЕ верхнеуровневое поле `epicLink`). После создания ОБЯЗАТЕЛЬНАЯ проверка через `jira_get_issue` и фоллбек `jira_link_to_epic`.

### Обязательная проверка иерархии после создания

После создания `draft full` или `draft bt-story` агент обязан:
1. Создать Epic первым (только один раз!)
2. Передать его реальный ключ в Epic Link BT и Story через `additional_fields.epicKey`
3. Создать подзадачи с `parent` Story
4. Создать связь Story → BT через `jira_create_issue_link` (type 10401)
5. **Проверить Epic Link через `jira_get_issue`** для BT и Story
6. Если Epic Link отсутствует — вызвать `jira_link_to_epic` и проверить ещё раз
7. Одна Issue Link Story → BT **НЕ** заменяет Epic Link

---

## DRAFT FULL — автозаполнение без промптов

**Режим `draft full` и `draft bt-story` работают в режиме автозаполнения:**

1. **Загрузка шаблона** — агент читает `drafts/full-draft.json` или `drafts/bt-story-draft.json` через `loadDraftTemplate()`
2. **Резолв типов задач** — `issueType` берётся из `config.issueTypes.parent/subtask` (не из JSON!):
   - `business_requirement` → ищем в `parent` тип с "Бизнес" или "Requirement" (обычно "Бизнес-требование")
   - `story` → ищем "История" или "Story"
   - `epic` → "Epic"
   - `analysis_task` → ищем в `subtask` тип с "анализ" ("Задача на анализ")
   - `dev_task` → ищем в `subtask` тип с "разработк" ("Задача на разработку")
3. **Автозаполнение полей** — агент **НЕ запрашивает** у пользователя summary, description, component, sprint:
   - `summary` = `default` из шаблона (`DRAFT: Инициатива`, `DRAFT: БТ`, `DRAFT: Часть истории инициативы`)
   - `component` = `defaultComponent` из конфига (`Backend`)
   - `sprint` = первый активный из `cachedSprints`
   - `description` = шаблон из конфига с плейсхолдерами
   - `epicLink` → конвертируется в `additional_fields.epicKey` (НЕ верхнеуровневое поле)
4. **Для `draft bt-story`** — агент спрашивает **только** ключ существующего Epic
5. **Подготовка черновиков** — формируется `IssueDraft[]` с временными рефами `#1`, `#2`
6. **ПРЕВЬЮ + ПОДТВЕРЖДЕНИЕ** — `showCreationPreview()` с таблицей + ASCII-деревом + `question()`
7. **При подтверждении** — `createIssuesSequentially()` с post-creation verification Epic Link

> **Критично:** Epic создается **только один раз** (первый элемент иерархии). BT и Story ссылаются на него через реф `#1` → резолвится в реальный ключ. Никаких дубликатов Epic.

---

## MCP инструменты, используемые навыком

| Операция | Инструмент |
|----------|------------|
| Создать задачу | `mcp-atlassian.jira_create_issue` |
| Пакетное создание | `mcp-atlassian.jira_batch_create_issues` |
| Поиск эпиков/задач | `mcp-atlassian.jira_search` |
| Компоненты проекта | `mcp-atlassian.jira_get_project_components` |
| Спринты доски | `mcp-atlassian.jira_get_sprints_from_board` |
| Поля создания | `mcp-atlassian.jira_get_create_fields` |
| Удаление задачи | `mcp-atlassian.jira_delete_issue` |
| Редактирование задачи | `mcp-atlassian.jira_edit_issue` |
| Получить задачу | `mcp-atlassian.jira_get_issue` |
| Привязка к Epic | `mcp-atlassian.jira_link_to_epic` |
| Создать связь задач | `mcp-atlassian.jira_create_issue_link` |

---

## Безопасность при удалении задач

**Правило:** Любое удаление задач через навык требует **предварительного подтверждения через сводную таблицу**.

### Процедура удаления:

1. **Формирование сводной таблицы** — агент собирает все задачи, подлежащие удалению, и выводит таблицу:

```
⚠️ Подтверждение удаления задач

Следующие задачи будут безвозвратно удалены из Jira:

| # | Ключ задачи | Название (Summary) | Тип | Ссылка |
|---|-------------|-------------------|-----|--------|
| 1 | PROJ-12345 | DRAFT: Инициатива | Epic | https://jira.example.com/browse/PROJ-12345 |
| 2 | PROJ-12346 | DRAFT: Бизнес требование | Task | https://jira.example.com/browse/PROJ-12346 |
| 3 | PROJ-12347 | DRAFT: Часть истории инициативы | Story | https://jira.example.com/browse/PROJ-12347 |
| 4 | PROJ-12348 | DRAFT: Задача на анализ | AnalysisTask | https://jira.example.com/browse/PROJ-12348 |
| 5 | PROJ-12349 | DRAFT: Задача на разработку | DevTask | https://jira.example.com/browse/PROJ-12349 |

Всего: 5 задач
```

2. **Интерактивное подтверждение** — агент вызывает `question()` с вариантами:

```
Вопрос: Удалить перечисленные 5 задач?
Опции:
  1. Да, удалить все — безвозвратно удалить все задачи из таблицы
  2. Нет, отменить — прервать удаление
  3. Исключить некоторые — выбрать номера для исключения (например: "1,3")
```

3. **Выполнение удаления** — только после явного подтверждения «Да, удалить все»:
   - Задачи удаляются по одной через `mcp-atlassian.jira_delete_issue`
   - Выводится отчёт: какие удалены успешно, какие с ошибкой

### Применяется к:
- Удаление задач, созданных через `draft full` / `draft bt-story` / `draft story-subtasks` (если пользователь просит откатить)
- Удаление одиночных задач по ключу
- Пакетное удаление по списку ключей

### Запрещено:
- Удалять задачи без показа сводной таблицы
- Удалять задачи без явного подтверждения пользователя
- Использовать `jira_batch_create_issues` или другие batch-методы для удаления (MCP не поддерживает batch delete)

---

## Редактирование задач (Edit Confirmation)

> **Доступ через меню:** при просмотре/поиске задачи добавляется опция «Редактировать» → запускает процесс редактирования с превью diff.

### Процесс редактирования

1. **Выбор задачи** — пользователь указывает ключ задачи (через поиск или меню «Просмотр задачи» → «Редактировать»)
2. **Загрузка текущего состояния** — `jira_get_issue(KEY)` для получения всех полей
3. **Интервью с дефолтами** — агент запрашивает новые значения, показывая текущие как дефолт (Enter = оставить как есть):
   - Summary
   - Description (Wiki + Кратко)
   - Component
   - Sprint
   - Labels
   - `timetracking_originalestimate`
   - Epic Link (для Story/BT/Task/Bug/Dev/DevOps/Security/Architecture) — с валидацией обязательности
4. **ПРЕВЬЮ DIFF + ПОДТВЕРЖДЕНИЕ** — вызов `renderDiffTable(before, after)` + `confirmAction()` с набором `edit`:
   - Таблица: Поле | Было | Станет
   - `question()` с вариантами: 💾 Сохранить изменения / ❌ Отменить / 📋 Показать JSON
5. **При подтверждении** — `jira_edit_issue` с обновлёнными полями
6. **Результат** — ключ задачи + ссылка на Jira + что изменилось

### Поддерживаемые поля для редактирования

| Поле | Тип | Валидация |
|------|-----|-----------|
| `summary` | string | Формат заголовка по типу |
| `description` | string | Wiki: + Кратко: для родительских типов |
| `components` | string[] | Из кэша компонентов |
| `sprint` | string | Из кэша спринтов |
| `labels` | string[] | Произвольные |
| `timetracking_originalestimate` | string | Jira duration format |
| `epicLink` | string | Обязателен для Story/BT/Task/Bug/Dev/DevOps/Security/Architecture |

### Особенности

- **Epic Link** — при редактировании можно изменить эпик или убрать (если тип позволяет). Для типов с обязательным Epic Link — нельзя убрать без смены типа.
- **timetracking_originalestimate** — можно обновить оценку времени, указав новое значение или `0` для сброса.
- **Subtasks** — редактирование подзадач происходит так же (parent не меняется).

---

## Улучшенное подтверждение удаления (Enhanced Delete Confirmation)

### Расширенная сводная таблица

Теперь таблица включает дополнительные колонки:

```
⚠️ Подтверждение удаления задач

Следующие задачи будут безвозвратно удалены из Jira:

| # | Ключ | Название (Summary) | Тип | Статус | Исполнитель | Подзадачи | Описание (preview) | Ссылка |
|---|------|-------------------|-----|--------|-------------|-----------|-------------------|--------|
| 1 | PROJ-12345 | DRAFT: Инициатива | Epic | To Do | — | 4 шт (PROJ-12346, -12347...) | Wiki: ... | 🔗 |
| 2 | PROJ-12346 | DRAFT: БТ | Task | In Progress | user@example.com | 0 | Wiki: ... | 🔗 |
| 3 | PROJ-12347 | DRAFT: История | Story | To Do | — | 2 шт (PROJ-12348, -12349) | Wiki: ... | 🔗 |

Всего: 3 задачи
```

**Новые колонки:**
- **Статус** — текущий статус задачи (To Do, In Progress, Done, etc.)
- **Исполнитель** — Assignee (email или «—» если не назначен)
- **Подзадачи** — количество + ключи первых 3-х (если есть)
- **Описание (preview)** — первые 80 символов описания

### Каскадное предупреждение

Если удаляемая задача имеет дочерние элементы (подзадачи, связанные Story/BT под Epic):

```
⚠️ ВНИМАНИЕ: Каскадное удаление!

Удаление Epic (PROJ-12345) приведёт к удалению:
  - 2 связанных Task (Business Requirement)
  - 1 Story
  - 6 подзадач (AnalysisTask, DevTask, TestingTask...)

Всего будет удалено: 10 задач (включая выбранные 3)

Продолжить?
```

### Вариант «Исключить некоторые» — чеклист

При выборе «⚙️ Исключить некоторые»:

```
Вопрос: Исключить задачи из удаления (введите номера через запятую, например: 1,3)

Текущий список:
  1. PROJ-12345 — Epic — DRAFT: Инициатива
  2. PROJ-12346 — Task — DRAFT: БТ
  3. PROJ-12347 — Story — DRAFT: История

Ваш выбор: _
```

После исключения — повторный показ таблицы с оставшимися задачами и запрос подтверждения.

### Реализация

Функция `loadIssueDetailsForDelete(keys: string[])`:
1. Для каждого ключа — `jira_get_issue(key, fields: 'summary,status,assignee,description,subtasks')`
2. Для Epic — поиск связанных Story/BT/Task через `jira_search` с `epicLink = KEY`
3. Формирует массив `IssueDetail[]` для рендера таблицы

---

## Лицензия

MIT
