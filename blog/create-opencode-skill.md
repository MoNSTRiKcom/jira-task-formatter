# How to Create an OpenCode Skill: Complete Guide

*Build native OpenCode skills with slash commands, MCP integration, and universal installation.*

---

## What is an OpenCode Skill?

An OpenCode skill is a portable package that extends OpenCode with:
- **Slash commands** (e.g., `/jira-task`)
- **MCP server integration** (e.g., Atlassian, GitHub, Linear)
- **Agent definitions** (specialized subagents)
- **Configuration schemas** (validated settings)
- **Universal installation** (works across OpenCode, Claude Code, Cursor, Hermes)

---

## Skill Structure

```
my-skill/
├── SKILL.md              # Skill manifest (required)
├── .opencode/
│   ├── command/
│   │   └── my-command.json    # Slash command definition
│   ├── agent/
│   │   └── my-agent.json      # Agent definition
│   └── mcp/
│       └── my-mcp.json        # MCP server config
├── templates/            # Templates for generation
├── scripts/              # Installation/utility scripts
├── bin/                  # CLI entry points
├── README.md             # Documentation
└── package.json          # NPM package (optional)
```

---

## Step 1: Create SKILL.md

```markdown
---
name: my-skill
version: 1.0.0
description: Brief description of what this skill does
author: your-name
license: MIT
repository: https://github.com/you/my-skill
keywords:
  - opencode
  - skill
  - your-keywords
---

# My Skill

Description of the skill's purpose and capabilities.

## Features

- Feature 1
- Feature 2
- Feature 3

## Installation

```bash
npx @your-scope/my-skill install
```

## Usage

```bash
/my-command [args]
```

## Configuration

| Setting | Description | Default |
|---------|-------------|---------|
| `setting1` | Description | `value` |

## Commands

| Command | Description |
|---------|-------------|
| `/my-command` | Main command |

## Development

```bash
npm install
npm test
```

## License

MIT
```

---

## Step 2: Define Slash Command

**File:** `.opencode/command/my-command.json`

```json
{
  "name": "my-command",
  "description": "Short description for help",
  "version": "1.0.0",
  "author": "your-name",
  "arguments": [
    {
      "name": "action",
      "description": "Action to perform",
      "required": true,
      "type": "string",
      "enum": ["create", "list", "delete"]
    },
    {
      "name": "target",
      "description": "Target resource",
      "required": false,
      "type": "string"
    },
    {
      "name": "--dry-run",
      "description": "Preview without executing",
      "required": false,
      "type": "boolean",
      "default": false
    }
  ],
  "examples": [
    "/my-command create \"New Item\"",
    "/my-command list --filter=active",
    "/my-command delete ITEM-123 --dry-run"
  ]
}
```

---

## Step 3: Create Agent (Optional)

**File:** `.opencode/agent/my-agent.json`

```json
{
  "name": "my-agent",
  "description": "Specialized agent for X",
  "version": "1.0.0",
  "systemPrompt": "You are an expert in X. Help users with Y.",
  "tools": [
    "read",
    "write",
    "edit",
    "shell",
    "grep",
    "glob"
  ],
  "model": "sonnet",
  "temperature": 0.3
}
```

---

## Step 4: MCP Integration (Optional)

**File:** `.opencode/mcp/my-mcp.json`

```json
{
  "name": "my-mcp",
  "description": "MCP server for X service",
  "command": "npx",
  "args": ["-y", "@modelcontextprotocol/server-x"],
  "env": {
    "X_API_KEY": "${X_API_KEY}",
    "X_BASE_URL": "https://api.x.com"
  },
  "capabilities": {
    "tools": true,
    "resources": true
  }
}
```

---

## Step 5: Universal Installer

Create `bin/install.js` with:

```javascript
#!/usr/bin/env node
// Universal installer for OpenCode, Claude Code, Cursor, Hermes

import { detectAgents, installToAgent, verifyMCP } from '../scripts/installer.js';

const AGENTS = ['opencode', 'claudecode', 'cursor', 'hermes'];

async function main() {
  const args = parseArgs(process.argv.slice(2));
  
  if (args.command === 'install') {
    const agents = args.agent === 'all' ? AGENTS : [args.agent || 'opencode'];
    
    for (const agent of agents) {
      await installToAgent(agent, {
        dryRun: args.dryRun,
        sourceDir: import.meta.dirname,
        verifyMCP: args.verifyMCP !== false
      });
    }
  }
  
  if (args.command === 'verify-mcp') {
    await verifyMCP();
  }
}

main().catch(console.error);
```

---

## Step 6: Package.json for NPM

```json
{
  "name": "@your-scope/my-skill",
  "version": "1.0.0",
  "description": "OpenCode skill for X",
  "type": "module",
  "bin": {
    "my-skill": "bin/install.js"
  },
  "files": [
    "SKILL.md",
    "README.md",
    ".opencode",
    "templates",
    "bin",
    "scripts"
  ],
  "scripts": {
    "test": "vitest run",
    "prepare": "echo 'No build step'"
  },
  "keywords": [
    "opencode",
    "skill",
    "your-keywords"
  ],
  "author": "your-name",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/you/my-skill.git"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

---

## Step 7: Test Locally with npm link

```bash
# In skill directory
npm link

# Test installation
my-skill install --agent=opencode --dry-run
my-skill verify-mcp

# Test slash command in OpenCode
# OpenCode will auto-detect .opencode/command/*.json
```

---

## Step 8: Publish to NPM

```bash
# Login
npm login

# Publish (public)
npm publish --access public

# Or stage for review
npm stage publish
# Then approve at npmjs.com/package/@your-scope/my-skill/staging
```

---

## Step 9: Installation Methods for Users

### Method 1: npx (Recommended)
```bash
npx @your-scope/my-skill install
```

### Method 2: Global Install
```bash
npm install -g @your-scope/my-skill
my-skill install
```

### Method 3: Local Development
```bash
git clone https://github.com/you/my-skill
cd my-skill
npm link
my-skill install
```

---

## Best Practices

### 1. Single Entry Point
- One main slash command (e.g., `/jira-task`)
- Subcommands via arguments, not separate commands
- Consistent `--help` output

### 2. Dry-Run by Default
```bash
# Always support preview
/my-command create "Test" --dry-run
```

### 3. Validate Before Execute
- Schema validation (Zod/Joi)
- Pre-flight checks (MCP, auth, perms)
- Clear error messages

### 4. Multi-Agent Support
```javascript
const AGENT_CONFIGS = {
  opencode: { path: '~/.config/opencode/skills', ext: '.md' },
  claudecode: { path: '~/.claude/agents', ext: '.md' },
  cursor: { path: '~/.cursor/rules', ext: '.mdc' },
  hermes: { path: '~/.hermes/skills', ext: '.md' }
};
```

### 5. MCP Auto-Configuration
- Detect existing MCP config
- Merge, don't overwrite
- Verify connection post-install

---

## Real Example: jira-task-formatter

### Structure
```
jira-task-formatter/
├── SKILL.md
├── .opencode/
│   ├── command/jira-task.json      # /jira-task command
│   └── agent/jira-task-support.json # Support agent
├── templates/                      # 10 issue type templates
├── bin/install.js                  # Universal installer
├── scripts/installer.js            # Installation logic
├── docs/                           # SEO documentation
├── blog/                           # SEO blog posts
└── package.json
```

### Key Features Implemented
| Feature | Implementation |
|---------|----------------|
| Universal install | `bin/install.js` + `scripts/installer.js` |
| MCP Atlassian | Auto-detect + configure + verify |
| Dry-run | `--dry-run` flag on all commands |
| Hierarchy | Epic→BT→Story→Subtask in one command |
| Bulk subtasks | `--template=dev`, `--count=5`, custom list |
| Validation | Pre-flight with Zod schemas |
| Multi-lang | EN/RU/ZH/ES READMEs |

---

## Testing Checklist

- [ ] `npm link` → `my-skill install --dry-run` works
- [ ] Slash command appears in OpenCode (`/my-command`)
- [ ] MCP config created/updated correctly
- [ ] `verify-mcp` passes
- [ ] Works in OpenCode, Claude Code, Cursor
- [ ] Uninstall removes all files
- [ ] `npx @scope/skill install` works from npm

---

## Common Pitfalls

| Pitfall | Solution |
|---------|----------|
| Bin path wrong | Use `"bin/install.js"` not `"./bin/install.js"` |
| postinstall runs on npx | **Remove postinstall** - breaks interactive CLI |
| Self-dependency | Don't depend on your own package |
| Symlink execution fails | Use `fs.realpathSync(process.argv[1])` |
| MCP config overwrites | Merge with existing config |
| No dry-run | Users can't preview safely |

---

## Resources

- [OpenCode Skills Docs](https://opencode.ai/docs/skills)
- [MCP Specification](https://modelcontextprotocol.io)
- [jira-task-formatter Source](https://github.com/MoNSTRiKcom/jira-task-formatter)
- [Zod Validation](https://zod.dev)

---

## Next Steps

1. **Fork** jira-task-formatter as starting template
2. **Modify** SKILL.md, command, templates for your use case
3. **Test** locally with `npm link`
4. **Publish** to npm
5. **Share** with community

---

*Built with the same patterns as jira-task-formatter — the OpenCode skill for Jira automation.*