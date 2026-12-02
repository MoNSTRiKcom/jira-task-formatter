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

## Конфигурация

При первом запуске `/jira-task` агент спросит `project_key` и опционально `board_id`, сохранит в `.jira-config.json`.

## Подробнее

См. `SKILL.md` — полное описание команд, форматов заголовков, черновиков и валидации.

Лицензия: MIT