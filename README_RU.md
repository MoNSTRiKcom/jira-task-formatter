# Jira Task Formatter Skill (Русский)

### Обзор

OpenCode-skill (**навык**) для **автоматизации создания задач в Jira** с правильным форматированием, валидацией и интеграцией через **MCP Atlassian**. Поддерживает 10 типов задач, **иерархические черновики** (Epic → BT → Story → Subtasks) и **пакетное создание подзадач**. Работает прямо в чате — **никакой отдельной консоли и CLI-скриптов** не нужно. Поддерживает **6 AI-агентов**: OpenCode, Claude Code, Cursor, Hermes, Codex, **Antigravity**.

### Зачем jira-task-formatter

| Проблема | Решение |
|---|---|
| Ручное копирование тикетов съедает время разработки | **Jira task automation** прямо в чате AI-ассистента |
| В команде нет единых шаблонов | **10 типов задач** с валидацией: Epic, Story, Bug, Task, Subtask, Analysis, Design, Dev, Testing, Defect |
| Сложно создавать иерархию Epic → Story → Subtask | **Иерархические черновики** одной командой: `/jira-task draft full` |
| Официальный Atlassian CLI избыточен для рутины | **Лёгкая альтернатива** — нативные скиллы для OpenCode, Claude Code, Cursor |
| Самописные Python-скрипты и GitHub Actions требуют поддержки | **Нет кодовой базы** — настройка через диалог в чате, работает через MCP Atlassian |

> **Сравнение:** в отличие от `go-jira`, `atlassian-cli`, самописных скриптов или Zapier/Make — jira-task-formatter работает **внутри вашего AI-ассистента**, использует **MCP Atlassian** для безопасной связи с Jira и не требует отдельной CI/CD инфраструктуры.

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

### Универсальная установка

Установщик автоматически определяет установленные агенты и предлагает выбор.

#### Через npx (рекомендуется)

```bash
# Интерактивный режим — авто-детект агентов + выбор
npx @aloha_kaptoxa/jira-task-formatter install

# Конкретный агент
npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode

# Во все обнаруженные агенты сразу
npx @aloha_kaptoxa/jira-task-formatter install --agent=all

# С кастомной директорией
npx @aloha_kaptoxa/jira-task-formatter install --agent=cursor --dir=~/.cursor/rules
```

#### Поддерживаемые агенты

| Агент | Куда ставится | Формат |
|-------|---------------|--------|
| **OpenCode** | `~/.config/opencode/skills/jira-task-formatter/` | Нативный скилл |
| **Claude Code** | `~/.claude/agents/jira-task.md` + `~/.claude/commands/jira-task.md` | Agent + Command |
| **Cursor** | `~/.cursor/rules/jira-task.mdc` + поддержка | `.mdc` правило |
| **Hermes** | `~/.hermes/skills/jira-task-formatter/` | Нативный скилл |
| **Codex** | `~/.codex/skills/jira-task-formatter/` + `codex-manifest.json` | Нативный скилл + манифест |
| **Antigravity** | `~/.gemini/config/skills/jira-task-formatter/` | Нативный скилл |

#### Удаление

```bash
# Интерактивный или конкретный агент
npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=cursor

# По умолчанию — все агенты (включая Antigravity)
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Список обнаруженных агентов

```bash
npx @aloha_kaptoxa/jira-task-formatter list
```

#### Вручную (только OpenCode)

```bash
# Глобальная установка (рекомендуется)
cp -r jira-task-formatter ~/.config/opencode/skills/

# Локальная установка в проекте
cp -r jira-task-formatter .opencode/skill/
```

Перезапустите ваш AI-агент после установки.

### Конфигурация (интерактивная, в чате)

При первом запуске `/jira-task` агент проверяет `.jira-config.json` в корне проекта:

- **Файл не существует** — запускается полная пошаговая настройка через диалог в чате.
- **Файл существует и заполнен `projectKey`** — настройка пропускается.
- **Полная перенастройка** — `/jira-task config`.

### Шаги настройки:

1. **Язык интерфейса** — выбор: Русский / English / 中文 / Español / Авто (по чату)
2. **Проект Jira** — ввод ключа проекта (PROJ, DEV, ACV2...), проверка через MCP
3. **Board ID** (опционально) — для доступа к спринтам, берётся из URL доски
4. **Типы задач** — **автоматическая загрузка из Jira** через `jira_get_project_issue_types`:
   - Агент сам вызывает MCP и получает **все** типы задач проекта
   - Разделяет по полю `subtask`: `false` → родительские, `true` → подзадачи
   - Показывает полный список для подтверждения (Enter = ок, "нет" = ручной ввод)
   - В конфиг сохраняются **оригинальные названия из Jira** (на любом языке)
5. **Компонент по умолчанию** (опционально) — свободный ввод, авто-добавляется в задачи
6. **Кэш** — загружается автоматически в фоне (компоненты, эпики, спринты)

### Структура `.jira-config.json` (пример для проекта с русскими названиями):

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "Backend",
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

**Ключевая особенность:** типы задач загружаются **автоматически** из вашего Jira проекта через `jira_get_project_issue_types` — никаких хардкодов. Все кастомные типы задач подхватываются автоматически. В конфиг сохраняются **точные названия из Jira** (любой язык).

### Использование

**Slash-команда `/jira-task`** — единая точка входа для всей работы с Jira:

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
| `/jira-task draft epic` | Создать драфтовый Epic |
| `/jira-task draft story` | Создать Историю под существующим Epic |
| `/jira-task draft full` | Полный черновик: Epic → BT → Story → Подзадачи (Анализ + Разработка) — **массовое создание подзадач** |
| `/jira-task draft bt-story` | BT + Story под существующим Epic + Подзадачи |
| `/jira-task validate` | Валидация JSON задачи |
| `/jira-task preview` | Превью без создания в Jira |
| `/jira-task refresh-cache` | Обновить кэш компонентов/эпиков/спринтов |
| `/jira-task estimate` | Установить/показать оценку времени (`timetracking_originalestimate`) |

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
| `draft epic` | Драйфовый Epic | Epic |
| `draft story` | История под Epic | Story (с epicLink на указанный Epic) |
| `draft full` | Полный черновик | Epic → BT → Story → Подзадачи (Анализ + Разработка) |
| `draft bt-story` | BT + Story под Epic | BT + Story + Issue Link + Подзадачи (Анализ + Разработка) |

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

2 шаблона черновиков в `drafts/`:
- `full-draft.json` — полный черновик (Epic → BT → Story → Подзадачи)
- `bt-story-draft.json` — BT + Story под существующим Epic + Подзадачи

### Переводы

- [English](README.md)
- [中文](README_ZH.md)
- [Español](README_ES.md)

### Лицензия

MIT