# Jira Task Formatter Skill (Español)

### Descripción general

Una skill de OpenCode para crear issues de Jira con formato correcto, validación e integración MCP Atlassian. Soporta 10 tipos de issues, drafts jerárquicos (Epic → BT → Story → Subtasks) y creación en lote. Funciona directamente en el chat, sin consola separada ni scripts CLI.

### Características

- **10 Tipos de Issues**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Modo Interactivo**: Solicita campos requeridos con pistas de formato y autocompletado desde MCP
- **Validación**: Formato Summary, campos requeridos, existencia de componente/sprint/épico
- **Motor de Drafts**: Creación en lote de estructuras jerárquicas (completo, parcial)
- **Herencia**: Subtasks heredan component, epic link, sprint del padre
- **Salida**: JSON para API + Markdown para revisión
- **MCP Atlassian**: Todas las operaciones via herramientas `mcp-atlassian`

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

### Configuración

En la primera ejecución, la skill preguntará:

- `project_key` — La clave de tu proyecto Jira (ej. `PROJ`, `DEV`, `ACV2`)
- `board_id` — Opcional, para selección de sprints (encuentra en URL de Board Settings: `boardId=123`)

La configuración se guarda en `.jira-config.json` en la raíz del proyecto.

### Uso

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
| `/jira-task draft full` | Draft jerárquico completo (Epic → BT → Story → AnalysisTask + DevTask) |
| `/jira-task draft bt-story` | Draft BT + Story desde Epic existente |
| `/jira-task draft story-subtasks` | Draft Subtasks (AnalysisTask + DevTask) desde Story existente |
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

3 plantillas de drafts en `drafts/`:

- `full-draft.json`
- `partial-bt-story.json`
- `partial-story-subtasks.json`

### Traducciones

- [English](README.md)
- [Русский](README_RU.md)
- [中文](README_ZH.md)

### Licencia

MIT