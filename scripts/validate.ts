import { loadConfig } from './config-manager.js';
import { validateSummary, getFormats } from './format-summary.js';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface IssueInput {
  type: string;
  summary: string;
  description?: string;
  epicLink?: string;
  component?: string;
  sprint?: string;
  parent?: string;
  isSubtask: boolean;
}

const REQUIRED_FIELDS_PARENT = ['summary', 'description', 'epicLink', 'component', 'sprint'];
const REQUIRED_FIELDS_SUBTASK = ['summary', 'component'];

const PARENT_TYPES = ['epic', 'story', 'task', 'bug'];
const SUBTASK_TYPES = ['devtask', 'analysistask', 'subtask', 'testingtask', 'designtask', 'defect'];

export function isParentType(type: string): boolean {
  return PARENT_TYPES.includes(type);
}

export function isSubtaskType(type: string): boolean {
  return SUBTASK_TYPES.includes(type);
}

export function validateIssue(input: IssueInput, configPath?: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const config = configPath ? loadConfig(configPath) : null;
  
  const requiredFields = input.isSubtask ? REQUIRED_FIELDS_SUBTASK : REQUIRED_FIELDS_PARENT;
  
  // Validate summary
  const summaryValidation = validateSummary(input.type, input.summary, configPath);
  if (!summaryValidation.valid) {
    errors.push(`Summary: ${summaryValidation.error}`);
  }
  
  // Check required fields
  for (const field of requiredFields) {
    const value = input[field as keyof IssueInput];
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      // For subtasks, some fields are inherited - don't error if parent provides them
      if (input.isSubtask && (field === 'sprint' || field === 'epicLink')) {
        warnings.push(`Field "${field}" is empty (will be inherited from parent)`);
      } else {
        errors.push(`Required field "${field}" is missing`);
      }
    }
  }
  
  // Validate description for parent types
  if (!input.isSubtask && (!input.description || input.description.trim() === '')) {
    errors.push('Description is required for parent issues (Epic, Story, Task, Bug)');
  }
  
  // Check description template compliance (Wiki + brief)
  if (input.description && !input.isSubtask) {
    const hasWiki = /Wiki:/i.test(input.description);
    const hasBrief = /Кратко:/i.test(input.description);
    if (!hasWiki) warnings.push('Description should contain "Wiki:" with a link');
    if (!hasBrief) warnings.push('Description should contain "Кратко:" with a brief summary');
  }
  
  // Validate component exists in cache (if config available)
  if (config?.cachedComponents?.length && input.component) {
    const componentExists = config.cachedComponents.some(c => c.name === input.component);
    if (!componentExists) {
      warnings.push(`Component "${input.component}" not found in cached components`);
    }
  }
  
  // Validate sprint exists in cache
  if (config?.cachedSprints?.length && input.sprint) {
    const sprintExists = config.cachedSprints.some(s => s.name === input.sprint || String(s.id) === input.sprint);
    if (!sprintExists) {
      warnings.push(`Sprint "${input.sprint}" not found in cached sprints`);
    }
  }
  
  // Validate epic link exists in cache
  if (config?.cachedEpics?.length && input.epicLink) {
    const epicExists = config.cachedEpics.some(e => e.key === input.epicLink);
    if (!epicExists) {
      warnings.push(`Epic "${input.epicLink}" not found in cached epics`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

export function validateBatchIssues(
  issues: IssueInput[],
  configPath?: string
): { allValid: boolean; results: ValidationResult[] } {
  const results = issues.map(issue => validateIssue(issue, configPath));
  const allValid = results.every(r => r.valid);
  return { allValid, results };
}

export function formatValidationResult(result: ValidationResult): string {
  const lines: string[] = [];
  
  if (result.valid) {
    lines.push('✅ Validation passed');
  } else {
    lines.push('❌ Validation failed');
  }
  
  if (result.errors.length > 0) {
    lines.push('\nErrors:');
    for (const error of result.errors) {
      lines.push(`  - ${error}`);
    }
  }
  
  if (result.warnings.length > 0) {
    lines.push('\nWarnings:');
    for (const warning of result.warnings) {
      lines.push(`  ⚠ ${warning}`);
    }
  }
  
  return lines.join('\n');
}

export function getRequiredFields(type: string): string[] {
  if (isParentType(type)) return REQUIRED_FIELDS_PARENT;
  if (isSubtaskType(type)) return REQUIRED_FIELDS_SUBTASK;
  return [];
}

export function getFieldDescriptions(type: string): Record<string, string> {
  const base: Record<string, string> = {
    summary: 'Summary/title of the issue',
    description: 'Description (Wiki link + brief for parents, optional for subtasks)',
    component: 'Component name (from project components)',
    sprint: 'Sprint name or ID'
  };
  
  if (isParentType(type)) {
    return {
      ...base,
      epicLink: 'Epic Link (for Story, Task, Bug) - select from existing epics'
    };
  }
  
  if (isSubtaskType(type)) {
    return {
      ...base,
      parent: 'Parent issue key (Story or Bug) - select from existing issues',
      // epicLink and sprint are inherited
    };
  }
  
  return base;
}