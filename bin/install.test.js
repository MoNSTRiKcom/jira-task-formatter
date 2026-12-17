import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

// Mock fs and os modules (keep real path module)
vi.mock('fs');
vi.mock('os');

const mockFs = vi.mocked(fs);
const mockOs = vi.mocked(os);

// Test utilities
function createMockFsStructure(structure) {
  mockFs.existsSync.mockImplementation((p) => {
    const strPath = p.toString();
    return Object.prototype.hasOwnProperty.call(structure, strPath);
  });

  mockFs.statSync.mockImplementation((p) => {
    const strPath = p.toString();
    const item = structure[strPath];
    if (!item) throw new Error('ENOENT');
    return {
      isDirectory: () => item.type === 'dir',
      isFile: () => item.type === 'file',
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
      return children.map((name) => {
        const childPath = `${strPath}/${name}`;
        const child = structure[childPath] || { type: 'file' };
        return {
          name,
          isDirectory: () => child.type === 'dir',
          isFile: () => child.type === 'file',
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

  beforeEach(async () => {
    vi.clearAllMocks();
    mockOs.homedir.mockReturnValue(mockHomeDir);
    const { setDryRun } = await import('./install.js');
    setDryRun(false);
  });

  afterEach(async () => {
    const { setDryRun } = await import('./install.js');
    setDryRun(false);
    vi.resetAllMocks();
  });

  describe('getSkillRoot', () => {
    it('should return package root directory independent of process.cwd()', async () => {
      const { getSkillRoot } = await import('./install.js');
      const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue('/tmp/unrelated-dir');
      try {
        const root = getSkillRoot();
        expect(path.basename(root)).toBe('jira-task-formatter');
        expect(root).not.toBe('/tmp/unrelated-dir');
      } finally {
        cwdSpy.mockRestore();
      }
    });
  });

  describe('detectAvailableAgents', () => {
    it('should detect OpenCode when .config/opencode exists', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'opencode')).toBe(true);
    });

    it('should detect Claude Code when .claude exists', async () => {
      createMockFsStructure({
        '/home/testuser/.claude': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'claudecode')).toBe(true);
    });

    it('should detect Cursor when .cursor exists', async () => {
      createMockFsStructure({
        '/home/testuser/.cursor': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'cursor')).toBe(true);
    });

    it('should detect Hermes when .hermes exists', async () => {
      createMockFsStructure({
        '/home/testuser/.hermes': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'hermes')).toBe(true);
    });

    it('should detect Codex when .codex exists', async () => {
      createMockFsStructure({
        '/home/testuser/.codex': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'codex')).toBe(true);
    });

    it('should detect Antigravity when .gemini/config exists', async () => {
      createMockFsStructure({
        '/home/testuser/.gemini/config': { type: 'dir' },
      });

      const { detectAvailableAgents } = await import('./install.js');
      const agents = detectAvailableAgents();

      expect(agents.some((a) => a.key === 'antigravity')).toBe(true);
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
            mcpServers: { atlassian: { command: 'npx', args: ['mcp-atlassian'] } },
          }),
        },
      });

      const { verifyMCPAtlassian } = await import('./install.js');
      const result = await verifyMCPAtlassian();

      expect(result.success).toBe(true);
    });

    it('should return success when Atlassian MCP found in opencode.jsonc with comments', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode/opencode.jsonc': {
          type: 'file',
          content: `{
            // OpenCode MCP config
            "mcp": {
              "servers": {
                /* Atlassian MCP */
                "atlassian": {
                  "type": "stdio",
                  "env": { "JIRA_URL": "https://company.atlassian.net" }
                }
              }
            }
          }`,
        },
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
            servers: { 'mcp-atlassian': { command: 'npx', args: ['mcp-atlassian'] } },
          }),
        },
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
            mcpServers: { github: { command: 'npx', args: ['@modelcontextprotocol/server-github'] } },
          }),
        },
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
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] },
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
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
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
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
      });

      const { installCursor } = await import('./install.js');
      const result = installCursor(mockSkillRoot);

      expect(result).toContain('.cursor/rules');
      expect(mockFs.writeFileSync).toHaveBeenCalled();
      const writeCall = mockFs.writeFileSync.mock.calls.find((c) => c[0].includes('jira-task.mdc'));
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
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] },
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
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] },
      });

      const { installCodex } = await import('./install.js');
      const result = installCodex(mockSkillRoot);

      expect(result).toContain('.codex/skills/jira-task-formatter');
      expect(mockFs.writeFileSync).toHaveBeenCalled();
      const manifestCall = mockFs.writeFileSync.mock.calls.find((c) => c[0].includes('codex-manifest.json'));
      expect(manifestCall).toBeDefined();
      const manifest = JSON.parse(manifestCall[1]);
      expect(manifest.name).toBe('jira-task-formatter');
      expect(manifest.version).toBe('2.2.0');
    });
  });

  describe('installAntigravity', () => {
    it('should copy required files to antigravity skills dir', async () => {
      createMockFsStructure({
        '/project/jira-task-formatter/SKILL.md': { type: 'file', content: 'skill' },
        '/project/jira-task-formatter/README.md': { type: 'file', content: 'readme' },
        '/project/jira-task-formatter/config': { type: 'dir', children: [] },
        '/project/jira-task-formatter/templates': { type: 'dir', children: [] },
        '/project/jira-task-formatter/drafts': { type: 'dir', children: [] },
        '/project/jira-task-formatter/.opencode': { type: 'dir', children: [] },
      });

      const { installAntigravity } = await import('./install.js');
      const result = installAntigravity(mockSkillRoot);

      expect(result).toContain('.gemini/config/skills/jira-task-formatter');
      expect(mockFs.copyFileSync).toHaveBeenCalled();
    });
  });

  describe('runUninstall & runUninstallAll', () => {
    it('should remove agent files for claudecode', async () => {
      createMockFsStructure({
        '/home/testuser/.claude/agents/jira-task.md': { type: 'file' },
        '/home/testuser/.claude/commands/jira-task.md': { type: 'file' },
        '/home/testuser/.claude/agents/jira-task-support': { type: 'dir', children: [] },
      });

      const { runUninstall } = await import('./install.js');
      await runUninstall('claudecode');

      expect(mockFs.rmSync).toHaveBeenCalledTimes(3);
    });

    it('should not delete custom targetDir itself for claudecode', async () => {
      createMockFsStructure({
        '/custom/agents': { type: 'dir', children: ['jira-task.md', 'other.md'] },
        '/custom/agents/jira-task.md': { type: 'file' },
        '/custom/agents/jira-task-support': { type: 'dir', children: [] },
      });

      const { runUninstall } = await import('./install.js');
      await runUninstall('claudecode', '/custom/agents');

      const removedPaths = mockFs.rmSync.mock.calls.map((c) => c[0]);
      expect(removedPaths).toContain('/custom/agents/jira-task.md');
      expect(removedPaths).toContain('/custom/agents/jira-task-support');
      expect(removedPaths).not.toContain('/custom/agents');
    });

    it('should remove skill directory for opencode', async () => {
      createMockFsStructure({
        '/home/testuser/.config/opencode/skills/jira-task-formatter': { type: 'dir', children: [] },
      });

      const { runUninstall } = await import('./install.js');
      await runUninstall('opencode');

      expect(mockFs.rmSync).toHaveBeenCalledWith(
        '/home/testuser/.config/opencode/skills/jira-task-formatter',
        { recursive: true, force: true }
      );
    });

    it('should remove jira-task.mdc and jira-task-support for cursor without deleting targetDir', async () => {
      createMockFsStructure({
        '/custom/rules': { type: 'dir', children: ['jira-task.mdc', 'jira-task-support'] },
        '/custom/rules/jira-task.mdc': { type: 'file' },
        '/custom/rules/jira-task-support': { type: 'dir', children: [] },
      });

      const { runUninstall } = await import('./install.js');
      const removed = await runUninstall('cursor', '/custom/rules');

      expect(removed).toBe(true);
      const removedPaths = mockFs.rmSync.mock.calls.map((c) => c[0]);
      expect(removedPaths).toContain('/custom/rules/jira-task.mdc');
      expect(removedPaths).toContain('/custom/rules/jira-task-support');
      expect(removedPaths).not.toContain('/custom/rules');
    });

    it('should not remove files when DRY_RUN is enabled', async () => {
      createMockFsStructure({
        '/home/testuser/.cursor/rules/jira-task.mdc': { type: 'file' },
        '/home/testuser/.cursor/rules/jira-task-support': { type: 'dir', children: [] },
      });

      const { runUninstall, setDryRun, isDryRun } = await import('./install.js');
      setDryRun(true);
      expect(isDryRun()).toBe(true);

      const removed = await runUninstall('cursor');
      expect(removed).toBe(true);
      expect(mockFs.rmSync).not.toHaveBeenCalled();
    });

    it('should find and remove cursor and antigravity installations in runUninstallAll', async () => {
      createMockFsStructure({
        '/home/testuser/.cursor/rules/jira-task.mdc': { type: 'file' },
        '/home/testuser/.gemini/config': { type: 'dir', children: ['skills'] },
        '/home/testuser/.gemini/config/skills/jira-task-formatter': { type: 'dir', children: [] },
      });

      const { runUninstallAll } = await import('./install.js');
      const anyRemoved = await runUninstallAll();

      expect(anyRemoved).toBe(true);
      const removedPaths = mockFs.rmSync.mock.calls.map((c) => c[0]);
      expect(removedPaths).toContain('/home/testuser/.cursor/rules/jira-task.mdc');
      expect(removedPaths).toContain('/home/testuser/.gemini/config/skills/jira-task-formatter');
    });
  });

  describe('CLI argument parsing (parseArgs)', () => {
    it('should parse --agent flag correctly', async () => {
      const { parseArgs } = await import('./install.js');
      const { command, flags } = parseArgs(['install', '--agent=claudecode', '--dir=/custom']);

      expect(command).toBe('install');
      expect(flags.agent).toBe('claudecode');
      expect(flags.dir).toBe('/custom');
    });

    it('should parse --agent=antigravity', async () => {
      const { parseArgs } = await import('./install.js');
      const { flags } = parseArgs(['install', '--agent=antigravity']);

      expect(flags.agent).toBe('antigravity');
    });

    it('should not consume positional argument after boolean --dry-run flag', async () => {
      const { parseArgs } = await import('./install.js');
      const { flags, positional } = parseArgs(['install', '--dry-run', 'cursor']);

      expect(flags['dry-run']).toBe(true);
      expect(positional).toEqual(['cursor']);
    });

    it('should parse --verify-mcp=false', async () => {
      const { parseArgs } = await import('./install.js');
      const { flags } = parseArgs(['install', '--verify-mcp=false']);

      expect(flags['verify-mcp']).toBe('false');
    });

    it('should parse --agent value without equals', async () => {
      const { parseArgs } = await import('./install.js');
      const { flags } = parseArgs(['install', '--agent', 'claudecode', '--dir', '/custom']);

      expect(flags.agent).toBe('claudecode');
      expect(flags.dir).toBe('/custom');
    });

    it('should parse -y short flag', async () => {
      const { parseArgs } = await import('./install.js');
      const { flags } = parseArgs(['install', '-y', '--agent=opencode']);

      expect(flags.y).toBe(true);
      expect(flags.agent).toBe('opencode');
    });
  });

  describe('DRY_RUN helpers', () => {
    it('should have DRY_RUN flag and helper functions exported', async () => {
      const {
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
      } = await import('./install.js');

      expect(typeof DRY_RUN).toBe('boolean');
      expect(typeof setDryRun).toBe('function');
      expect(typeof isDryRun).toBe('function');
      expect(typeof dryRunLog).toBe('function');
      expect(typeof dryRunEnsureDir).toBe('function');
      expect(typeof dryRunCopyFile).toBe('function');
      expect(typeof dryRunRemoveDir).toBe('function');
      expect(typeof dryRunRemoveFile).toBe('function');
      expect(typeof dryRunRemove).toBe('function');
      expect(typeof dryRunWriteFile).toBe('function');
    });
  });

  describe('Constants', () => {
    it('should export SKILL_NAME, SKILL_VERSION, and all 6 AGENTS', async () => {
      const { SKILL_NAME, SKILL_VERSION, AGENTS } = await import('./install.js');

      expect(SKILL_NAME).toBe('jira-task-formatter');
      expect(SKILL_VERSION).toBe('2.2.0');
      expect(AGENTS).toHaveProperty('opencode');
      expect(AGENTS).toHaveProperty('claudecode');
      expect(AGENTS).toHaveProperty('cursor');
      expect(AGENTS).toHaveProperty('hermes');
      expect(AGENTS).toHaveProperty('codex');
      expect(AGENTS).toHaveProperty('antigravity');
    });
  });
});
