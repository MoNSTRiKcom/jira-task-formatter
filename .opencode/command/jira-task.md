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

Создаёт Jira задачи с интерактивными подсказками, шаблонами и пакетным созданием через MCP Atlassian.

## Использование

```bash
/jira-task                    # Интерактивное меню с выбором типа задачи
/jira-task config             # Настройка project_key и board_id
/jira-task epic               # Быстрое создание Epic
/jira-task story              # Быстрое создание Story
/jira-task task               # Быстрое создание Task (BT)
/jira-task bug                # Быстрое создание Bug
/jira-task subtask            # Создание подзадачи (с выбором типа)
/jira-task draft full         # Полный черновик: Epic + BT + Story + Subtasks
/jira-task draft bt-story     # Epic есть → BT + Story
/jira-task draft story-subtasks # Story есть → Subtasks
/jira-task validate           # Валидация JSON
/jira-task preview            # Превью без создания
/jira-task refresh-cache      # Обновление кэша компонентов/эпиков/спринтов
```

## Описание команд

### Интерактивное меню (без аргументов)

Запускает меню выбора действия:

```
📋 Jira Task Formatter
======================
Project: PROJ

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

### Прямые команды

| Команда | Описание |
|---------|----------|
| `epic` | Создать Epic — цель проекта (2-3 слова) |
| `story` | Создать Story — задача пользователя (1-5 слов) |
| `task` | Создать Task (BT) — техническая задача `D: app - что` |
| `bug` | Создать Bug — дефект `F: что` (front) / `B: app - что` (back) |
| `subtask` | Создать подзадачу — выбор типа: DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect |
| `draft full` | Полная иерархия: Epic → BT → Story → AnalysisTask + DevTask |
| `draft bt-story` | Частичная: Epic есть → BT (если нет) + Story + Subtasks |
| `draft story-subtasks` | Частичная: Story есть → AnalysisTask + DevTask |
| `validate` | Валидация JSON из stdin или файла |
| `preview` | Превью Markdown/JSON без создания в Jira |
| `config` | Настройка/переконфигурация project_key и board_id |
| `refresh-cache` | Обновление кэша компонентов/эпиков/спринтов через MCP |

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

## Примеры

### Создание Story

```bash
/jira-task story
```

Интерактивный поток:
1. Выбор Epic из списка (через MCP поиск)
2. Ввод Summary: `Логин через email`
3. Ввод Description: Wiki URL + кратко
4. Выбор Component (из кэша/MCP)
5. Выбор Sprint (из кэша/MCP)
6. Превью Markdown + JSON
7. Подтверждение → Создание через MCP

### Полная иерархия (draft full)

```bash
/jira-task draft full
```

Создаёт 5 задач за один раз:
- Epic: `Авторизация пользователей`
- BT: `D: core - Инфраструктура`
- Story: `Логин через email`
- AnalysisTask: `Аналитика: разобраться с OAuth`
- DevTask: `D: реализовать логин через email`

Все подзадачи наследуют Component, Epic Link, Sprint от родителей.

## Требования

1. **MCP Atlassian** настроен в OpenCode
2. Доступ к проекту Jira
3. Node.js 18+ (для CLI скриптов)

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