import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

// Mock fs and os modules
vi.mock('fs');
vi.mock('os');
vi.mock('path');

const mockFs = vi.mocked(fs);
const mockOs = vi.mocked(os);
const mockPath = vi.mocked(path);

// Test utilities
function createMockFsStructure(structure) {
  mockFs.existsSync.mockImplementation((p) => {
    const strPath = p.toString();
    return structure.hasOwnProperty(strPath);
  });
  
  mockFs.statSync.mockImplementation((p) => {
    const strPath = p.toString();
    const item = structure[strPath];
    if (!item) throw new Error('ENOENT');
    return {
      isDirectory: () => item.type === 'dir',
      isFile: () => item.type === 'file'
    };
  });
  
  mockFs.readFileSync.mockImplementation((p) => {
    const strPath = p.toString();
    const item = structure[strPath];
    if (!item || item.type !== 'file') throw new Error('ENOENT');
    return item.content || '';
  });
  
  mockFs.readdirSync.mockImplementation((p, options) => {
    const strPath = p.toString();
    const item = structure[strPath];
    if (!item || item.type !== 'dir') throw new Error('ENOENT');
    const children = item.children || [];
    if (options?.withFileTypes) {
      return children.map(name => {
        const childPath = `${strPath}/${name}`;
        const child = structure[childPath] || { type: 'file' };
        return {
          name,
          isDirectory: () => child.type === 'dir',
          isFile: () => child.type === 'file'
        };
      });
    }
    return children;
  });
  
  mockFs.mkdirSync.mockImplementation(() => {});
  mockFs.rmSync.mockImplementation(() => {});
  mockFs.copyFileSync.mockImplementation(() => {});
  mockFs.writeFileSync.mockImplementation(() => {});
}

describe('install.js - Universal Installer', () => {
  const mockHomeDir = '/home/testuser';
  const mockSkillRoot = '/project/jira-task-formatter';
  
  beforeEach(() => {
    vi.clearAllMocks();
    mockOs.homedir.mockReturnValue(mockHomeDir);
    mockPath.join.mockImplementation((...args) => args.join('/'));
    mockPath.resolve.mockReturnValue(mockSkillRoot);
  });
  
  afterEach(() => {
    vi.resetAllMocks();
  });
  
  describe('detectAvailableAgents', () => {
    it('should detect OpenCode when .config/opencode exists', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode': { type: 'dir' }
      });
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.some(a => a.key === 'opencode')).toBe(true);
    });
    
    it('should detect Claude Code when .claude exists', async () => {
      createMockFsStructure({
        '/home/testuser/.claude': { type: 'dir' }
      });
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.some(a => a.key === 'claudecode')).toBe(true);
    });
    
    it('should detect Cursor when .cursor exists', async () => {
      createMockFsStructure({
        '/home/testuser/.cursor': { type: 'dir' }
      });
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.some(a => a.key === 'cursor')).toBe(true);
    });
    
    it('should detect Hermes when .hermes exists', async () => {
      createMockFsStructure({
        '/home/testuser/.hermes': { type: 'dir' }
      });
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.some(a => a.key === 'hermes')).toBe(true);
    });
    
    it('should detect Codex when .codex exists', async () => {
      createMockFsStructure({
        '/home/testuser/.codex': { type: 'dir' }
      });
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.some(a => a.key === 'codex')).toBe(true);
    });
    
    it('should return empty array when no agents detected', async () => {
      createMockFsStructure({});
      
      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();
      
      expect(agents.length).toBe(0);
    });
  });
  
  describe('verifyMCPAtlassian', () => {
    it('should return success when Atlassian MCP found in opencode config', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode/mcp.json': { 
          type: 'file', 
          content: JSON.stringify({ 
            mcpServers: { atlassian: { command: 'npx', args: ['@modelcontextprotocol/server-atlassian'] } } 
          }) 
        }
      });
      
      const { verifyMCPAtlassian } = await import('./install.js');
      const result = await verifyMCPAtlassian();
      
      expect(result.success).toBe(true);
    });
    
    it('should return success when Atlassian MCP found in claude config', async () => {
      createMockFsStructure({
        '/home/testuser/.claude/mcp.json': { 
          type: 'file', 
          content: JSON.stringify({ 
            servers: { 'mcp-atlassian': { command: 'npx', args: ['@modelcontextprotocol/server-atlassian'] } } 
          }) 
        }
      });
      
      const { verifyMCPAtlassian } = await import('./install.js');
      const result = await verifyMCPAtlassian();
      
      expect(result.success).toBe(true);
    });
    
    it('should fail when no MCP config found', async () => {
      createMockFsStructure({});
      
      const { verifyMCPAtlassian } = await import('./install.js');
      const result = await verifyMCPAtlassian();
      
      expect(result.success).toBe(false);
      expect(result.reason).toBe('no-config');
    });
    
    it('should fail when MCP config exists but no Atlassian server', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode/mcp.json': { 
          type: 'file', 
          content: JSON.stringify({ 
            mcpServers: { github: { command: 'npx', args: ['@modelcontextprotocol/server-github'] } } 
          }) 
        }
      });
      
      const { verifyMCPAtlassian } = await import('./install.js');
      const result = await verifyMCPAtlassian();
      
      expect(result.success).toBe(false);
      expect(result.reason).toBe('no-atlassian');
    });
  });
  
  describe('installOpenCode', () => {
    it('should copy all required files', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
        '/project/jira-task-formatter/README.md': { type: 'file', content: 'readme' },
        '/project/jira-task-formatter/config': { type: 'dir', children: ['schema.json'] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] }
      });
      
      const { installOpenCode } = await import('./install.js');
      const result = installOpenCode(mockSkillRoot, '/custom/path');
      
      expect(result).toBe('/custom/path');
      expect(mockFs.copyFileSync).toHaveBeenCalled();
      expect(mockFs.mkdirSync).toHaveBeenCalled();
    });
  });
  
  describe('installClaudeCode', () => {
    it('should create agent and command files', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
        '/project/jira-task-formatter/.opencode/command/jira-task.md': { type: 'file', content: 'command' },
        '/project/jira-task-formatter/config': { type: 'dir', children: [] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] }
      });
      
      const { installClaudeCode } = await import('./install.js');
      const result = installClaudeCode(mockSkillRoot);
      
      expect(result).toHaveProperty('agentsDir');
      expect(result).toHaveProperty('commandsDir');
      expect(mockFs.copyFileSync).toHaveBeenCalledTimes(2); // agent + command
    });
  });
  
  describe('installCursor', () => {
    it('should create .mdc rule with frontmatter', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/.opencode/command/jira-task.md': { type: 'file', content: 'command content' },
        '/project/jira-task-formatter/config': { type: 'dir', children: [] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' }
      });
      
      const { installCursor } = await import('./install.js');
      const result = installCursor(mockSkillRoot);
      
      expect(result).toContain('.cursor/rules');
      expect(mockFs.writeFileSync).toHaveBeenCalled();
      const writeCall = mockFs.writeFileSync.mock.calls.find(c => c[0].includes('jira-task.mdc'));
      expect(writeCall).toBeDefined();
      expect(writeCall[1]).toContain('description: Jira Task Formatter');
      expect(writeCall[1]).toContain('alwaysApply: false');
    });
  });
  
  describe('installHermes', () => {
    it('should copy required files to hermes skills dir', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
        '/project/jira-task-formatter/README.md': { type: 'file', content: 'readme' },
        '/project/jira-task-formatter/config': { type: 'dir', children: [] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] }
      });
      
      const { installHermes } = await import('./install.js');
      const result = installHermes(mockSkillRoot);
      
      expect(result).toContain('.hermes/skills/jira-task-formatter');
    });
  });
  
  describe('installCodex', () => {
    it('should copy required files and create manifest', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
        '/project/jira-task-formatter/README.md': { type: 'file', content: 'readme' },
        '/project/jira-task-formatter/config': { type: 'dir', children: [] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] }
      });
      
      const { installCodex } = await import('./install.js');
      const result = installCodex(mockSkillRoot);
      
      expect(result).toContain('.codex/skills/jira-task-formatter');
      expect(mockFs.writeFileSync).toHaveBeenCalled();
      const manifestCall = mockFs.writeFileSync.mock.calls.find(c => c[0].includes('codex-manifest.json'));
      expect(manifestCall).toBeDefined();
      const manifest = JSON.parse(manifestCall[1]);
      expect(manifest.name).toBe('jira-task-formatter');
      expect(manifest.version).toBe('2.0.10');
    });
  });
  
  describe('runUninstall', () => {
    it('should remove agent files for claudecode', async () => {
      createMockFsStructure({
        '/home/testuser/.claude/agents/jira-task.md': { type: 'file' },
        '/home/testuser/.claude/commands/jira-task.md': { type: 'file' },
        '/home/testuser/.claude/agents/jira-task-support': { type: 'dir', children: [] }
      });
      
      const { runUninstall } = await import('./install.js');
      await runUninstall('claudecode');
      
      expect(mockFs.rmSync).toHaveBeenCalledTimes(3);
    });
    
    it('should remove skill directory for opencode', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode/skills/jira-task-formatter': { type: 'dir', children: [] }
      });
      
      const { runUninstall } = await import('./install.js');
      await runUninstall('opencode');
      
      expect(mockFs.rmSync).toHaveBeenCalled();
    });
  });
  
  // This replicates the exact parsing logic from install.js
  function parseArgs(args) {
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
          if (nextArg && !nextArg.startsWith('--')) {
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
    return { flags, positional };
  }
  
  describe('CLI argument parsing logic', () => {
    it('should parse --agent flag correctly', () => {
      const args = ['install', '--agent=claudecode', '--dir=/custom'];
      const { flags } = parseArgs(args);
      
      expect(flags.agent).toBe('claudecode');
      expect(flags.dir).toBe('/custom');
    });
    
    it('should parse --dry-run flag', () => {
      const args = ['install', '--dry-run', '--agent=opencode'];
      const { flags } = parseArgs(args);
      
      expect(flags['dry-run']).toBe(true);
    });
    
    it('should parse --verify-mcp=false', () => {
      const args = ['install', '--verify-mcp=false'];
      const { flags } = parseArgs(args);
      
      expect(flags['verify-mcp']).toBe('false');
    });
    
    it('should parse --agent value without equals', () => {
      const args = ['install', '--agent', 'claudecode', '--dir', '/custom'];
      const { flags } = parseArgs(args);
      
      expect(flags.agent).toBe('claudecode');
      expect(flags.dir).toBe('/custom');
    });
    
    it('should parse -y short flag', () => {
      const args = ['install', '-y', '--agent=opencode'];
      const { flags } = parseArgs(args);
      
      expect(flags.y).toBe(true);
      expect(flags.agent).toBe('opencode');
    });
  });
  
  describe('DRY_RUN helpers', () => {
    it('should have DRY_RUN flag and helper functions exported', async () => {
      const { 
        DRY_RUN, 
        dryRunLog, 
        dryRunEnsureDir, 
        dryRunCopyFile, 
        dryRunRemoveDir, 
        dryRunWriteFile 
      } = await import('./install.js');
      
      expect(typeof DRY_RUN).toBe('boolean');
      expect(typeof dryRunLog).toBe('function');
      expect(typeof dryRunEnsureDir).toBe('function');
      expect(typeof dryRunCopyFile).toBe('function');
      expect(typeof dryRunRemoveDir).toBe('function');
      expect(typeof dryRunWriteFile).toBe('function');
    });
  });
  
  describe('Constants', () => {
    it('should export SKILL_NAME and SKILL_VERSION', async () => {
      const { SKILL_NAME, SKILL_VERSION, AGENTS } = await import('./install.js');
      
      expect(SKILL_NAME).toBe('jira-task-formatter');
      expect(SKILL_VERSION).toBe('2.0.10');
      expect(AGENTS).toHaveProperty('opencode');
      expect(AGENTS).toHaveProperty('claudecode');
      expect(AGENTS).toHaveProperty('cursor');
      expect(AGENTS).toHaveProperty('hermes');
      expect(AGENTS).toHaveProperty('codex');
    });
  });
});