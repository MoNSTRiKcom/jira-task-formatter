import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface JiraConfig {
  projectKey: string;
  boardId?: string;
  cachedComponents: Array<{ name: string; id: string }>;
  cachedEpics: Array<{ key: string; summary: string }>;
  cachedSprints: Array<{ id: number; name: string; state: string }>;
  summaryFormats: Record<string, string>;
  descriptionTemplate: string;
  requiredFields: {
    parent: string[];
    subtask: string[];
  };
  issueTypeMapping: Record<string, string>;
}

const DEFAULT_CONFIG: Omit<JiraConfig, 'projectKey'> = {
  boardId: undefined,
  cachedComponents: [],
  cachedEpics: [],
  cachedSprints: [],
  summaryFormats: {
    epic: "{goal}",
    story: "{title}",
    task: "D: {app? - }{what}",
    bug: "{prefix}: {app? - }{what}",
    devtask: "D: {what}",
    analysistask: "Аналитика{: what}",
    subtask: "{what}",
    testingtask: "{what}",
    designtask: "{what}",
    defect: "{what}"
  },
  descriptionTemplate: "Wiki: {wikiUrl}\n\nКратко: {brief}",
  requiredFields: {
    parent: ["summary", "description", "epicLink", "component", "sprint"],
    subtask: ["summary", "component"]
  },
  issueTypeMapping: {
    epic: "Epic",
    story: "Story",
    task: "Task",
    bug: "Bug",
    devtask: "Subtask",
    analysistask: "Subtask",
    subtask: "Subtask",
    testingtask: "Subtask",
    designtask: "Subtask",
    defect: "Subtask"
  }
};

const CONFIG_FILENAME = '.jira-config.json';

export function getConfigPath(projectRoot: string = process.cwd()): string {
  return path.join(projectRoot, CONFIG_FILENAME);
}

export function loadConfig(projectRoot: string = process.cwd()): JiraConfig | null {
  const configPath = getConfigPath(projectRoot);
  if (!fs.existsSync(configPath)) {
    return null;
  }
  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(content) as JiraConfig;
  } catch (error) {
    console.error('Failed to load config:', error);
    return null;
  }
}

export function saveConfig(config: JiraConfig, projectRoot: string = process.cwd()): void {
  const configPath = getConfigPath(projectRoot);
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

export function createDefaultConfig(projectKey: string, boardId?: string): JiraConfig {
  return {
    projectKey,
    boardId,
    ...DEFAULT_CONFIG
  };
}

export function updateCache(
  config: JiraConfig,
  updates: Partial<Pick<JiraConfig, 'cachedComponents' | 'cachedEpics' | 'cachedSprints'>>
): JiraConfig {
  return {
    ...config,
    ...updates
  };
}

export function getProjectKey(config: JiraConfig | null): string | null {
  return config?.projectKey ?? null;
}

export function isConfigured(config: JiraConfig | null): boolean {
  return config !== null && !!config.projectKey;
}

export async function promptForConfig(): Promise<{ projectKey: string; boardId?: string }> {
  // This will be called from the interactive CLI
  // The actual prompting is done in the main CLI script
  return { projectKey: '', boardId: undefined };
}