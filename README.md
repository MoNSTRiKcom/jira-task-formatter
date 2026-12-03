# Jira Task Formatter

OpenCode-навык для создания задач в Jira через **MCP Atlassian**. Команды запускаются в чате, без отдельной консоли и CLI-скриптов.

## Установка

### Через npx (рекомендуется)

```bash
npx @aloha_kaptoxa/jira-task-formatter install
```

Или с указанием целевой директории:

```bash
npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skills
```

### Удаление

```bash
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

### Вручную

Скопируйте папку навыка в директорию навыков OpenCode:

```bash
cp -r jira-task-formatter ~/.config/opencode/skills/
```

Или локально для проекта:

```bash
cp -r jira-task-formatter .opencode/skill/
```

Перезапустите OpenCode.

## Команда

```
/jira-task — интерактивное меню (Epic, Story, Task, Bug, подзадача, черновики, конфиг, кэш)
```

## Требования

- OpenCode с настроенным **MCP Atlassian** (`mcp-atlassian.jira_*`).
- Доступ к проекту Jira.
- При отсутствии MCP навык предупредит и будет работать только в режиме превью.

## Конфигурация (интерактивная, в чате)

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

## Подробнее

См. `SKILL.md` — полное описание команд, форматов заголовков, черновиков и валидации.

Лицензия: MIT