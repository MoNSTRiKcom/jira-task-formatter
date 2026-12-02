/**
 * MCP Atlassian Client Wrapper
 * 
 * This module provides a TypeScript interface for the MCP Atlassian tools.
 * In the actual skill implementation, these functions will call the MCP tools
 * via the OpenCode agent's tool calling mechanism.
 * 
 * The functions here define the expected input/output types.
 * The actual implementation uses `tools["mcp-atlassian"].jira_*` calls.
 */

export interface JiraIssue {
  key: string;
  id: string;
  summary: string;
  description?: string;
  issueType: string;
  status: string;
  components: Array<{ name: string; id: string }>;
  sprint?: { id: number; name: string; state: string };
  epicLink?: string;
  parent?: { key: string; summary: string };
}

export interface JiraComponent {
  name: string;
  id: string;
  description?: string;
}

export interface JiraSprint {
  id: number;
  name: string;
  state: 'active' | 'future' | 'closed';
  startDate?: string;
  endDate?: string;
  goal?: string;
}

export interface JiraCreateIssueInput {
  project_key: string;
  summary: string;
  issue_type: string;
  description?: string;
  assignee?: string;
  components?: string;
  additional_fields?: string;
}

export interface JiraBatchCreateInput {
  issues: JiraCreateIssueInput[];
  validate_only?: boolean;
}

export interface JiraSearchResult {
  issues: JiraIssue[];
  total: number;
  startAt: number;
  maxResults: number;
}

export interface CreateField {
  id: string;
  name: string;
  required: boolean;
  schema: {
    type: string;
    items?: string;
    system?: string;
    custom?: string;
    customId?: number;
  };
  allowedValues?: Array<{ id: string; name: string }>;
}

/**
 * Search Jira issues using JQL
 * MCP Tool: mcp-atlassian.jira_search
 */
export async function searchIssues(
  jql: string,
  options?: {
    fields?: string;
    limit?: number;
    startAt?: number;
    projectsFilter?: string;
    useDisplayNames?: boolean;
  }
): Promise<JiraSearchResult> {
  // Implementation calls: tools["mcp-atlassian"].jira_search({ jql, ...options })
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Create a single Jira issue
 * MCP Tool: mcp-atlassian.jira_create_issue
 */
export async function createIssue(input: JiraCreateIssueInput): Promise<{ key: string; id: string }> {
  // Implementation calls: tools["mcp-atlassian"].jira_create_issue(input)
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Create multiple Jira issues in batch
 * MCP Tool: mcp-atlassian.jira_batch_create_issues
 */
export async function batchCreateIssues(input: JiraBatchCreateInput): Promise<{
  issues: Array<{ key: string; id: string }>;
  errors?: Array<{ index: number; error: string }>;
}> {
  // Implementation calls: tools["mcp-atlassian"].jira_batch_create_issues(input)
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Get project components
 * MCP Tool: mcp-atlassian.jira_get_project_components
 */
export async function getProjectComponents(projectKey: string): Promise<JiraComponent[]> {
  // Implementation calls: tools["mcp-atlassian"].jira_get_project_components({ project_key: projectKey })
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Get sprints from a board
 * MCP Tool: mcp-atlassian.jira_get_sprints_from_board
 */
export async function getSprintsFromBoard(
  boardId: string,
  state?: 'active' | 'future' | 'closed'
): Promise<JiraSprint[]> {
  // Implementation calls: tools["mcp-atlassian"].jira_get_sprints_from_board({ board_id: boardId, state })
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Get create metadata for an issue type
 * MCP Tool: mcp-atlassian.jira_get_create_fields
 */
export async function getCreateFields(
  projectKey: string,
  issueTypeId: string
): Promise<CreateField[]> {
  // Implementation calls: tools["mcp-atlassian"].jira_get_create_fields({ project_key: projectKey, issue_type_id: issueTypeId })
  throw new Error('MCP tool call - implemented in agent runtime');
}

/**
 * Get a single issue by key
 * MCP Tool: mcp-atlassian.jira_get_issue (via search with key)
 */
export async function getIssue(issueKey: string): Promise<JiraIssue | null> {
  const result = await searchIssues(`key = ${issueKey}`, { fields: '*all', limit: 1 });
  return result.issues[0] ?? null;
}

/**
 * Find epics in project
 */
export async function findEpics(projectKey: string): Promise<JiraIssue[]> {
  const result = await searchIssues(
    `issuetype = Epic AND project = ${projectKey}`,
    { fields: 'key,summary', limit: 50 }
  );
  return result.issues;
}

/**
 * Find stories in project
 */
export async function findStories(projectKey: string): Promise<JiraIssue[]> {
  const result = await searchIssues(
    `issuetype = Story AND project = ${projectKey}`,
    { fields: 'key,summary', limit: 100 }
  );
  return result.issues;
}

/**
 * Find issues in epic (via Epic Link or parent)
 */
export async function findIssuesInEpic(epicKey: string): Promise<JiraIssue[]> {
  const result = await searchIssues(
    `"Epic Link" = ${epicKey} OR parent = ${epicKey}`,
    { fields: 'key,summary,issuetype', limit: 100 }
  );
  return result.issues;
}

/**
 * Check if BT (Task) exists in Epic
 */
export async function checkBtExistsInEpic(epicKey: string): Promise<boolean> {
  const issues = await findIssuesInEpic(epicKey);
  return issues.some(i => i.issueType === 'Task');
}

/**
 * Find subtasks of a story/bug
 */
export async function findSubtasks(parentKey: string): Promise<JiraIssue[]> {
  const result = await searchIssues(
    `parent = ${parentKey} AND issuetype = Subtask`,
    { fields: 'key,summary,issuetype', limit: 50 }
  );
  return result.issues;
}