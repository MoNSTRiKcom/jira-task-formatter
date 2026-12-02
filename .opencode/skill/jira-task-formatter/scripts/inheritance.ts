import { JiraIssue } from './mcp-client.js';

export interface InheritedFields {
  component?: string;
  sprint?: string;
  epicLink?: string;
  labels?: string[];
}

/**
 * Resolve inherited fields from parent issue
 * 
 * For subtasks:
 * - component: copied from parent
 * - sprint: copied from parent  
 * - epicLink: resolved via parent chain (parent -> epic)
 * - labels: optional, can add 'draft' label
 */
export function resolveInheritance(
  parentIssue: JiraIssue,
  options?: { addDraftLabel?: boolean }
): InheritedFields {
  const inherited: InheritedFields = {};
  
  // Component: use first component from parent
  if (parentIssue.components?.length > 0) {
    inherited.component = parentIssue.components[0].name;
  }
  
  // Sprint: copy from parent
  if (parentIssue.sprint) {
    inherited.sprint = parentIssue.sprint.name;
  }
  
  // Epic Link: resolve via parent chain
  // If parent is Story/Bug with epicLink, use that
  // If parent is Epic, use parent key
  if (parentIssue.epicLink) {
    inherited.epicLink = parentIssue.epicLink;
  } else if (parentIssue.issueType === 'Epic') {
    inherited.epicLink = parentIssue.key;
  } else if (parentIssue.parent?.key) {
    // Could recursively resolve, but for now just note it needs resolution
    inherited.epicLink = `{{RESOLVE_FROM_PARENT:${parentIssue.parent.key}}}`;
  }
  
  // Labels
  if (options?.addDraftLabel) {
    inherited.labels = ['draft'];
  }
  
  return inherited;
}

/**
 * Build additional_fields JSON for Jira create issue
 * Handles Epic Link, Parent, and custom fields
 */
export function buildAdditionalFields(
  inherited: InheritedFields,
  issueType: string,
  isSubtask: boolean
): Record<string, any> {
  const fields: Record<string, any> = {};
  
  if (isSubtask) {
    // For subtasks, parent is required
    // Note: parent key will be resolved at batch creation time
    if (inherited.epicLink && !inherited.epicLink.startsWith('{{RESOLVE')) {
      // Epic Link can be set on subtasks too
      fields.epic_link = inherited.epicLink;
    }
  } else {
    // For parent types (Story, Task, Bug), epic_link is used
    if (inherited.epicLink && !inherited.epicLink.startsWith('{{RESOLVE')) {
      fields.epic_link = inherited.epicLink;
    }
  }
  
  if (inherited.labels?.length) {
    fields.labels = inherited.labels;
  }
  
  return fields;
}

/**
 * Convert inherited fields to Jira create issue input
 */
export function toCreateIssueInput(
  projectKey: string,
  summary: string,
  issueType: string,
  description: string | undefined,
  inherited: InheritedFields,
  component?: string,
  sprint?: string,
  parentKey?: string,
  isSubtask: boolean = false
): {
  project_key: string;
  summary: string;
  issue_type: string;
  description?: string;
  components?: string;
  additional_fields?: string;
} {
  const input: {
    project_key: string;
    summary: string;
    issue_type: string;
    description?: string;
    components?: string;
    additional_fields?: string;
  } = {
    project_key: projectKey,
    summary,
    issue_type: issueType
  };
  
  if (description) {
    input.description = description;
  }
  
  // Component: use explicit or inherited
  const finalComponent = component || inherited.component;
  if (finalComponent) {
    input.components = finalComponent;
  }
  
  // Build additional fields
  const additionalFields = buildAdditionalFields(inherited, issueType, isSubtask);
  
  // Add parent for subtasks
  if (isSubtask && parentKey) {
    additionalFields.parent = parentKey;
  }
  
  // Add sprint if available (custom field)
  // Note: Sprint field is usually customfield_10014 or similar
  // We'll add it as a custom field if sprint is provided
  if (sprint || inherited.sprint) {
    const finalSprint = sprint || inherited.sprint;
    if (finalSprint && !finalSprint.startsWith('{{')) {
      // Try to add as custom field - actual ID resolved at runtime
      additionalFields.customfield_10014 = finalSprint;
    }
  }
  
  if (Object.keys(additionalFields).length > 0) {
    input.additional_fields = JSON.stringify(additionalFields);
  }
  
  return input;
}

/**
 * Resolve epic link for a story/task/bug from parent chain
 */
export async function resolveEpicLink(
  issueKey: string,
  getIssue: (key: string) => Promise<JiraIssue | null>
): Promise<string | null> {
  const issue = await getIssue(issueKey);
  if (!issue) return null;
  
  // Direct epic link
  if (issue.epicLink) return issue.epicLink;
  
  // Parent is Epic
  if (issue.parent?.key && issue.issueType === 'Epic') return issue.parent.key;
  
  // Recurse to parent
  if (issue.parent?.key) {
    return resolveEpicLink(issue.parent.key, getIssue);
  }
  
  return null;
}

/**
 * Merge user-provided fields with inherited fields
 * User fields take precedence
 */
export function mergeFields(
  userFields: Partial<InheritedFields>,
  inheritedFields: InheritedFields
): InheritedFields {
  return {
    component: userFields.component ?? inheritedFields.component,
    sprint: userFields.sprint ?? inheritedFields.sprint,
    epicLink: userFields.epicLink ?? inheritedFields.epicLink,
    labels: [...(inheritedFields.labels || []), ...(userFields.labels || [])]
  };
}