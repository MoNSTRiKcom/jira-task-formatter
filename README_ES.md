# Jira Task Formatter Skill (Español)

### Descripción general

Una skill de OpenCode para **automatización de tareas en Jira** con formato correcto, validación e integración MCP Atlassian. Soporta 10 tipos de issues, **drafts jerárquicos** (Epic → BT → Story → Subtasks) y **creación en lote de subtareas**. Funciona directamente en el chat, **sin consola separada ni scripts CLI**.

### Por qué jira-task-formatter

| Problema | Solución |
|---|---|
| Creación manual de tickets consume tiempo de desarrollo | **Jira task automation** directo en el chat del AI assistant |
| El equipo no tiene plantillas unificadas | **10 tipos de issues** con validación: Epic, Story, Bug, Task, Subtask, Analysis, Design, Dev, Testing, Defect |
| Epic → Story → Subtask jerárquico es complejo | **Drafts jerárquicos** en un comando: `/jira-task draft full` |
| Atlassian CLI oficial es excesivo para rutina diaria | **Alternativa ligera** — skills nativas para OpenCode, Claude Code, Cursor |
| Scripts Python caseros y GitHub Actions requieren mantenimiento | **Sin base de código** — configuración via diálogo en chat, funciona via MCP Atlassian |

> **Comparación:** A diferencia de `go-jira`, `atlassian-cli`, scripts propios o Zapier/Make — jira-task-formatter funciona **dentro de tu AI assistant**, usa **MCP Atlassian** para conexión segura a Jira y no requiere infraestructura CI/CD separada.

### Características

- **10 Tipos de Issues**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Modo Interactivo**: Solicita campos requeridos con pistas de formato y autocompletado desde MCP
- **Validación**: Formato Summary, campos requeridos, existencia de componente/sprint/épico
- **Motor de Drafts**: Creación en lote de estructuras jerárquicas (completo, parcial)
- **Herencia**: Subtasks heredan component, epic link, sprint del padre
- **Salida**: JSON para API + Markdown para revisión
- **MCP Atlassian**: Todas las operaciones via herramientas `mcp-atlassian`
- **6 AI Agents**: OpenCode, Claude Code, Cursor, Hermes, Codex, **Antigravity**

### Verificación de MCP Atlassian

En la primera ejecución de `/jira-task`, la skill verifica que las herramientas `mcp-atlassian.jira_*` estén disponibles. Si MCP no está configurado, muestra una advertencia y funciona solo en modo vista previa (JSON/Markdown) sin crear issues en Jira.

### Requisitos previos

1. OpenCode con MCP Atlassian configurado
2. Acceso a proyecto Jira

### Instalación

#### Opción 1: NPX (recomendada)

```bash
# Instalación global en ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# Con directorio de destino específico
npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skills
```

#### Desinstalar

```bash
# Específico agente
npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=cursor

# Por defecto — todos los agentes (incluyendo Antigravity)
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Opción 2: Copia manual

```bash
# Instalación global (recomendada)
cp -r jira-task-formatter ~/.config/opencode/skills/

# Instalación local en proyecto
cp -r jira-task-formatter .opencode/skill/
```

Reiniciar OpenCode después de la instalación.

### Configuración (interactiva, en el chat)

En la primera ejecución de `/jira-task`, el agente verifica `.jira-config.json` en la raíz del proyecto:

- **El archivo no existe** — se inicia la configuración completa paso a paso mediante diálogo en el chat.
- **El archivo existe y tiene `projectKey`** — se omite la configuración.
- **Reconfiguración completa** — `/jira-task config`.

### Pasos de configuración:

1. **Idioma de la interfaz** — selección: Español / English / Русский / 中文 / Auto (según idioma del chat)
2. **Proyecto Jira** — ingreso de la clave del proyecto (PROJ, DEV, ACV2...), verificación vía MCP
3. **Board ID** (opcional) — para acceso a sprints, se obtiene de la URL del board
4. **Tipos de issues** — **carga automática desde Jira** vía `jira_get_project_issue_types`:
   - El agente llama automáticamente a MCP y obtiene **todos** los tipos de issues del proyecto
   - Clasifica por campo `subtask`: `false` → tipos padre, `true` → subtasks
   - Muestra lista completa para confirmación (Enter = OK, "нет" = ingreso manual)
   - En config se guardan los **nombres exactos de Jira** (cualquier idioma)
5. **Componente por defecto** (opcional) — texto libre, se añade automáticamente a los issues creados
6. **Caché** — se carga automáticamente en segundo plano (componentes, épicos, sprints)

### Estructura de `.jira-config.json` (ejemplo con nombres en ruso):

```json
{
  "projectKey": "AKDT",
  "boardId": "1492",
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

**Característica clave:** los tipos de issues se cargan **automáticamente** desde tu proyecto Jira vía `jira_get_project_issue_types` — sin hardcodeo. Todos los tipos personalizados se detectan automáticamente. En config se guardan los **nombres exactos de Jira** (cualquier idioma).

### Uso

**Slash-comando `/jira-task`** — punto único de entrada para todo trabajo con Jira:

Comando: `/jira-task`

#### Menú interactivo (sin argumentos)

Ejecuta `/jira-task` sin argumentos para el menú principal. Se te pedirá:

1. Tipo de issue (selecciona de 10 tipos)
2. Campos requeridos (Summary, Description, etc.)
3. Campos opcionales (Components, Sprint, Labels, etc.)
4. Revisar JSON + Markdown generados
5. Confirmar para crear vía MCP Atlassian

#### Comandos rápidos

| Comando | Descripción |
|---------|-------------|
| `/jira-task` | Menú interactivo principal |
| `/jira-task config` | Configurar/reconfigurar proyecto |
| `/jira-task epic` | Crear Epic rápidamente |
| `/jira-task story` | Crear Story rápidamente |
| `/jira-task task` | Crear Task (BT) rápidamente |
| `/jira-task bug` | Crear Bug rápidamente |
| `/jira-task subtask` | Crear SubTask (selección de tipo) |
| `/jira-task draft epic` | Crear Epic de borrador |
| `/jira-task draft story` | Crear Story bajo Epic existente |
| `/jira-task draft full` | Borrador completo: Epic → BT → Story → Subtareas (Análisis + Desarrollo)  — **creación en lote de subtareas** |
| `/jira-task draft bt-story` | BT + Story bajo Epic existente + Subtareas |
| `/jira-task subtask` | Crear SubTask (selección de tipo) (**bulk subtasks**) |
| `/jira-task validate` | Validar JSON de issue |
| `/jira-task preview` | Vista previa sin crear en Jira |
| `/jira-task refresh-cache` | Actualizar caché de componentes/épicos/sprints |

### Formatos de Summary (obligatorios)

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| **Epic** | 2–3 palabras, objetivo de la iniciativa | `Авторизация пользователей` |
| **Story** | 1–5 palabras, tarea descompuesta | `Логин через email` |
| **Task (BT)** | `D: {app} - {what}` o `D: {what}` | `D: core - настроить деплой` |
| **Bug** | `F: {what}` (front) / `B: {app} - {what}` (back) | `F: кнопка не нажимается` |
| **DevTask** | `D: {what}` | `D: добавить валидацию email` |
| **AnalysisTask** | `Аналитика` o `Аналитика: {what}` | `Аналитика: производительность БД` |
| **SubTask** | 1–6 palabras, responde "¿Qué hacer?" | `Написать юнит-тесты` |
| **TestingTask** | Formato libre, ¿qué probar? | `Проверить регресс авторизации` |
| **DesignTask** | Formato libre, ¿qué diseñar? | `Сделать макет экрана логина` |
| **Defect** | Formato libre, ¿qué corregir? | `Исправить отступы на мобильном` |

### Plantilla de descripción (para tipos padre: Epic, Story, Task, Bug)

```
Wiki: {wikiUrl}

Кратко: {brief}
```

### Salida

Cada comando produce:

- **JSON** — Listo para `mcp-atlassian.jira_create_issue` o `mcp-atlassian.jira_batch_create_issues`
- **Markdown** — Formato legible para revisión

### Plantillas

10 plantillas de issues en `templates/`:

- `epic.json`, `story.json`, `task.json`, `bug.json`
- `devtask.json`, `analysistask.json`, `subtask.json`
- `testingtask.json`, `designtask.json`, `defect.json`

2 plantillas de drafts en `drafts/`:

- `full-draft.json` — borrador completo (Epic → BT → Story → Subtareas)
- `bt-story-draft.json` — BT + Story bajo Epic existente + Subtareas

### Traducciones

- [English](README.md)
- [Русский](README_RU.md)
- [中文](README_ZH.md)

### Licencia

MIT