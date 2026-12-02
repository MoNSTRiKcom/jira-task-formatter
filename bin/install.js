#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';

const SKILL_NAME = 'jira-task-formatter';

function getOpenCodeSkillsDir() {
  const homeDir = process.env.HOME || process.env.USERPROFILE;
  if (homeDir) {
    return path.join(homeDir, '.config', 'opencode', 'skills');
  }
  throw new Error('Could not determine OpenCode config directory');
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

function installSkill(targetDir) {
  const destination = targetDir || path.join(getOpenCodeSkillsDir(), SKILL_NAME);
  const SKILL_ROOT = path.resolve(process.cwd());

  console.log(`📦 Installing ${SKILL_NAME} skill...`);
  console.log(`   From: ${SKILL_ROOT}`);
  console.log(`   To:   ${destination}`);

  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    '.opencode'
  ];

  if (fs.existsSync(destination)) {
    console.log('   Removing existing installation...');
    fs.rmSync(destination, { recursive: true, force: true });
  }

  const parentDir = path.dirname(destination);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }
  if (!fs.existsSync(destination)) {
    fs.mkdirSync(destination, { recursive: true });
  }

  for (const item of itemsToCopy) {
    const srcPath = path.join(SKILL_ROOT, item);
    const destPath = path.join(destination, item);
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
      console.log(`   ✓ ${item}`);
    } else {
      console.warn(`   ⚠ ${item} not found, skipping`);
    }
  }

  console.log(`\n✅ ${SKILL_NAME} installed successfully!`);
  console.log(`\n📍 Location: ${destination}`);
  console.log(`\n🚀 Usage:`);
  console.log(`   /jira-task          - Main menu`);
  console.log(`   /jira-task config   - Configure project`);
  console.log(`\n🔄 Restart OpenCode to load the skill.`);
}

function uninstallSkill(targetDir) {
  const destination = targetDir || path.join(getOpenCodeSkillsDir(), SKILL_NAME);

  console.log(`🗑️  Uninstalling ${SKILL_NAME} skill...`);
  console.log(`   From: ${destination}`);

  if (fs.existsSync(destination)) {
    fs.rmSync(destination, { recursive: true, force: true });
    console.log(`\n✅ ${SKILL_NAME} uninstalled successfully!`);
  } else {
    console.log(`\n⚠ ${SKILL_NAME} not found at ${destination}`);
  }
}

const args = process.argv.slice(2);
const command = args[0] || 'install';
const targetDir = args[1];

if (command === '--help' || command === '-h') {
  console.log(`
Usage: npx @aloha_kaptoxa/jira-task-formatter [command] [target-dir]

Commands:
  install [dir]     Install skill to OpenCode (default: ~/.config/opencode/skills)
  uninstall [dir]   Uninstall skill from OpenCode (default: ~/.config/opencode/skills/jira-task-formatter)
  --help, -h        Show this help

Examples:
  npx @aloha_kaptoxa/jira-task-formatter install
  npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skills
  npx @aloha_kaptoxa/jira-task-formatter uninstall
  `);
} else if (command === 'install') {
  installSkill(targetDir);
} else if (command === 'uninstall') {
  uninstallSkill(targetDir);
} else {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}
