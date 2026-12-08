#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const SKILL_NAME = 'jira-task-formatter';
const SKILL_VERSION = '2.0.3';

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
};

function getSkillRoot() {
  return path.resolve(process.cwd());
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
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
    console.log('  🗑️  Removing existing installation...');
    fs.rmSync(destination, { recursive: true, force: true });
  }

  ensureDir(destination);

  for (const item of itemsToCopy) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(destination, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
      console.log(`  ✓ ${item}`);
    } else {
      console.warn(`  ⚠ ${item} not found, skipping`);
    }
  }

  return destination;
}

// ===== Claude Code =====
function installClaudeCode(skillRoot, targetDir) {
  const agentsDir = targetDir || AGENTS.claudecode.skillsDir();
  const commandsDir = AGENTS.claudecode.commandsDir();
  
  console.log(`  📦 Installing to Claude Code...`);
  console.log(`     Agents: ${agentsDir}`);
  console.log(`     Commands: ${commandsDir}`);

  ensureDir(agentsDir);
  ensureDir(commandsDir);

  // Install agent (SKILL.md -> agent)
  const agentSrc = path.join(skillRoot, 'SKILL.md');
  const agentDest = path.join(agentsDir, 'jira-task.md');
  if (fs.existsSync(agentSrc)) {
    fs.copyFileSync(agentSrc, agentDest);
    console.log(`  ✓ Agent: jira-task.md`);
  }

  // Install command (jira-task.md -> command)
  const cmdSrc = path.join(skillRoot, '.opencode', 'command', 'jira-task.md');
  const cmdDest = path.join(commandsDir, 'jira-task.md');
  if (fs.existsSync(cmdSrc)) {
    fs.copyFileSync(cmdSrc, cmdDest);
    console.log(`  ✓ Command: jira-task.md`);
  }

  // Copy supporting files to a shared location
  const sharedDir = path.join(agentsDir, 'jira-task-support');
  if (fs.existsSync(sharedDir)) {
    fs.rmSync(sharedDir, { recursive: true, force: true });
  }
  ensureDir(sharedDir);

  const supportItems = ['config', 'templates', 'drafts'];
  for (const item of supportItems) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(sharedDir, item);
    if (fs.existsSync(srcPath)) {
      copyDir(srcPath, destPath);
      console.log(`  ✓ Support: ${item}/`);
    }
  }

  return { agentsDir, commandsDir };
}

// ===== Cursor =====
function installCursor(skillRoot, targetDir) {
  const rulesDir = targetDir || AGENTS.cursor.rulesDir();
  
  console.log(`  📦 Installing to Cursor...`);
  console.log(`     Rules: ${rulesDir}`);

  ensureDir(rulesDir);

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
    fs.writeFileSync(ruleDest, frontmatter + content);
    console.log(`  ✓ Rule: jira-task.mdc`);
  }

  // Copy supporting files
  const supportDir = path.join(rulesDir, 'jira-task-support');
  if (fs.existsSync(supportDir)) {
    fs.rmSync(supportDir, { recursive: true, force: true });
  }
  ensureDir(supportDir);

  const supportItems = ['config', 'templates', 'drafts', 'SKILL.md'];
  for (const item of supportItems) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(supportDir, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
      console.log(`  ✓ Support: ${item}`);
    }
  }

  return rulesDir;
}

// ===== Hermes =====
function installHermes(skillRoot, targetDir) {
  const skillsDir = targetDir || AGENTS.hermes.skillsDir();
  
  console.log(`  📦 Installing to Hermes...`);
  console.log(`     Skills: ${skillsDir}`);

  ensureDir(skillsDir);

  const destination = path.join(skillsDir, SKILL_NAME);
  
  if (fs.existsSync(destination)) {
    console.log('  🗑️  Removing existing installation...');
    fs.rmSync(destination, { recursive: true, force: true });
  }
  ensureDir(destination);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  for (const item of itemsToCopy) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(destination, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
      console.log(`  ✓ ${item}`);
    } else {
      console.warn(`  ⚠ ${item} not found, skipping`);
    }
  }

  return destination;
}

// ===== Codex =====
function installCodex(skillRoot, targetDir) {
  const skillsDir = targetDir || AGENTS.codex.skillsDir();
  
  console.log(`  📦 Installing to Codex...`);
  console.log(`     Skills: ${skillsDir}`);

  ensureDir(skillsDir);

  const destination = path.join(skillsDir, SKILL_NAME);
  
  if (fs.existsSync(destination)) {
    console.log('  🗑️  Removing existing installation...');
    fs.rmSync(destination, { recursive: true, force: true });
  }
  ensureDir(destination);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  for (const item of itemsToCopy) {
    const srcPath = path.join(skillRoot, item);
    const destPath = path.join(destination, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
      console.log(`  ✓ ${item}`);
    } else {
      console.warn(`  ⚠ ${item} not found, skipping`);
    }
  }

  // Codex might use a manifest file
  const manifest = {
    name: SKILL_NAME,
    version: SKILL_VERSION,
    description: 'Jira Task Formatter - Create Jira issues via MCP Atlassian',
    entryPoint: '.opencode/command/jira-task.md',
    skills: ['SKILL.md'],
  };
  fs.writeFileSync(path.join(destination, 'codex-manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`  ✓ codex-manifest.json`);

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
  uninstall [agent] [dir]   Uninstall skill from agent
  list                      List detected agents
  --help, -h                Show this help

Agents:
  opencode       OpenCode (default: ~/.config/opencode/skills)
  claudecode     Claude Code (default: ~/.claude/agents + ~/.claude/commands)
  cursor         Cursor (default: ~/.cursor/rules)
  hermes         Hermes (default: ~/.hermes/skills)
  codex          Codex/OpenAI (default: ~/.codex/skills)
  all            Install to all detected agents

Options:
  --agent <name>     Target agent (opencode|claudecode|cursor|hermes|codex|all)
  --dir <path>       Custom installation directory
  --yes, -y          Skip confirmations

Examples:
  npx @aloha_kaptoxa/jira-task-formatter install
  npx @aloha_kaptoxa/jira-task-formatter install --agent=claudecode
  npx @aloha_kaptoxa/jira-task-formatter install --agent=all
  npx @aloha_kaptoxa/jira-task-formatter install cursor ~/.cursor/rules
  npx @aloha_kaptoxa/jira-task-formatter uninstall claudecode
  npx @aloha_kaptoxa/jira-task-formatter list
  `);
}

async function runInteractiveInstall() {
  const available = detectAvailableAgents();
  
  if (available.length === 0) {
    console.log('⚠️  No supported agents detected. Installing to OpenCode by default...');
    return installToAgent('opencode');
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

  let dir;
  if (agentKey === 'claudecode') {
    dir = targetDir || path.join(agent.skillsDir(), 'jira-task.md');
    const cmdDir = targetDir || path.join(agent.commandsDir(), 'jira-task.md');
    const supportDir = path.join(agent.skillsDir(), 'jira-task-support');
    
    let removed = false;
    for (const d of [dir, cmdDir, supportDir]) {
      if (fs.existsSync(d)) {
        fs.rmSync(d, { recursive: true, force: true });
        console.log(`  ✓ Removed: ${d}`);
        removed = true;
      }
    }
    if (!removed) console.log(`  ⚠ Not found`);
  } else {
    const skillsDir = agent.skillsDir();
    dir = targetDir || path.join(skillsDir, SKILL_NAME);
    
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(`  ✓ Removed: ${dir}`);
    } else {
      console.log(`  ⚠ Not found at ${dir}`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'install';
  
  // Parse flags
  const flags = {};
  const positional = [];
  
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith('--')) {
        flags[key] = nextArg;
        i++;
      } else {
        flags[key] = true;
      }
    } else if (arg.startsWith('-') && arg.length === 2) {
      flags[arg.slice(1)] = true;
    } else {
      positional.push(arg);
    }
  }

  const targetDir = flags.dir || positional[1];
  const agentFlag = flags.agent || flags.a || positional[0];

  try {
    switch (command) {
      case 'install':
        if (flags.help || flags.h) {
          printHelp();
          return;
        }
        
        if (agentFlag === 'all') {
          await installToAll(targetDir);
        } else if (agentFlag && AGENTS[agentFlag]) {
          await installToAgent(agentFlag, targetDir);
        } else {
          await runInteractiveInstall();
        }
        
        console.log('\n🚀 Usage:');
        console.log('   /jira-task          - Main menu');
        console.log('   /jira-task config   - Configure project');
        console.log('\n🔄 Restart your agent to load the skill.');
        break;

      case 'uninstall':
        if (agentFlag && AGENTS[agentFlag]) {
          await runUninstall(agentFlag, targetDir);
        } else {
          console.error('Specify agent to uninstall from: --agent=<name>');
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

main();