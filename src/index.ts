/**
 * Jira Task Formatter - OpenCode Skill
 * 
 * This is the main entry point for the skill package.
 * The actual skill functionality is in the scripts/ directory
 * and is loaded by OpenCode via the SKILL.md file.
 */

export const skillInfo = {
  name: 'jira-task-formatter',
  version: '1.0.0',
  description: 'Jira Task Formatter OpenCode skill - create Jira issues with templates, validation, and MCP Atlassian integration',
  commands: [
    'jira-task',
    'jira-task config',
    'jira-task epic',
    'jira-task story',
    'jira-task task',
    'jira-task bug',
    'jira-task subtask',
    'jira-task draft full',
    'jira-task draft bt-story',
    'jira-task draft story-subtasks',
    'jira-task validate',
    'jira-task preview',
    'jira-task refresh-cache'
  ],
  mcpTools: [
    'mcp-atlassian.jira_create_issue',
    'mcp-atlassian.jira_batch_create_issues',
    'mcp-atlassian.jira_search',
    'mcp-atlassian.jira_get_project_components',
    'mcp-atlassian.jira_get_sprints_from_board',
    'mcp-atlassian.jira_get_create_fields'
  ],
  issueTypes: [
    'Epic',
    'Story',
    'Task (BT)',
    'Bug',
    'DevTask',
    'AnalysisTask',
    'SubTask',
    'TestingTask',
    'DesignTask',
    'Defect'
  ]
};

export default skillInfo;