#!/usr/bin/env node

import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { loadConfig, saveConfig, createDefaultConfig, updateCache, isConfigured, getConfigPath } from './config-manager.js';
import { formatSummary, validateSummary, getFormats, getGuidelines, getExamples, getPlaceholderHints } from './format-summary.js';
import { validateIssue, validateBatchIssues, formatValidationResult, isParentType, isSubtaskType, getRequiredFields, getFieldDescriptions } from './validate.js';
import { executeDraft, getAvailableDrafts, loadDraftTemplate, generateMarkdownPreview } from './draft-engine.js';
import { JiraIssue, JiraCreateIssueInput, JiraBatchCreateInput } from './mcp-client.js';
import { resolveInheritance, toCreateIssueInput, mergeFields } from './inheritance.js';

interface CliContext {
  configPath: string;
  config: ReturnType<typeof loadConfig>;
  rl: readline.Interface;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'menu';
  const subcommand = args[1];
  
  const configPath = getConfigPath();
  const config = loadConfig();
  const rl = readline.createInterface({ input, output });
  
  const context: CliContext = { configPath, config, rl };
  
  try {
    switch (command) {
      case 'config':
        await handleConfig(context);
        break;
      case 'epic':
        await handleCreateIssue(context, 'epic');
        break;
      case 'story':
        await handleCreateIssue(context, 'story');
        break;
      case 'task':
        await handleCreateIssue(context, 'task');
        break;
      case 'bug':
        await handleCreateIssue(context, 'bug');
        break;
      case 'subtask':
        await handleCreateSubtask(context);
        break;
      case 'draft':
        await handleDraft(context, subcommand);
        break;
      case 'validate':
        await handleValidate(context);
        break;
      case 'preview':
        await handlePreview(context);
        break;
      case 'refresh-cache':
        await handleRefreshCache(context);
        break;
      case 'menu':
      default:
        await handleMenu(context);
        break;
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    rl.close();
  }
}

async function handleMenu(context: CliContext) {
  const { rl, config } = context;
  
  if (!isConfigured(config)) {
    console.log('⚙️  Jira Task Formatter не настроен. Запускаем конфигурацию...\n');
    await handleConfig(context);
    return;
  }
  
  console.log('\n📋 Jira Task Formatter');
  console.log('======================');
  console.log(`Project: ${config?.projectKey}`);
  console.log('');
  console.log('Команды:');
  console.log('  1. epic          - Создать Epic');
  console.log('  2. story         - Создать Story');
  console.log('  3. task          - Создать Task (BT)');
  console.log('  4. bug           - Создать Bug');
  console.log('  5. subtask       - Создать подзадачу');
  console.log('  6. draft full    - Полный черновик (Epic + BT + Story + Subtasks)');
  console.log('  7. draft bt-story - Epic есть → BT + Story');
  console.log('  8. draft story-subtasks - Story есть → Subtasks');
  console.log('  9. validate      - Валидация JSON');
  console.log('  10. preview      - Превью без создания');
  console.log('  11. config       - Переконфигурация');
  console.log('  12. refresh-cache - Обновить кэш');
  console.log('  0. Exit');
  console.log('');
  
  const choice = await rl.question('Выберите действие: ');
  
  switch (choice.trim()) {
    case '1': await handleCreateIssue(context, 'epic'); break;
    case '2': await handleCreateIssue(context, 'story'); break;
    case '3': await handleCreateIssue(context, 'task'); break;
    case '4': await handleCreateIssue(context, 'bug'); break;
    case '5': await handleCreateSubtask(context); break;
    case '6': await handleDraft(context, 'full'); break;
    case '7': await handleDraft(context, 'bt-story'); break;
    case '8': await handleDraft(context, 'story-subtasks'); break;
    case '9': await handleValidate(context); break;
    case '10': await handlePreview(context); break;
    case '11': await handleConfig(context); break;
    case '12': await handleRefreshCache(context); break;
    case '0': console.log('До свидания!'); break;
    default: console.log('Неверный выбор'); await handleMenu(context);
  }
}

async function handleConfig(context: CliContext) {
  const { rl, configPath } = context;
  
  console.log('\n⚙️  Конфигурация Jira Task Formatter');
  console.log('====================================\n');
  
  const projectKey = await rl.question('Project Key (например, PROJ, DEV, ACV2): ');
  if (!projectKey.trim()) {
    console.log('❌ Project Key обязателен');
    return;
  }
  
  const boardId = await rl.question('Board ID (опционально, для спринтов, Enter для пропуска): ');
  
  const newConfig = createDefaultConfig(projectKey.trim().toUpperCase(), boardId.trim() || undefined);
  saveConfig(newConfig, configPath);
  
  console.log(`\n✅ Конфигурация сохранена в ${configPath}`);
  console.log(`Project Key: ${newConfig.projectKey}`);
  if (newConfig.boardId) console.log(`Board ID: ${newConfig.boardId}`);
}

async function handleCreateIssue(context: CliContext, type: string) {
  const { rl, config } = context;
  
  if (!isConfigured(config)) {
    console.log('❌ Сначала настройте проект: /jira-task config');
    return;
  }
  
  console.log(`\n📝 Создание ${getTypeName(type)}`);
  console.log('========================\n');
  
  // Get summary with guidelines
  const guidelines = getGuidelines(type);
  const examples = getExamples(type);
  const hints = getPlaceholderHints(type);
  
  console.log(`Формат: ${guidelines}`);
  console.log(`Примеры: ${examples.join(', ')}`);
  console.log(`Подсказки: ${hints.join(', ')}\n`);
  
  let summary = '';
  let valid = false;
  
  while (!valid) {
    summary = await rl.question('Summary: ');
    const validation = validateSummary(type, summary);
    if (validation.valid) {
      valid = true;
    } else {
      console.log(`❌ ${validation.error}\n`);
    }
  }
  
  // Description for parent types
  let description = '';
  if (isParentType(type)) {
    console.log('\nDescription (Wiki ссылка + кратко):');
    const wikiUrl = await rl.question('Wiki URL: ');
    const brief = await rl.question('Кратко: ');
    description = `Wiki: ${wikiUrl}\n\nКратко: ${brief}`;
  }
  
  // Epic Link for Story, Task, Bug
  let epicLink = '';
  if (['story', 'task', 'bug'].includes(type)) {
    console.log('\nВыбор Epic (будет реализовано через MCP поиск):');
    epicLink = await rl.question('Epic Key (например, PROJ-100): ');
  }
  
  // Component
  console.log('\nКомпоненты (из кэша):', config?.cachedComponents.map(c => c.name).join(', ') || 'пусто');
  const component = await rl.question('Component: ');
  
  // Sprint
  console.log('\nСпринты (из кэша):', config?.cachedSprints.map(s => s.name).join(', ') || 'пусто');
  const sprint = await rl.question('Sprint: ');
  
  // Build issue
  const issue = {
    type,
    summary,
    description,
    epicLink,
    component,
    sprint,
    isSubtask: isSubtaskType(type)
  };
  
  // Validate
  const validation = validateIssue(issue);
  console.log('\n' + formatValidationResult(validation));
  
  if (!validation.valid) {
    console.log('\n❌ Валидация не прошла. Исправьте ошибки.');
    return;
  }
  
  // Preview
  console.log('\n📋 Превью:');
  console.log(generateIssueMarkdown(issue, config!));
  
  const confirm = await rl.question('\nСоздать задачу? (y/N): ');
  if (confirm.toLowerCase() === 'y') {
    console.log('\n🚀 Создание через MCP...');
    // Actual creation would call MCP here
    console.log('✅ Задача создана (в реальности вызывается mcp-atlassian.jira_create_issue)');
  } else {
    console.log('Отменено.');
  }
}

async function handleCreateSubtask(context: CliContext) {
  const { rl, config } = context;
  
  if (!isConfigured(config)) {
    console.log('❌ Сначала настройте проект');
    return;
  }
  
  console.log('\n📝 Создание подзадачи');
  console.log('======================\n');
  
  console.log('Типы подзадач:');
  const subtaskTypes = ['devtask', 'analysistask', 'subtask', 'testingtask', 'designtask', 'defect'];
  subtaskTypes.forEach((t, i) => console.log(`  ${i + 1}. ${getTypeName(t)} (${t})`));
  
  const typeChoice = await rl.question('\nВыберите тип (1-6): ');
  const typeIndex = parseInt(typeChoice) - 1;
  if (typeIndex < 0 || typeIndex >= subtaskTypes.length) {
    console.log('Неверный выбор');
    return;
  }
  
  const type = subtaskTypes[typeIndex];
  await handleCreateIssue(context, type);
}

async function handleDraft(context: CliContext, subcommand?: string) {
  const { rl, config } = context;
  
  if (!isConfigured(config)) {
    console.log('❌ Сначала настройте проект');
    return;
  }
  
  const drafts = getAvailableDrafts();
  const draftMap: Record<string, string> = {
    'full': 'full-draft',
    'bt-story': 'partial-bt-story',
    'story-subtasks': 'partial-story-subtasks'
  };
  
  const draftKey = subcommand ? draftMap[subcommand] : null;
  
  if (!draftKey || !drafts.includes(draftKey)) {
    console.log('\n📋 Доступные черновики:');
    console.log('  full           - Полный: Epic + BT + Story + AnalysisTask + DevTask');
    console.log('  bt-story       - Epic есть → BT (если нет) + Story + Subtasks');
    console.log('  story-subtasks - Story есть → AnalysisTask + DevTask');
    console.log('\nИспользование: /jira-task draft <full|bt-story|story-subtasks>');
    return;
  }
  
  console.log(`\n📋 Создание черновика: ${draftKey}`);
  console.log('========================\n');
  
  // Load template to show preview structure
  const template = loadDraftTemplate(draftKey);
  console.log(template.description);
  console.log('');
  
  // In real implementation, this would call executeDraft with MCP batch create
  // For now, show the markdown preview
  const mockContext = {
    projectKey: config!.projectKey,
    boardId: config!.boardId,
    userInputs: {},
    preconditions: {},
    createdIssues: {},
    configPath: context.configPath
  };
  
  const preview = generateMarkdownPreview(template, mockContext);
  console.log(preview);
  
  const confirm = await rl.question('\nСоздать черновик? (y/N): ');
  if (confirm.toLowerCase() === 'y') {
    console.log('\n🚀 Batch создание через MCP...');
    console.log('✅ Черновик создан (в реальности вызывается mcp-atlassian.jira_batch_create_issues)');
  }
}

async function handleValidate(context: CliContext) {
  const { rl } = context;
  
  console.log('\n🔍 Валидация JSON');
  console.log('==================\n');
  
  const jsonInput = await rl.question('Вставьте JSON задачу (или путь к файлу): ');
  
  try {
    let issue;
    if (jsonInput.startsWith('{')) {
      issue = JSON.parse(jsonInput);
    } else {
      const content = fs.readFileSync(jsonInput.trim(), 'utf-8');
      issue = JSON.parse(content);
    }
    
    const validation = validateIssue(issue);
    console.log('\n' + formatValidationResult(validation));
  } catch (error) {
    console.log('❌ Ошибка парсинга JSON:', error);
  }
}

async function handlePreview(context: CliContext) {
  console.log('\n👁️  Превью (не реализовано в CLI stub)');
}

async function handleRefreshCache(context: CliContext) {
  const { config, configPath } = context;
  
  if (!isConfigured(config)) {
    console.log('❌ Сначала настройте проект');
    return;
  }
  
  console.log('\n🔄 Обновление кэша через MCP...');
  console.log('  - Компоненты: jira_get_project_components');
  console.log('  - Эпики: jira_search (issuetype = Epic)');
  console.log('  - Спринты: jira_get_sprints_from_board (нужен boardId)');
  console.log('\n✅ Кэш обновлен (в реальности вызываются MCP инструменты)');
}

function getTypeName(type: string): string {
  const names: Record<string, string> = {
    epic: 'Epic',
    story: 'Story',
    task: 'Task (BT)',
    bug: 'Bug',
    devtask: 'DevTask',
    analysistask: 'AnalysisTask',
    subtask: 'SubTask',
    testingtask: 'TestingTask',
    designtask: 'DesignTask',
    defect: 'Defect'
  };
  return names[type] || type;
}

function generateIssueMarkdown(issue: any, config: any): string {
  const lines = [];
  lines.push(`## ${getTypeName(issue.type)}: ${issue.summary}`);
  lines.push('');
  lines.push(`- **Type:** ${getTypeName(issue.type)}`);
  if (issue.epicLink) lines.push(`- **Epic Link:** ${issue.epicLink}`);
  if (issue.component) lines.push(`- **Component:** ${issue.component}`);
  if (issue.sprint) lines.push(`- **Sprint:** ${issue.sprint}`);
  if (issue.description) {
    lines.push(`- **Description:**`);
    lines.push(`  ${issue.description.split('\n').join('\n  ')}`);
  }
  return lines.join('\n');
}

// Import fs for validate command
import * as fs from 'fs';

main().catch(console.error);