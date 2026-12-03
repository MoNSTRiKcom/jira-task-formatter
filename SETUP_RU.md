# Jira Task Formatter — Руководство по установке MCP Atlassian

Полное руководство по настройке **MCP Atlassian** для работы навыка `jira-task-formatter` на macOS и Windows.

---

## 📋 Что такое MCP Atlassian?

**MCP (Model Context Protocol) Atlassian** — это сервер, который предоставляет OpenCode инструменты для работы с Jira через стандартный протокол MCP. Навык `jira-task-formatter` использует **только** инструменты `mcp-atlassian.jira_*` для всех операций с Jira.

### Инструменты, которые использует навык:

| Инструмент | Назначение |
|------------|------------|
| `jira_create_issue` | Создание одиночных задач (Epic, Story, Task, Bug, Sub-task) |
| `jira_batch_create_issues` | Пакетное создание (не используется для Sub-task) |
| `jira_search` | Поиск эпиков, задач, спринтов |
| `jira_get_project_components` | Получение компонентов проекта |
| `jira_get_sprints_from_board` | Получение спринтов доски |
| `jira_get_project_issue_types` | **Автозагрузка типов задач** из проекта (критично!) |
| `jira_get_create_fields` | Поля создания задач (для валидации) |
| `jira_delete_issue` | Удаление задач |
| `jira_link_to_epic` | Связывание с Epic (через customfield_10101) |
| `jira_create_issue_link` | Создание связей между задачами (Issue Links) |
| `jira_update_issue` | Обновление полей (Epic Link через customfield_10101) |

---

## 🍎 Установка на macOS

### Вариант 1: Через Homebrew (рекомендуено)

```bash
# 1. Установить Node.js (если нет)
brew install node@20
# или
brew install nvm && nvm install 20

# 2. Установить OpenCode
brew install opencode

# 3. Установить mcp-atlassian глобально
npm install -g mcp-atlassian

# 4. Проверить установку
mcp-atlassian --version
```

### Вариант 2: Через npx (без глобальной установки)

```bash
# OpenCode сам запустит MCP через npx при наличии конфига
# Не требует глобальной установки mcp-atlassian
```

### Настройка конфигурации MCP для OpenCode

Создайте/отредактируйте `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

### Генерация API Token для Jira Cloud

1. Зайдите в [Atlassian Account Settings → Security → API tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Нажмите **Create API token**
3. Дайте имя (например, "OpenCode MCP")
4. Скопируйте токен — он показывается **только один раз**
5. Вставьте в `JIRA_API_TOKEN` в конфиге выше

> ⚠️ Для **Jira Server/Data Center** используйте `JIRA_PERSONAL_ACCESS_TOKEN` вместо `JIRA_API_TOKEN`

---

## 🪟 Установка на Windows

### Вариант 1: Через PowerShell (рекомендуено)

```powershell
# 1. Установить Node.js
winget install OpenJS.NodeJS.LTS
# или скачайте с https://nodejs.org/

# 2. Перезапустить терминал, проверить
node --version
npm --version

# 3. Установить OpenCode
winget install OpenCode.OpenCode
# или через npm
npm install -g opencode

# 4. Установить mcp-atlassian
npm install -g mcp-atlassian

# 5. Проверить
mcp-atlassian --version
```

### Вариант 2: Через Chocolatey

```powershell
# Установить Node.js
choco install nodejs-lts

# Установить OpenCode (если есть в choco)
choco install opencode

# Установить mcp-atlassian
npm install -g mcp-atlassian
```

### Настройка конфигурации MCP для OpenCode (Windows)

Создайте/отредактируйте `%USERPROFILE%\.config\opencode\opencode.jsonc`:

```jsonc
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "mcp-atlassian"],
        "env": {
          "JIRA_URL": "https://your-domain.atlassian.net",
          "JIRA_EMAIL": "your-email@company.com",
          "JIRA_API_TOKEN": "your-api-token"
        }
      }
    }
  }
}
```

> 💡 **Путь к конфигу на Windows:** `%USERPROFILE%\.config\opencode\opencode.jsonc`
> Откройте в редакторе: `notepad %USERPROFILE%\.config\opencode\opencode.jsonc`

---

## ✅ Проверка работоспособности

### 1. Перезапустите OpenCode

После изменения `opencode.jsonc` **обязательно перезапустите OpenCode** (полностью закройте и откройте заново).

### 2. Проверьте, что MCP подключился

В чате OpenCode введите:
```
/jira-task
```

Должно появиться главное меню (3 пункта):
```
1. draft   - Создать черновик
2. task    - Создать задачу
3. config  - Настроить проект
```

### 3. Если MCP не найден — увидите предупреждение:

```
⚠️ MCP Atlassian не обнаружен.

Навык jira-task-formatter требует настроенный MCP Atlassian
для работы с Jira (создание задач, поиск эпиков, загрузка типов).

Настройте mcp-atlassian в OpenCode и повторите попытку.

Документация: https://github.com/atlassian/mcp-atlassian
```

### 4. Диагностика проблем

```bash
# Проверить, что mcp-atlassian запускается
npx -y mcp-atlassian --help

# Проверить переменные окружения
echo $JIRA_URL
echo $JIRA_EMAIL
# JIRA_API_TOKEN не выводите в консоль!

# Проверить конфиг OpenCode
cat ~/.config/opencode/opencode.jsonc
```

---

## 🔧 Установка самого навыка jira-task-formatter

### Через npx (рекомендуется)

```bash
# Глобально в ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install

# Или в конкретную папку
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install ~/.config/opencode/skills
```

### Вручную

```bash
# Скопировать папку навыка
cp -r jira-task-formatter ~/.config/opencode/skills/
```

### Перезапустите OpenCode после установки

---

## 🎯 Первая настройка проекта (через навык)

После установки навыка и MCP:

1. Запустите `/jira-task`
2. Выберите **3. config** → **Настроить проект**
3. Пройдёт 6-шаговый мастер:
   - **Project Key** — ключ проекта Jira (например, `AKDT`, `PROJ`, `DEV`)
   - **Board ID** — ID доски для спринтов (опционально, найдите в URL Board Settings)
   - **Language** — язык интерфейса (ru/en/zh/es/auto)
   - **Default Component** — компонент по умолчанию (опционально, свободный текст)
   - **Автозагрузка типов задач** — навык сам вызовет `jira_get_project_issue_types` и получит все типы
   - **Подтверждение** — сохранение в `.jira-config.json`

### Пример итогового конфига `.jira-config.json`:

```json
{
  "projectKey": "AKDT",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "ALOHA.KAPTOXA",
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

---

## 📚 Проверка соответствия документации реализации

Используйте этот чек-лист для верификации, что README/SKILL.md соответствуют коду в `main`:

### ✅ Чек-лист верификации

| # | Документированная фича | Файл для проверки | Статус |
|---|------------------------|-------------------|--------|
| 1 | Главное меню: 3 пункта (draft, task, config) | `SKILL.md` стр. ~50, `.opencode/command/jira-task.md` | ✅ |
| 2 | Подменю draft: 4 пункта (epic, story, full, bt-story) | `SKILL.md` стр. ~55, `.opencode/command/jira-task.md` | ✅ |
| 3 | Draft full: Epic → BT → Story → 2 Subtasks | `SKILL.md` стр. ~60, `drafts/full-draft.json` | ✅ |
| 4 | Draft bt-story: BT + Story под Epic + 2 Subtasks | `SKILL.md` стр. ~65, `drafts/bt-story-draft.json` | ✅ |
| 5 | Подзадачи через `additional_fields` JSON | `SKILL.md` стр. 292, 423-430, `.opencode/command/jira-task.md` | ✅ |
| 6 | Epic Link через `customfield_10101` + `jira_update_issue` | `SKILL.md` стр. 468, `.opencode/command/jira-task.md` | ✅ |
| 7 | Issue Link "Родитель-потомок" (10401) | `SKILL.md` стр. 471, `drafts/*.json` links | ✅ |
| 8 | Автозагрузка типов через `jira_get_project_issue_types` | `SKILL.md` стр. 84-90, `config/schema.json` | ✅ |
| 9 | Конфиг v2 с `issueTypes.parent/subtask` | `config/schema.json`, `SKILL.md` | ✅ |
| 10 | 6-шаговая конфигурация | `SKILL.md` стр. 69-120 | ✅ |
| 11 | Удаление с таблицей + подтверждением | `SKILL.md` стр. 540-555 | ✅ |
| 12 | Кэш компонентов/эпиков/спринтов + refresh-cache | `SKILL.md` стр. 347, 491 | ✅ |
| 13 | Валидация Summary форматов | `SKILL.md` стр. 351-365 | ✅ |
| 14 | Preview режим (JSON + Markdown) | `SKILL.md` стр. 401, `.opencode/command/jira-task.md` | ✅ |
| 14 | Команды: epic, story, task, bug, subtask, draft, config, validate, preview, refresh-cache | `.opencode/command/jira-task.json` | ✅ |

### Команды для верификации

```bash
# 1. Проверить версию пакета
npm view @aloha_kaptoxa/jira-task-formatter@2.0.1

# 2. Проверить SKILL.md на соответствие реализации
grep -n "draft full\|draft bt-story\|additional_fields\|customfield_10101\|Родитель-потомок" SKILL.md

# 3. Проверить drafts/
cat drafts/full-draft.json | jq '.hierarchy[].issueType'
cat drafts/bt-story-draft.json | jq '.hierarchy[].issueType'

# 4. Проверить config schema
cat config/schema.json | jq '.properties.issueTypes'

# 5. Проверить command definition
cat .opencode/command/jira-task.json | jq '.arguments'
```

---

## 🚨 Частые проблемы и решения

| Проблема | Решение |
|----------|---------|
| `MCP Atlassian не обнаружен` | Проверьте `opencode.jsonc`, перезапустите OpenCode |
| `JIRA_API_TOKEN` не работает | Убедитесь, что токен создан для правильного аккаунта, нет лишних пробелов |
| `401 Unauthorized` | Проверьте `JIRA_EMAIL` и `JIRA_API_TOKEN`, для Server используйте PAT |
| `403 Forbidden` | У токена нет прав — проверьте разрешения в Jira (Browse Projects, Create Issues) |
| Типы задач не загружаются | Проверьте доступ к проекту, вызовите `jira_get_project_issue_types` вручную |
| Подзадачи не создаются | Убедитесь, что `issue_type` = точное название из `issueTypes.subtask` (локализованное) |
| Epic Link не ставится | Используйте `jira_update_issue` с `customfield_10101`, а не параметр `epic_link` |

---

## 📦 Полезные ссылки

- **MCP Atlassian репозиторий**: https://github.com/atlassian/mcp-atlassian
- **OpenCode документация**: https://opencode.ai
- **Jira REST API**: https://developer.atlassian.com/cloud/jira/platform/rest/v3/
- **Навык в npm**: https://www.npmjs.com/package/@aloha_kaptoxa/jira-task-formatter
- **GitHub репозиторий**: https://github.com/MoNSTRiKcom/jira-task-formatter

---

## 📝 История версий

| Версия | Дата | Изменения |
|--------|------|-----------|
| 2.0.1 | 2024-12-03 | Обязательный Epic Link для Story/BT, SETUP.md, Windows install |
| 2.0.0 | 2024-12-03 | Редизайн: меню 3 пункта, draft 4 режима, автозагрузка типов, подзадачи через MCP, Epic Link fix |
| 1.x | — | Предыдущие версии |

---

> **Примечание:** Этот файл `SETUP_RU.md` создан для пользователей, устанавливающих навык впервые. Он описывает полный путь: от установки MCP Atlassian до первой рабочей конфигурации проекта.