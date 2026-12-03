# Jira Task Formatter — Guía de instalación de MCP Atlassian

Guía completa para configurar **MCP Atlassian** para la skill `jira-task-formatter` en macOS y Windows.

---

## 📋 ¿Qué es MCP Atlassian?

**MCP (Model Context Protocol) Atlassian** es un servidor que proporciona a OpenCode herramientas para trabajar con Jira a través del protocolo estándar MCP. La skill `jira-task-formatter` usa **solo** herramientas `mcp-atlassian.jira_*` para todas las operaciones con Jira.

### Herramientas que usa la skill:

| Herramienta | Propósito |
|-------------|-----------|
| `jira_create_issue` | Crear tareas individuales (Epic, Story, Task, Bug, Sub-task) |
| `jira_batch_create_issues` | Creación en lote (no se usa para Sub-task) |
| `jira_search` | Buscar épicas, tareas, sprints |
| `jira_get_project_components` | Obtener componentes del proyecto |
| `jira_get_sprints_from_board` | Obtener sprints del tablero |
| `jira_get_project_issue_types` | **Carga automática de tipos de issues** del proyecto (¡crítico!) |
| `jira_get_create_fields` | Campos de creación (para validación) |
| `jira_delete_issue` | Eliminar tasks |
| `jira_link_to_epic` | Vincular con Epic (via customfield_10101) |
| `jira_create_issue_link` | Crear enlaces entre issues |
| `jira_update_issue` | Actualizar campos (Epic Link via customfield_10101) |

---

## 🍎 Instalación en macOS

### Opción 1: Homebrew (recomendado)

```bash
# 1. Instalar Node.js (si no está)
brew install node@20
# o
brew install nvm && nvm install 20

# 2. Instalar OpenCode
brew install opencode

# 3. Instalar mcp-atlassian globalmente
npm install -g mcp-atlassian

# 4. Verificar
mcp-atlassian --version
```

### Opción 2: npx (sin instalación global)

```bash
# OpenCode lanza MCP vía npx si hay config
# No requiere instalación global de mcp-atlassian
```

### Configurar MCP en OpenCode

Crear/editar `~/.config/opencode/opencode.jsonc`:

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

### Generar API Token para Jira Cloud

1. Ir a [Atlassian Account Settings → Security → API tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click **Create API token**
3. Nombre (ej. "OpenCode MCP")
4. Copiar token — **solo se muestra una vez**
5. Pegar en `JIRA_API_TOKEN` arriba

> ⚠️ Para **Jira Server/Data Center** usar `JIRA_PERSONAL_ACCESS_TOKEN` en vez de `JIRA_API_TOKEN`

---

## 🪟 Instalación en Windows

### Opción 1: PowerShell (recomendado)

```powershell
# 1. Instalar Node.js
winget install OpenJS.NodeJS.LTS
# o descargar de https://nodejs.org/

# 2. Reiniciar terminal y verificar
node --version
npm --version

# 3. Instalar OpenCode
winget install OpenCode.OpenCode
# o via npm
npm install -g opencode

# 4. Instalar mcp-atlassian
npm install -g mcp-atlassian

# 5. Verificar
mcp-atlassian --version
```

### Opción 2: Chocolatey

```powershell
# Instalar Node.js
choco install nodejs-lts

# Instalar OpenCode (si está en choco)
choco install opencode

# Instalar mcp-atlassian
npm install -g mcp-atlassian
```

### Configurar MCP en OpenCode (Windows)

Crear/editar `%USERPROFILE%\.config\opencode\opencode.jsonc`:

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

> 💡 **Ruta config en Windows:** `%USERPROFILE%\.config\opencode\opencode.jsonc`
> Editar: `notepad %USERPROFILE%\.config\opencode\opencode.jsonc`

---

## ✅ Verificar funcionamiento

### 1. Reiniciar OpenCode

Tras cambiar `opencode.jsonc` **reiniciar completamente OpenCode** (cerrar y abrir).

### 2. Verificar conexión MCP

En chat OpenCode:
```
/jira-task
```

Debe mostrar menú principal (3 opciones):
```
1. draft   - Crear borrador
2. task    - Crear task
3. config  - Configurar proyecto
```

### 3. Si MCP no encontrado — verás aviso:

```
⚠️ MCP Atlassian no detectado.

La skill jira-task-formatter requiere MCP Atlassian configurado
para trabajar con Jira (crear tasks, buscar épicas, cargar tipos).

Configura mcp-atlassian en OpenCode e inténtalo de nuevo.

Docs: https://github.com/atlassian/mcp-atlassian
```

### 4. Diagnóstico

```bash
# Verificar que mcp-atlassian arranca
npx -y mcp-atlassian --help

# Ver variables de entorno
echo $JIRA_URL
echo $JIRA_EMAIL
# ¡NO imprimir JIRA_API_TOKEN!

# Ver config OpenCode
cat ~/.config/opencode/opencode.jsonc
```

---

## 🔧 Instalar la skill jira-task-formatter

### Via npx (recomendado)

```bash
# Global en ~/.config/opencode/skills/
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install

# O en carpeta específica
npx @aloha_kaptoxa/jira-task-formatter@2.0.1 install ~/.config/opencode/skills
```

### Manual

```bash
# Copiar carpeta skill
cp -r jira-task-formatter ~/.config/opencode/skills/
```

### Reiniciar OpenCode tras instalar

---

## 🎯 Primera configuración de proyecto (via skill)

Tras instalar skill y MCP:

1. Ejecutar `/jira-task`
2. Elegir **3. config** → **Configurar proyecto**
3. Asistente de 6 pasos:
   - **Project Key** — clave proyecto Jira (ej. `DTRND`, `PROJ`, `DEV`)
   - **Board ID** — ID tablero para sprints (opcional, en URL Board Settings)
   - **Language** — idioma UI (ru/en/zh/es/auto)
   - **Default Component** — componente por defecto (opcional, texto libre)
   - **Auto-carga tipos** — skill llama `jira_get_project_issue_types` y obtiene todos
   - **Confirmar** — guarda en `.jira-config.json`

### Ejemplo `.jira-config.json`:

```json
{
  "projectKey": "DTRND",
  "boardId": "123",
  "language": "ru",
  "defaultComponent": "DOM.INSIDER",
  "issueTypes": {
    "parent": ["Epic", "Historia", "Tarea", "Error", "Requisito de negocio", "Desarrollo", "DevOps", "Tarea de seguridad", "Arquitectura"],
    "subtask": ["Subtarea", "Defecto", "Tarea de prueba", "Tarea de diseño", "Tarea de análisis", "Tarea de desarrollo"]
  },
  "cachedComponents": [...],
  "cachedEpics": [...],
  "cachedSprints": [...],
  "configVersion": 2
}
```

---

## 📚 Verificar docs = implementación

Checklist para confirmar que README/SKILL.md coinciden con código en `main`:

### ✅ Checklist

| # | Feature | Archivo verificación | Estado |
|---|---------|---------------------|--------|
| 1 | Menú principal: 3 (draft, task, config) | `SKILL.md` ~50 | ✅ |
| 2 | Submenú draft: 4 (epic, story, full, bt-story) | `SKILL.md` ~55 | ✅ |
| 3 | Draft full: Epic → BT → Story → 2 Subtasks | `SKILL.md` ~60, `drafts/full-draft.json` | ✅ |
| 4 | Draft bt-story: BT + Story bajo Epic + 2 Subtasks | `SKILL.md` ~65, `drafts/bt-story-draft.json` | ✅ |
| 5 | Subtasks via `additional_fields` JSON | `SKILL.md` 292, 423-430 | ✅ |
| 6 | Epic Link via `customfield_10101` + `jira_update_issue` | `SKILL.md` 468 | ✅ |
| 7 | Issue Link "Padre-hijo" (10401) | `SKILL.md` 471, `drafts/*.json` | ✅ |
| 8 | Auto-carga tipos via `jira_get_project_issue_types` | `SKILL.md` 84-90, `config/schema.json` | ✅ |
| 9 | Config v2 con `issueTypes.parent/subtask` | `config/schema.json`, `SKILL.md` | ✅ |
| 10 | Config 6 pasos | `SKILL.md` 69-120 | ✅ |
| 11 | Borrado con tabla + confirmación | `SKILL.md` 540-555 | ✅ |
| 12 | Caché componentes/épicas/sprints + refresh-cache | `SKILL.md` 347, 491 | ✅ |
| 13 | Validación formatos Summary | `SKILL.md` 351-365 | ✅ |
| 14 | Preview mode (JSON + Markdown) | `SKILL.md` 401 | ✅ |
| 15 | Comandos: epic, story, task, bug, subtask, draft, config, validate, preview, refresh-cache | `.opencode/command/jira-task.json` | ✅ |

### Comandos verificación

```bash
# 1. Ver versión paquete
npm view @aloha_kaptoxa/jira-task-formatter@2.0.1

# 2. Ver SKILL.md consistencia
grep -n "draft full\|draft bt-story\|additional_fields\|customfield_10101\|Padre-hijo" SKILL.md

# 3. Ver drafts/
cat drafts/full-draft.json | jq '.hierarchy[].issueType'
cat drafts/bt-story-draft.json | jq '.hierarchy[].issueType'

# 4. Ver config schema
cat config/schema.json | jq '.properties.issueTypes'

# 5. Ver command definition
cat .opencode/command/jira-task.json | jq '.arguments'
```

---

## 🚨 Problemas comunes y soluciones

| Problema | Solución |
|----------|----------|
| `MCP Atlassian no detectado` | Revisar `opencode.jsonc`, reiniciar OpenCode |
| `JIRA_API_TOKEN` no funciona | Token correcto cuenta, sin espacios extra |
| `401 Unauthorized` | Revisar `JIRA_EMAIL` y `JIRA_API_TOKEN`, Server = PAT |
| `403 Forbidden` | Token sin permisos — revisar Jira (Browse Projects, Create Issues) |
| Tipos no cargan | Ver acceso proyecto, llamar `jira_get_project_issue_types` manual |
| Subtasks no crean | `issue_type` = nombre exacto `issueTypes.subtask` (localizado) |
| Epic Link no pone | Usar `jira_update_issue` con `customfield_10101`, no `epic_link` |

---

## 📦 Enlaces útiles

- **MCP Atlassian repo**: https://github.com/atlassian/mcp-atlassian
- **OpenCode docs**: https://opencode.ai
- **Jira REST API**: https://developer.atlassian.com/cloud/jira/platform/rest/v3/
- **Skill en npm**: https://www.npmjs.com/package/@aloha_kaptoxa/jira-task-formatter
- **GitHub repo**: https://github.com/MoNSTRiKcom/jira-task-formatter

---

## 📝 Historial versiones

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 2.0.1 | 2024-12-03 | Epic Link obligatorio Story/BT, SETUP.md, Windows install |
| 2.0.0 | 2024-12-03 | Rediseño: menú 3 items, 4 drafts, auto-carga tipos, MCP subtasks, Epic Link fix |
| 1.x | — | Versiones anteriores |

---

> **Nota:** `SETUP_ES.md` es para usuarios que instalan la skill por primera vez. Cubre el camino completo: de instalar MCP Atlassian a la primera configuración de proyecto funcional.