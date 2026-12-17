#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const SKILL_NAME = 'jira-task-formatter';
const SKILL_VERSION = '2.2.0';

const AGENTS = {
  opencode: {
    name: 'OpenCode',
    configDir: () => path.join(os.homedir(), '.config', 'opencode'),
    skillsDir: () => path.join(os.homedir(), '.config', 'opencode', 'skills'),
    install: (skillRoot, dest) => installOpenCode(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.config', 'opencode')),
  },
  claudecode: {
    name: 'Claude Code',
    configDir: () => path.join(os.homedir(), '.claude'),
    skillsDir: () => path.join(os.homedir(), '.claude', 'agents'),
    commandsDir: () => path.join(os.homedir(), '.claude', 'commands'),
    install: (skillRoot, dest) => installClaudeCode(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.claude')),
  },
  cursor: {
    name: 'Cursor',
    configDir: () => path.join(os.homedir(), '.cursor'),
    rulesDir: () => path.join(os.homedir(), '.cursor', 'rules'),
    install: (skillRoot, dest) => installCursor(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.cursor')),
  },
  hermes: {
    name: 'Hermes',
    configDir: () => path.join(os.homedir(), '.hermes'),
    skillsDir: () => path.join(os.homedir(), '.hermes', 'skills'),
    install: (skillRoot, dest) => installHermes(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.hermes')),
  },
  codex: {
    name: 'Codex (OpenAI)',
    configDir: () => path.join(os.homedir(), '.codex'),
    skillsDir: () => path.join(os.homedir(), '.codex', 'skills'),
    install: (skillRoot, dest) => installCodex(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.codex')),
  },
  antigravity: {
    name: 'Antigravity',
    configDir: () => path.join(os.homedir(), '.gemini', 'config'),
    skillsDir: () => path.join(os.homedir(), '.gemini', 'config', 'skills'),
    install: (skillRoot, dest) => installAntigravity(skillRoot, dest),
    detect: () => fs.existsSync(path.join(os.homedir(), '.gemini', 'config')),
  },
};

function getSkillRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'dist' ||
      entry.name === '.DS_Store'
    ) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copySkillItems(skillRoot, destination, items) {
  for (const item of items) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(destination, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        if (DRY_RUN) {
          dryRunLog('copyDir', `${srcPath} -> ${destPath}`);
        } else {
          copyDir(srcPath, destPath);
        }
      } else {
        dryRunCopyFile(srcPath, destPath);
      }
      dryRunLog('copied', item);
    } else {
      console.warn(`  ⚠ ${item} not found, skipping`);
    }
  }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Global dry-run flag
let DRY_RUN = false;

function setDryRun(value) {
  DRY_RUN = Boolean(value);
}

function isDryRun() {
  return DRY_RUN;
}

function dryRunLog(action, details = '') {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] ${action}${details ? ': ' + details : ''}`);
  }
}

function dryRunEnsureDir(dir) {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] ensureDir: ${dir}`);
  } else {
    ensureDir(dir);
  }
}

function dryRunCopyFile(src, dest) {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] copyFile: ${src} -> ${dest}`);
  } else {
    fs.copyFileSync(src, dest);
  }
}

function dryRunRemoveDir(dir) {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] removeDir: ${dir}`);
  } else {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function dryRunRemoveFile(filePath) {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] removeFile: ${filePath}`);
  } else {
    fs.rmSync(filePath, { force: true });
  }
}

function dryRunRemove(targetPath, { recursive = false } = {}) {
  if (recursive) {
    dryRunRemoveDir(targetPath);
  } else {
    dryRunRemoveFile(targetPath);
  }
}

function dryRunWriteFile(filePath, content) {
  if (DRY_RUN) {
    console.log(`  🔍 [DRY-RUN] writeFile: ${filePath}`);
  } else {
    fs.writeFileSync(filePath, content);
  }
}

function stripJsonComments(raw) {
  return raw.replace(
    /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (match) => (match.startsWith('"') ? match : '')
  );
}

// MCP verification check
async function verifyMCPAtlassian() {
  console.log('\n🔍 Verifying MCP Atlassian configuration...');
  
  const home = os.homedir();
  const mcpConfigPaths = [
    path.join(home, '.config', 'opencode', 'mcp.json'),
    path.join(home, '.config', 'opencode', 'opencode.json'),
    path.join(home, '.config', 'opencode', 'opencode.jsonc'),
    path.join(home, '.claude', 'mcp.json'),
    path.join(home, '.claude.json'),
    path.join(home, '.cursor', 'mcp.json'),
    path.join(home, '.gemini', 'config', 'mcp_config.json'),
    path.join(home, '.gemini', 'antigravity', 'mcp_config.json'),
    path.join(home, '.hermes', 'mcp.json'),
    path.join(home, '.codex', 'mcp.json'),
  ];
  
  let foundConfig = false;
  let hasAtlassian = false;
  
  for (const configPath of mcpConfigPaths) {
    if (fs.existsSync(configPath)) {
      foundConfig = true;
      try {
        const raw = fs.readFileSync(configPath, 'utf-8');
        const content = configPath.endsWith('.jsonc') ? stripJsonComments(raw) : raw;
        const config = JSON.parse(content);
        const servers = config.mcpServers || config.servers || config.mcp?.servers || {};
        if (
          servers.atlassian ||
          servers['mcp-atlassian'] ||
          Object.keys(servers).some((k) => k.toLowerCase().includes('atlassian'))
        ) {
          hasAtlassian = true;
          console.log(`  ✅ Found Atlassian MCP in: ${configPath}`);
          break;
        }
      } catch (e) {
        console.warn(`  ⚠ Could not parse: ${configPath}`);
      }
    }
  }
  
  if (!foundConfig) {
    console.log('  ⚠️  No MCP configuration files found in standard locations');
    console.log('     Expected e.g.: ~/.config/opencode/opencode.jsonc, ~/.config/opencode/mcp.json, ~/.claude/mcp.json, ~/.cursor/mcp.json');
    return { success: false, reason: 'no-config' };
  }
  
  if (!hasAtlassian) {
    console.log('  ⚠️  Atlassian MCP server not configured in any detected MCP config');
    console.log('     Add "atlassian" or "mcp-atlassian" to your MCP servers configuration');
    console.log('     See SETUP.md for detailed instructions');
    return { success: false, reason: 'no-atlassian' };
  }
  
  console.log('  ✅ MCP Atlassian verification passed');
  return { success: true };
}

// ===== OpenCode =====
function installOpenCode(skillRoot, targetDir) {
  const destination = targetDir || path.join(AGENTS.opencode.skillsDir(), SKILL_NAME);
  
  console.log(`  📦 Installing to OpenCode...`);
  console.log(`     From: ${skillRoot}`);
  console.log(`     To:   ${destination}`);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'README_RU.md',
    'README_ZH.md',
    'README_ES.md',
    'SETUP.md',
    'SETUP_RU.md',
    'SETUP_ZH.md',
    'SETUP_ES.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  if (fs.existsSync(destination)) {
    dryRunLog('Removing existing installation', destination);
    dryRunRemoveDir(destination);
  }

  dryRunEnsureDir(destination);
  copySkillItems(skillRoot, destination, itemsToCopy);

  return destination;
}

// ===== Claude Code =====
function installClaudeCode(skillRoot, targetDir) {
  const agentsDir = targetDir || AGENTS.claudecode.skillsDir();
  const commandsDir = AGENTS.claudecode.commandsDir();
  
  console.log(`  📦 Installing to Claude Code...`);
  console.log(`     Agents: ${agentsDir}`);
  console.log(`     Commands: ${commandsDir}`);

  dryRunEnsureDir(agentsDir);
  dryRunEnsureDir(commandsDir);

  // Install agent (SKILL.md -> agent)
  const agentSrc = path.join(skillRoot, 'SKILL.md');
  const agentDest = path.join(agentsDir, 'jira-task.md');
  if (fs.existsSync(agentSrc)) {
    dryRunCopyFile(agentSrc, agentDest);
    dryRunLog('copied', 'Agent: jira-task.md');
  }

  // Install command (jira-task.md -> command)
  const cmdSrc = path.join(skillRoot, '.opencode', 'command', 'jira-task.md');
  const cmdDest = path.join(commandsDir, 'jira-task.md');
  if (fs.existsSync(cmdSrc)) {
    dryRunCopyFile(cmdSrc, cmdDest);
    dryRunLog('copied', 'Command: jira-task.md');
  }

  // Copy supporting files to a shared location
  const sharedDir = path.join(agentsDir, 'jira-task-support');
  if (fs.existsSync(sharedDir)) {
    dryRunRemoveDir(sharedDir);
  }
  dryRunEnsureDir(sharedDir);

  const supportItems = ['config', 'templates', 'drafts'];
  for (const item of supportItems) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(sharedDir, item);
    if (fs.existsSync(srcPath)) {
      if (DRY_RUN) {
        dryRunLog('copyDir', `${srcPath} -> ${destPath}`);
      } else {
        copyDir(srcPath, destPath);
      }
      dryRunLog('copied', `Support: ${item}/`);
    }
  }

  return { agentsDir, commandsDir };
}

// ===== Cursor =====
function installCursor(skillRoot, targetDir) {
  const rulesDir = targetDir || AGENTS.cursor.rulesDir();
  
  console.log(`  📦 Installing to Cursor...`);
  console.log(`     Rules: ${rulesDir}`);

  dryRunEnsureDir(rulesDir);

  // Convert command to .mdc rule
  const cmdSrc = path.join(skillRoot, '.opencode', 'command', 'jira-task.md');
  const ruleDest = path.join(rulesDir, 'jira-task.mdc');
  
  if (fs.existsSync(cmdSrc)) {
    const content = fs.readFileSync(cmdSrc, 'utf-8');
    // Add frontmatter for Cursor rule
    const frontmatter = `---
description: Jira Task Formatter - Create Jira issues via MCP Atlassian
globs: 
alwaysApply: false
---
`;
    dryRunWriteFile(ruleDest, frontmatter + content);
    dryRunLog('created', 'Rule: jira-task.mdc');
  }

  // Copy supporting files
  const supportDir = path.join(rulesDir, 'jira-task-support');
  if (fs.existsSync(supportDir)) {
    dryRunRemoveDir(supportDir);
  }
  dryRunEnsureDir(supportDir);

  const supportItems = ['config', 'templates', 'drafts', 'SKILL.md'];
  for (const item of supportItems) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(supportDir, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        if (DRY_RUN) {
          dryRunLog('copyDir', `${srcPath} -> ${destPath}`);
        } else {
          copyDir(srcPath, destPath);
        }
      } else {
        dryRunCopyFile(srcPath, destPath);
      }
      dryRunLog('copied', `Support: ${item}`);
    }
  }

  return rulesDir;
}

// ===== Hermes =====
function installHermes(skillRoot, targetDir) {
  const skillsDir = targetDir || AGENTS.hermes.skillsDir();
  
  console.log(`  📦 Installing to Hermes...`);
  console.log(`     Skills: ${skillsDir}`);

  dryRunEnsureDir(skillsDir);

  const destination = path.join(skillsDir, SKILL_NAME);
  
  if (fs.existsSync(destination)) {
    dryRunLog('Removing existing installation', destination);
    dryRunRemoveDir(destination);
  }
  dryRunEnsureDir(destination);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  copySkillItems(skillRoot, destination, itemsToCopy);

  return destination;
}

// ===== Codex =====
function installCodex(skillRoot, targetDir) {
  const skillsDir = targetDir || AGENTS.codex.skillsDir();
  
  console.log(`  📦 Installing to Codex...`);
  console.log(`     Skills: ${skillsDir}`);

  dryRunEnsureDir(skillsDir);

  const destination = path.join(skillsDir, SKILL_NAME);
  
  if (fs.existsSync(destination)) {
    dryRunLog('Removing existing installation', destination);
    dryRunRemoveDir(destination);
  }
  dryRunEnsureDir(destination);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  copySkillItems(skillRoot, destination, itemsToCopy);

  // Codex might use a manifest file
  const manifest = {
    name: SKILL_NAME,
    version: SKILL_VERSION,
    description: 'Jira Task Formatter - Create Jira issues via MCP Atlassian',
    entryPoint: '.opencode/command/jira-task.md',
    skills: ['SKILL.md'],
  };
  dryRunWriteFile(path.join(destination, 'codex-manifest.json'), JSON.stringify(manifest, null, 2));
  dryRunLog('created', 'codex-manifest.json');

  return destination;
}

// ===== Antigravity =====
function installAntigravity(skillRoot, targetDir) {
  const skillsDir = targetDir || AGENTS.antigravity.skillsDir();
  
  console.log(`  📦 Installing to Antigravity...`);
  console.log(`     Skills: ${skillsDir}`);

  dryRunEnsureDir(skillsDir);

  const destination = path.join(skillsDir, SKILL_NAME);
  
  if (fs.existsSync(destination)) {
    dryRunLog('Removing existing installation', destination);
    dryRunRemoveDir(destination);
  }
  dryRunEnsureDir(destination);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  copySkillItems(skillRoot, destination, itemsToCopy);

  return destination;
}

// ===== Main Install Logic =====
function detectAvailableAgents() {
  const available = [];
  for (const [key, agent] of Object.entries(AGENTS)) {
    if (agent.detect()) {
      available.push({ key, ...agent });
    }
  }
  return available;
}

async function installToAgent(agentKey, targetDir) {
  const agent = AGENTS[agentKey];
  if (!agent) {
    throw new Error(`Unknown agent: ${agentKey}`);
  }
  const skillRoot = getSkillRoot();
  return agent.install(skillRoot, targetDir);
}

async function installToAll(targetDir) {
  const available = detectAvailableAgents();
  const results = {};
  
  for (const agent of available) {
    try {
      console.log(`\n🔧 Installing to ${agent.name}...`);
      results[agent.key] = await installToAgent(agent.key, targetDir);
      console.log(`✅ ${agent.name} installation complete!`);
    } catch (error) {
      console.error(`❌ Failed to install to ${agent.name}:`, error.message);
      results[agent.key] = { error: error.message };
    }
  }
  
  return results;
}

// ===== CLI =====
function printHelp() {
  console.log(`
Usage: npx @aloha_kaptoxa/jira-task-formatter [command] [options]

Commands:
  install [agent] [dir]     Install skill to agent (default: interactive)
  uninstall [agent] [dir]   Uninstall skill from agent (default: all agents)
  list                      List detected agents
  verify-mcp                Check MCP Atlassian configuration
  --help, -h                Show this help

Agents:
  opencode       OpenCode (default: ~/.config/opencode/skills)
  claudecode     Claude Code (default: ~/.claude/agents + ~/.claude/commands)
  cursor         Cursor (default: ~/.cursor/rules)
  hermes         Hermes (default: ~/.hermes/skills)
  codex          Codex/OpenAI (default: ~/.codex/skills)
  antigravity    Antigravity (default: ~/.gemini/config/skills)
  all            Install/uninstall to/from all detected agents

Options:
  --agent <name>     Target agent (opencode|claudecode|cursor|hermes|codex|antigravity|all)
  --dir <path>       Custom installation directory
  --yes, -y          Skip confirmations
  --dry-run          Simulate installation without making changes
  --verify-mcp       Verify MCP Atlassian config before install (default: true)

Examples:
  npx @aloha_kaptoxa/jira-task-formatter install
  npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode
  npx @aloha_kaptoxa/jira-task-formatter install --agent=all
  npx @aloha_kaptoxa/jira-task-formatter install --dry-run
  npx @aloha_kaptoxa/jira-task-formatter install cursor ~/.cursor/rules
  npx @aloha_kaptoxa/jira-task-formatter uninstall
  npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=claudecode
  npx @aloha_kaptoxa/jira-task-formatter uninstall --agent=all
  npx @aloha_kaptoxa/jira-task-formatter list
  npx @aloha_kaptoxa/jira-task-formatter verify-mcp
  `);
}

async function runInteractiveInstall(autoYes = false) {
  const available = detectAvailableAgents();
  
  if (available.length === 0) {
    console.log('⚠️  No supported agents detected. Installing to OpenCode by default...');
    return installToAgent('opencode');
  }

  if (autoYes) {
    console.log('⚡ --yes enabled: installing to all detected agents...');
    return installToAll();
  }

  console.log('\n🎯 Detected agents:');
  available.forEach((agent, i) => {
    console.log(`  ${i + 1}. ${agent.name}`);
  });
  console.log(`  ${available.length + 1}. All of the above`);

  // Simple prompt using stdin
  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question('\nSelect agent(s) to install to (number or "all"): ', async (answer) => {
      rl.close();
      
      const choice = answer.trim().toLowerCase();
      
      if (choice === 'all' || choice === String(available.length + 1)) {
        resolve(await installToAll());
      } else {
        const idx = parseInt(choice) - 1;
        if (idx >= 0 && idx < available.length) {
          resolve(await installToAgent(available[idx].key));
        } else {
          console.log('Invalid choice. Installing to OpenCode by default...');
          resolve(await installToAgent('opencode'));
        }
      }
    });
  });
}

async function runUninstall(agentKey, targetDir) {
  const agent = AGENTS[agentKey];
  if (!agent) {
    throw new Error(`Unknown agent: ${agentKey}`);
  }

  let removedAny = false;
  
  if (agentKey === 'claudecode') {
    const agentsDir = targetDir || agent.skillsDir();
    const targets = [
      { path: path.join(agentsDir, 'jira-task.md'), recursive: false },
      { path: path.join(agentsDir, 'jira-task-support'), recursive: true },
      { path: path.join(agent.commandsDir(), 'jira-task.md'), recursive: false },
    ];
    
    for (const target of targets) {
      if (fs.existsSync(target.path)) {
        dryRunRemove(target.path, { recursive: target.recursive });
        console.log(`  ✓ Removed: ${target.path}`);
        removedAny = true;
      }
    }
  } else if (agentKey === 'cursor') {
    const rulesDir = targetDir || agent.rulesDir();
    const targets = [
      { path: path.join(rulesDir, 'jira-task.mdc'), recursive: false },
      { path: path.join(rulesDir, 'jira-task-formatter.mdc'), recursive: false },
      { path: path.join(rulesDir, 'jira-task-support'), recursive: true },
    ];
    
    for (const target of targets) {
      if (fs.existsSync(target.path)) {
        dryRunRemove(target.path, { recursive: target.recursive });
        console.log(`  ✓ Removed: ${target.path}`);
        removedAny = true;
      }
    }
  } else if (agent.skillsDir) {
    const skillsDir = agent.skillsDir();
    const dir = targetDir
      ? (path.basename(targetDir) === SKILL_NAME ? targetDir : path.join(targetDir, SKILL_NAME))
      : path.join(skillsDir, SKILL_NAME);
    
    if (fs.existsSync(dir)) {
      dryRunRemove(dir, { recursive: true });
      console.log(`  ✓ Removed: ${dir}`);
      removedAny = true;
    }
  }
  
  if (!removedAny) {
    console.log(`  ⚠ Not found for ${agent.name}`);
  }
  
  return removedAny;
}

async function runUninstallAll() {
  const available = detectAvailableAgents();
  let anyRemoved = false;
  
  for (const agent of available) {
    console.log(`\n🔧 Uninstalling from ${agent.name}...`);
    const removed = await runUninstall(agent.key);
    if (removed) anyRemoved = true;
  }
  
  // Also check other known agents that might not be "detected" but have installation
  for (const [key, agent] of Object.entries(AGENTS)) {
    if (!available.some(a => a.key === key)) {
      let checkPaths = [];
      if (key === 'claudecode') {
        checkPaths = [
          path.join(agent.skillsDir(), 'jira-task.md'),
          path.join(agent.skillsDir(), 'jira-task-support'),
          path.join(agent.commandsDir(), 'jira-task.md'),
        ];
      } else if (key === 'cursor') {
        checkPaths = [
          path.join(agent.rulesDir(), 'jira-task.mdc'),
          path.join(agent.rulesDir(), 'jira-task-formatter.mdc'),
          path.join(agent.rulesDir(), 'jira-task-support'),
        ];
      } else if (agent.skillsDir) {
        checkPaths = [path.join(agent.skillsDir(), SKILL_NAME)];
      } else {
        continue;
      }
      if (checkPaths.some(p => fs.existsSync(p))) {
        console.log(`\n🔧 Found installation in ${agent.name} (not detected), removing...`);
        const removed = await runUninstall(key);
        if (removed) anyRemoved = true;
      }
    }
  }
  
  if (!anyRemoved) {
    console.log('\n⚠ No installations found to remove');
  }
  
  return anyRemoved;
}

const BOOLEAN_FLAGS = new Set(['dry-run', 'yes', 'help', 'no-verify-mcp', 'd', 'y', 'h']);

function parseArgs(args) {
  const command = args[0] || 'install';
  const flags = {};
  const positional = [];
  
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const keyValue = arg.slice(2);
      const eqIndex = keyValue.indexOf('=');
      if (eqIndex >= 0) {
        const key = keyValue.slice(0, eqIndex);
        const value = keyValue.slice(eqIndex + 1);
        flags[key] = value;
      } else {
        const key = keyValue;
        const nextArg = args[i + 1];
        if (!BOOLEAN_FLAGS.has(key) && nextArg && !nextArg.startsWith('-')) {
          flags[key] = nextArg;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (arg.startsWith('-') && arg.length === 2) {
      flags[arg.slice(1)] = true;
    } else {
      positional.push(arg);
    }
  }
  
  return { command, flags, positional };
}

async function main() {
  const { command, flags, positional } = parseArgs(process.argv.slice(2));

  // Set global dry-run flag
  if (flags['dry-run'] || flags.d) {
    setDryRun(true);
    console.log('🔍 DRY-RUN MODE: No changes will be made\n');
  }

  const targetDir = flags.dir || positional[1];
  const agentFlag = flags.agent || flags.a || positional[0];
  const verifyMCP =
    flags['verify-mcp'] !== false &&
    flags['verify-mcp'] !== 'false' &&
    flags['no-verify-mcp'] !== true;
  const autoYes = Boolean(flags.yes || flags.y);

  try {
    switch (command) {
      case 'install':
        if (flags.help || flags.h) {
          printHelp();
          return;
        }
        
        // MCP verification (unless disabled)
        if (verifyMCP && !DRY_RUN) {
          const mcpResult = await verifyMCPAtlassian();
          if (!mcpResult.success) {
            console.log('\n⚠️  MCP verification failed. Use --verify-mcp=false to skip or fix MCP config first.');
            console.log('   See SETUP.md for configuration instructions.\n');
          }
        }
        
        if (agentFlag === 'all') {
          await installToAll(targetDir);
        } else if (agentFlag && AGENTS[agentFlag]) {
          await installToAgent(agentFlag, targetDir);
        } else {
          await runInteractiveInstall(autoYes);
        }
        
        if (!DRY_RUN) {
          console.log('\n🚀 Usage:');
          console.log('   /jira-task          - Main menu');
          console.log('   /jira-task config   - Configure project');
          console.log('\n🔄 Restart your agent to load the skill.');
        } else {
          console.log('\n✅ Dry-run complete. No changes were made.');
        }
        break;

      case 'uninstall':
        // Default to 'all' if no agent specified for uninstall
        const uninstallAgent = agentFlag || 'all';
        if (uninstallAgent === 'all') {
          await runUninstallAll();
        } else if (AGENTS[uninstallAgent]) {
          await runUninstall(uninstallAgent, targetDir);
        } else {
          console.error(`Unknown agent: ${uninstallAgent}`);
          process.exit(1);
        }
        break;

      case 'list':
        const available = detectAvailableAgents();
        console.log('\n📋 Detected agents:');
        if (available.length === 0) {
          console.log('  (none detected)');
        } else {
          available.forEach((agent) => {
            console.log(`  ✓ ${agent.name} (${agent.key})`);
          });
        }
        console.log('\n📦 Supported agents:');
        Object.entries(AGENTS).forEach(([key, agent]) => {
          const detected = available.some(a => a.key === key) ? '✓' : '○';
          console.log(`  ${detected} ${agent.name} (${key})`);
        });
        break;

      case 'verify-mcp':
        await verifyMCPAtlassian();
        break;

      case '--help':
      case '-h':
        printHelp();
        break;

      default:
        console.error(`Unknown command: ${command}`);
        printHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Only run main() when executed directly, not when imported as module
// Resolve symlinks to handle npm link / global installs correctly
let isMainModule = false;
if (process.argv[1]) {
  try {
    const realArgv1 = fs.realpathSync(process.argv[1]);
    isMainModule = import.meta.url === pathToFileURL(realArgv1).href;
  } catch {
    isMainModule = false;
  }
}
if (isMainModule) {
  main();
}

// Export functions for testing
export {
  getSkillRoot,
  parseArgs,
  detectAvailableAgents,
  verifyMCPAtlassian,
  installOpenCode,
  installClaudeCode,
  installCursor,
  installHermes,
  installCodex,
  installAntigravity,
  runUninstall,
  runUninstallAll,
  installToAgent,
  installToAll,
  DRY_RUN,
  setDryRun,
  isDryRun,
  dryRunLog,
  dryRunEnsureDir,
  dryRunCopyFile,
  dryRunRemoveDir,
  dryRunRemoveFile,
  dryRunRemove,
  dryRunWriteFile,
  SKILL_NAME,
  SKILL_VERSION,
  AGENTS
};