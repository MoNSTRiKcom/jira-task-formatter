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

# /жирос — Jira Task Formatter

Создаёт Jira задачи с интерактивными подсказками, шаблонами и пакетным созданием через MCP Atlassian. Работает прямо в чате OpenCode — без отдельной консоли и CLI-скриптов.

## Использование

```bash
/жирос                    # Интерактивное меню с выбором типа задачи
/жиロス config            # Настройка project_key и board_id
/жиロス epic              # Быстрое создание Epic
/жиロス story             # Быстрое создание Story
/жиロス task              # Быстрое создание Task (BT)
/жиロス bug               # Быстрое создание Bug
/жиロス subtask           # Создание подзадачи (с выбором типа)
/жиロス draft full        # Полный черновик: Epic + BT + Story + Subtasks
/жиロス draft bt-story    # Epic есть → BT + Story
/жиロス draft story-subtasks # Story есть → Subtasks
/жиロス validate          # Валидация JSON
/жиロス preview           # Превью без создания
/жиロス refresh-cache     # Обновление кэша компонентов/эпиков/спринтов
```

## Проверка MCP Atlassian

При первом запуске навык проверяет, доступны ли инструменты `mcp-atlassian.jira_*`. Если MCP не настроен — выводит предупреждение и работает только в режиме превью.

## Интерактивное меню (без аргументов)

Запускает меню выбора действия:

```
📋 Jira Task Formatter (Жирос)
==============================
Project: <project_key>

Команды:
  1. epic           - Создать Epic
  2. story          - Создать Story
  3. task           - Создать Task (BT)
  4. bug            - Создать Bug
  5. subtask        - Создать подзадачу (выбор типа)
  6. draft full     - Полный черновик (Epic + BT + Story + Subtasks)
  7. draft bt-story - Epic есть → BT + Story
  8. draft story-subtasks - Story есть → Subtasks
  9. validate       - Валидация JSON
  10. preview       - Превью без создания
  11. config        - Переконфигурация
  12. refresh-cache - Обновить кэш
  0. Exit

Выберите действие:
```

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

При первом запуске создаётся `.jira-config.json` в корне проекта:

```json
{
  "projectKey": "PROJ",
  "boardId": "123",
  "cachedComponents": [{"name": "backend", "id": "10001"}],
  "cachedEpics": [{"key": "PROJ-100", "summary": "Auth"}],
  "cachedSprints": [{"id": 123, "name": "Sprint 23", "state": "active"}]
}
```

## Лицензия

MIT