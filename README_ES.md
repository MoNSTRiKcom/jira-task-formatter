# Jira Task Formatter Skill (Español)

### Descripción general

Una skill de OpenCode para crear issues de Jira con formato correcto, validación e integración MCP Atlassian. Soporta 10 tipos de issues, drafts jerárquicos (Epic → BT → Story → Subtasks) y creación en lote.

### Características

- **10 Tipos de Issues**: Epic, Story, Task (BT), Bug, DevTask, AnalysisTask, SubTask, TestingTask, DesignTask, Defect
- **Modo Interactivo**: Solicita campos requeridos con pistas de formato y autocompletado desde MCP
- **Validación**: Formato Summary, campos requeridos, existencia de componente/sprint
- **Motor de Drafts**: Creación en lote de estructuras jerárquicas (completo, parcial)
- **Herencia**: Subtasks heredan component, epic link, sprint del padre
- **Salida**: JSON para API + Markdown para revisión
- **MCP Atlassian**: Todas las operaciones via herramientas `mcp-atlassian`

### Requisitos previos

1. OpenCode con MCP Atlassian configurado
2. Acceso a proyecto Jira
3. Node.js 18+ (para scripts de validación)

### Instalación

#### Opción 1: NPX desde GitHub (recomendada, siempre la última versión)

```bash
# Instalación global en ~/.config/opencode/skills/
npx github:MoNSTRiKcom/jira-task-formatter install

# Instalación local en proyecto en .opencode/skill/
npx github:MoNSTRiKcom/jira-task-formatter install .opencode/skill

# Desinstalar
npx github:MoNSTRiKcom/jira-task-formatter uninstall
```

#### Opción 2: NPX desde npm (después de publicar)

```bash
# Instalación global en ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter install

# Instalación локальная в проекте в .opencode/skill/
npx @aloha_kaptoxa/jira-task-formatter install .opencode/skill

# Desinstalar
npx @aloha_kaptoxa/jira-task-formatter uninstall
```

#### Opción 3: Copia manual

```bash
# Instalación global (recomendada)
cp -r jira-task-formatter ~/.config/opencode/skills/

# Instalación local en proyecto
cp -r jira-task-formatter .opencode/skill/
```

### Configuración

En la primera ejecución, la skill preguntará:

- `project_key` — La clave de tu proyecto Jira (ej. `PROJ`, `DEV`, `ACV2`)
- `board_id` — Opcional, para selección de sprints (encuentra en URL de Board Settings: `boardId=123`)

La configuración se guarda en `.jira-config.json` en la raíz del proyecto.

### Uso

#### Comandos Slash

| Comando | Descripción |
|---------|-------------|
| `/jira-task` | Menú principal — crear issue individual |
| `/jira-task config` | Configurar/reconfigurar skill |
| `/jira-task epic` | Crear Epic rápidamente |
| `/jira-task story` | Crear Story rápidamente |
| `/jira-task task` | Crear Task (BT) rápidamente |
| `/jira-task bug` | Crear Bug rápidamente |
| `/jira-task devtask` | Crear DevTask rápidamente |
| `/jira-task analtask` | Crear AnalysisTask rápidamente |
| `/jira-task subtask` | Crear SubTask rápidamente |
| `/jira-task testtask` | Crear TestingTask rápidamente |
| `/jira-task designtask` | Crear DesignTask rápidamente |
| `/jira-task defect` | Crear Defect rápidamente |
| `/jira-task draft full` | Crear jerarquía completa Epic→BT→Story→Subtasks |
| `/jira-task draft bt-story` | Crear BT+Story desde Epic |
| `/jira-task draft story-subtasks` | Crear Subtasks desde Story |

#### Modo Interactivo

Ejecuta `/jira-task` sin argumentos para el menú principal. Se te pedirá:

1. Tipo de issue (selecciona de 10 tipos)
2. Campos requeridos (Summary, Description, etc.)
3. Campos opcionales (Components, Sprint, Labels, etc.)
4. Revisar JSON + Markdown generados
5. Confirmar para crear via MCP Atlassian

#### Salida

Cada comando produce:

- **JSON** — Listo para `jira_create_issue` o `jira_batch_create_issues`
- **Markdown** — Formato legible para revisión

### Motor de Drafts

Tres modos de drafts jerárquicos:

| Modo | Descripción | Placeholders |
|------|-------------|--------------|
| `full` | Epic → BT → Story → Subtasks | `{{EPIC_KEY}}`, `{{STORY_KEY}}` |
| `bt-story` | BT + Story desde Epic | `{{EPIC_KEY}}` |
| `story-subtasks` | Subtasks desde Story | `{{STORY_KEY}}` |

Los placeholders se resuelven durante la creación en lote.

### Herencia

Las Subtasks heredan automáticamente del padre:

- Components
- Epic Link
- Sprint
- Labels (combinados)

### Plantillas

10 plantillas de issues en `templates/`:
- `epic.md`, `story.md`, `task.md`, `bug.md`
- `devtask.md`, `analysistask.md`, `subtask.md`
- `testingtask.md`, `designtask.md`, `defect.md`

Plantillas de drafts en `drafts/`:
- `full-hierarchy.md`
- `bt-story-from-epic.md`
- `subtasks-from-story.md`

### Traducciones

- [English](README.md)
- [Русский](README_RU.md)
- [中文](README_ZH.md)

### Licencia

MIT