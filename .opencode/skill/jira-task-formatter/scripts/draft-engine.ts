import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { JiraIssue, JiraCreateIssueInput, JiraBatchCreateInput } from './mcp-client.js';
import { resolveInheritance, toCreateIssueInput } from './inheritance.js';
import { formatSummary, FormattedSummary } from './format-summary.js';
import { loadConfig } from './config-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface DraftTemplate {
  name: string;
  description: string;
  hierarchy: DraftNode[];
  batchCreate: boolean;
}

export interface DraftNode {
  level: number;
  type: string;
  key: string;
  summary: {
    source: 'user_input' | 'user_input_optional' | 'precondition' | 'inherit' | 'placeholder';
    prompt?: string;
    defaultTemplate?: string;
    placeholder?: string;
    ref?: string;
  };
  fields: {
    component?: { source: 'user_select' | 'inherit' | 'precondition' | 'placeholder'; from?: string; prompt?: string; ref?: string };
    sprint?: { source: 'user_select' | 'inherit' | 'precondition' | 'placeholder'; from?: string; prompt?: string; ref?: string };
    epicLink?: { source: 'placeholder' | 'precondition'; ref?: string };
    parent?: { source: 'placeholder' | 'precondition'; ref?: string };
  };
  parent?: string;
  condition?: string;
  checkJql?: string;
}

export interface DraftContext {
  projectKey: string;
  boardId?: string;
  userInputs: Record<string, string>;
  preconditions: Record<string, JiraIssue>;
  createdIssues: Record<string, JiraIssue>;
  configPath?: string;
}

export interface DraftResult {
  success: boolean;
  issues: Array<{ key: string; id: string; type: string; summary: string }>;
  errors?: string[];
  markdownPreview: string;
}

/**
 * Load draft template from JSON file
 */
export function loadDraftTemplate(templateName: string): DraftTemplate {
  const templatePath = path.join(__dirname, '../drafts', `${templateName}.json`);
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Draft template not found: ${templateName}`);
  }
  const content = fs.readFileSync(templatePath, 'utf-8');
  return JSON.parse(content) as DraftTemplate;
}

/**
 * Generate markdown preview for draft
 */
export function generateMarkdownPreview(
  template: DraftTemplate,
  context: DraftContext
): string {
  const lines: string[] = [];
  lines.push(`# 📋 Черновик: ${template.name}`);
  lines.push('');
  lines.push(template.description);
  lines.push('');
  
  for (const node of template.hierarchy) {
    const indent = '  '.repeat(node.level - 1);
    const issueType = node.type.toUpperCase();
    
    // Get summary
    let summary = '';
    if (context.createdIssues[node.key]) {
      summary = context.createdIssues[node.key].summary;
    } else if (context.userInputs[node.key]) {
      summary = context.userInputs[node.key];
    } else if (node.summary.defaultTemplate) {
      summary = node.summary.defaultTemplate
        .replace('{epic_goal}', context.userInputs.epic || '')
        .replace('{story_name}', context.userInputs.story || '');
    } else {
      summary = node.summary.placeholder || '[не задано]';
    }
    
    lines.push(`${indent}## ${issueType} (${node.key})`);
    lines.push(`${indent}- **Summary:** ${summary}`);
    lines.push(`${indent}- **Type:** ${getJiraIssueType(node.type)}`);
    
    // Fields
    const component = resolveFieldValue('component', node, context);
    const sprint = resolveFieldValue('sprint', node, context);
    const epicLink = resolveFieldValue('epicLink', node, context);
    const parent = resolveFieldValue('parent', node, context);
    
    if (component) lines.push(`${indent}- **Component:** ${component}`);
    if (sprint) lines.push(`${indent}- **Sprint:** ${sprint}`);
    if (epicLink) lines.push(`${indent}- **Epic Link:** ${epicLink}`);
    if (parent) lines.push(`${indent}- **Parent:** ${parent}`);
    
    lines.push('');
  }
  
  return lines.join('\n');
}

function getJiraIssueType(type: string): string {
  const mapping: Record<string, string> = {
    epic: 'Epic',
    story: 'Story',
    task: 'Task',
    bug: 'Bug',
    devtask: 'Subtask',
    analysistask: 'Subtask',
    subtask: 'Subtask',
    testingtask: 'Subtask',
    designtask: 'Subtask',
    defect: 'Subtask'
  };
  return mapping[type] || type;
}

function resolveFieldValue(field: string, node: DraftNode, context: DraftContext): string {
  const fieldDef = node.fields[field as keyof DraftNode['fields']];
  if (!fieldDef) return '';
  
  switch (fieldDef.source) {
    case 'inherit':
      if (fieldDef.from && context.createdIssues[fieldDef.from]) {
        const parentIssue = context.createdIssues[fieldDef.from];
        if (field === 'component' && parentIssue.components?.length) {
          return parentIssue.components[0].name;
        }
        if (field === 'sprint' && parentIssue.sprint) {
          return parentIssue.sprint.name;
        }
      }
      return `[наследуется от ${fieldDef.from}]`;
      
    case 'precondition':
      if (fieldDef.ref && context.preconditions[fieldDef.ref]) {
        const pre = context.preconditions[fieldDef.ref];
        if (field === 'epicLink') return pre.key;
        if (field === 'parent') return pre.key;
        if (field === 'component' && pre.components?.length) return pre.components[0].name;
        if (field === 'sprint' && pre.sprint) return pre.sprint.name;
      }
      return `[от precondition]`;
      
    case 'placeholder':
      return fieldDef.ref || '[placeholder]';
      
    default:
      return '';
  }
}

/**
 * Build batch create payload from draft template and context
 */
export function buildBatchCreatePayload(
  template: DraftTemplate,
  context: DraftContext
): JiraBatchCreateInput {
  const issues: JiraCreateIssueInput[] = [];
  
  // Process nodes in level order
  const sortedNodes = [...template.hierarchy].sort((a, b) => a.level - b.level);
  
  for (const node of sortedNodes) {
    // Check condition
    if (node.condition === 'check_existing_bt' && node.checkJql) {
      // This would need MCP check at runtime - skip for now, handle in engine
    }
    
    // Get summary
    const summary = getNodeSummary(node, context);
    if (!summary) continue; // Skip if optional and not provided
    
    // Get description
    const description = getNodeDescription(node, context);
    
    // Resolve inherited fields
    let inherited: ReturnType<typeof resolveInheritance> = {};
    const parentKey = node.parent ? context.createdIssues[node.parent]?.key : undefined;
    
    if (parentKey) {
      const parentIssue = context.createdIssues[node.parent];
      if (parentIssue) {
        inherited = resolveInheritance(parentIssue, { addDraftLabel: true });
      }
    } else if (node.fields.epicLink?.source === 'precondition' && node.fields.epicLink.ref) {
      // Epic link from precondition
      const epicIssue = context.preconditions[node.fields.epicLink.ref];
      if (epicIssue) {
        inherited = {
          component: epicIssue.components?.[0]?.name,
          sprint: epicIssue.sprint?.name,
          epicLink: epicIssue.key,
          labels: ['draft']
        };
      }
    }
    
    // Merge with user-provided fields
    const component = resolveFieldValue('component', node, context) || inherited.component;
    const sprint = resolveFieldValue('sprint', node, context) || inherited.sprint;
    const epicLink = resolveFieldValue('epicLink', node, context) || inherited.epicLink;
    const parent = resolveFieldValue('parent', node, context) || parentKey;
    
    // Build issue input
    const issueInput = toCreateIssueInput(
      context.projectKey,
      summary,
      getJiraIssueType(node.type),
      description,
      inherited,
      component,
      sprint,
      parent,
      node.type !== 'epic' && node.type !== 'story' && node.type !== 'task' && node.type !== 'bug'
    );
    
    issues.push(issueInput);
  }
  
  return { issues, validate_only: false };
}

function getNodeSummary(node: DraftNode, context: DraftContext): string {
  // Check if already created
  if (context.createdIssues[node.key]) {
    return context.createdIssues[node.key].summary;
  }
  
  // Check user input
  if (context.userInputs[node.key]) {
    return context.userInputs[node.key];
  }
  
  // Check if optional
  if (node.summary.source === 'user_input_optional' && !context.userInputs[node.key]) {
    // Return default template if available
    if (node.summary.defaultTemplate) {
      return node.summary.defaultTemplate
        .replace('{epic_goal}', context.userInputs.epic || '')
        .replace('{story_name}', context.userInputs.story || '');
    }
    return ''; // Skip optional
  }
  
  // Return placeholder
  return node.summary.placeholder || '';
}

function getNodeDescription(node: DraftNode, context: DraftContext): string | undefined {
  // For parent types, use template
  if (['epic', 'story', 'task', 'bug'].includes(node.type)) {
    const config = context.configPath ? loadConfig(context.configPath) : null;
    const template = config?.descriptionTemplate || 'Wiki: {wikiUrl}\n\nКратко: {brief}';
    // For drafts, description can be minimal
    return template.replace('{wikiUrl}', '').replace('{brief}', '');
  }
  return undefined;
}

/**
 * Execute draft creation via MCP batch create
 * This is the main entry point called from the CLI
 */
export async function executeDraft(
  templateName: string,
  context: DraftContext,
  mcpBatchCreate: (input: JiraBatchCreateInput) => Promise<{
    issues: Array<{ key: string; id: string }>;
    errors?: Array<{ index: number; error: string }>;
  }>
): Promise<DraftResult> {
  const template = loadDraftTemplate(templateName);
  
  // First pass: validate with validate_only: true
  const validationPayload = buildBatchCreatePayload(template, context);
  validationPayload.validate_only = true;
  
  try {
    await mcpBatchCreate(validationPayload);
  } catch (error) {
    return {
      success: false,
      issues: [],
      errors: [`Validation failed: ${error}`],
      markdownPreview: generateMarkdownPreview(template, context)
    };
  }
  
  // Second pass: actual creation
  const createPayload = buildBatchCreatePayload(template, context);
  createPayload.validate_only = false;
  
  try {
    const result = await mcpBatchCreate(createPayload);
    
    // Map created issues back to nodes
    const createdIssues: Array<{ key: string; id: string; type: string; summary: string }> = [];
    let issueIndex = 0;
    
    for (const node of template.hierarchy.sort((a, b) => a.level - b.level)) {
      const summary = getNodeSummary(node, context);
      if (!summary) continue;
      
      if (result.issues[issueIndex]) {
        createdIssues.push({
          key: result.issues[issueIndex].key,
          id: result.issues[issueIndex].id,
          type: node.type,
          summary
        });
        issueIndex++;
      }
    }
    
    // Handle any errors
    if (result.errors && result.errors.length > 0) {
      return {
        success: false,
        issues: createdIssues,
        errors: result.errors.map(e => `Issue ${e.index}: ${e.error}`),
        markdownPreview: generateMarkdownPreview(template, context)
      };
    }
    
    return {
      success: true,
      issues: createdIssues,
      markdownPreview: generateMarkdownPreview(template, context)
    };
  } catch (error) {
    return {
      success: false,
      issues: [],
      errors: [`Creation failed: ${error}`],
      markdownPreview: generateMarkdownPreview(template, context)
    };
  }
}

/**
 * Get available draft templates
 */
export function getAvailableDrafts(): string[] {
  const draftsDir = path.join(__dirname, '../drafts');
  if (!fs.existsSync(draftsDir)) return [];
  
  return fs.readdirSync(draftsDir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''));
}