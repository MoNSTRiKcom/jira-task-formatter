#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.join(__dirname, '..');

const SKILL_NAME = 'jira-task-formatter';

function getOpenCodeSkillsDir() {
  // Priority 1: Project-local .opencode/skill/
  const projectSkillDir = path.join(process.cwd(), '.opencode', 'skill');
  if (fs.existsSync(path.join(process.cwd(), '.opencode'))) {
    return projectSkillDir;
  }

  // Priority 2: Global ~/.config/opencode/skill/
  const homeDir = process.env.HOME || process.env.USERPROFILE;
  if (homeDir) {
    return path.join(homeDir, '.config', 'opencode', 'skill');
  }

  throw new Error('Could not determine OpenCode config directory');
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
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

  console.log(`📦 Installing ${SKILL_NAME} skill...`);
  console.log(`   From: ${SKILL_ROOT}`);
  console.log(`   To:   ${destination}`);
  console.log(`   SKILL_ROOT exists: ${fs.existsSync(SKILL_ROOT)}`);

  // Files/dirs to copy
  const itemsToCopy = [
    'SKILL.md',
    'README.md',
    'config',
    'templates',
    'drafts',
    'scripts'
  ];

  // Remove existing installation
  if (fs.existsSync(destination)) {
    console.log('   Removing existing installation...');
    fs.rmSync(destination, { recursive: true, force: true });
  }

  // Ensure parent directory exists
  const parentDir = path.dirname(destination);
  console.log(`   Parent dir: ${parentDir}, exists: ${fs.existsSync(parentDir)}`);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  // Ensure destination exists
  if (!fs.existsSync(destination)) {
    fs.mkdirSync(destination, { recursive: true });
  }
  console.log(`   Destination exists: ${fs.existsSync(destination)}`);

  // Copy each item
  for (const item of itemsToCopy) {
    const srcPath = path.join(SKILL_ROOT, item);
    const destPath = path.join(destination, item);

    console.log(`   Copying: ${srcPath} -> ${destPath} (exists: ${fs.existsSync(srcPath)})`);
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
  console.log(`   /jira-task epic     - Create Epic`);
  console.log(`   /jira-task story    - Create Story`);
  console.log(`   /jira-task draft full   - Full hierarchy draft`);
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

// CLI
const args = process.argv.slice(2);
const command = args[0] || 'install';
const targetDir = args[1];

try {
  switch (command) {
    case 'install':
      installSkill(targetDir);
      break;
    case 'uninstall':
      uninstallSkill(targetDir);
      break;
    case '--help':
    case '-h':
      console.log(`
Usage: npx @aloha_kaptoxa/jira-task-formatter [command] [target-dir]

Commands:
  install [dir]     Install skill to OpenCode (default: auto-detect)
  uninstall [dir]   Uninstall skill from OpenCode
  --help, -h        Show this help

Examples:
  npx @aloha_kaptoxa/jira-task-formatter install
  npx @aloha_kaptoxa/jira-task-formatter install ~/.config/opencode/skill
  npx @aloha_kaptoxa/jira-task-formatter uninstall
      `);
      break;
    default:
      console.error(`Unknown command: ${command}`);
      process.exit(1);
  }
} catch (error) {
  console.error('❌ Error:', error instanceof Error ? error.message : error);
  process.exit(1);
}