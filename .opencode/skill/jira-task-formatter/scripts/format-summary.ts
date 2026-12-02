import { loadConfig } from './config-manager.js';

export interface SummaryFormat {
  template: string;
  validate: (summary: string) => { valid: boolean; error?: string };
  examples: string[];
  guidelines: string;
}

export interface FormattedSummary {
  summary: string;
  valid: boolean;
  error?: string;
}

const DEFAULT_FORMATS: Record<string, SummaryFormat> = {
  epic: {
    template: "{goal}",
    validate: (s: string) => {
      const words = s.trim().split(/\s+/).filter(Boolean);
      if (words.length < 2) return { valid: false, error: 'Epic summary must be 2-3 words' };
      if (words.length > 3) return { valid: false, error: 'Epic summary must be 2-3 words' };
      if (/^(D:|F:|B:|Аналитика)/.test(s.trim())) {
        return { valid: false, error: 'Epic summary must not start with D:/F:/B:/Аналитика' };
      }
      return { valid: true };
    },
    examples: ['Авторизация пользователей', 'Платежная система', 'Админ-панель'],
    guidelines: '2-3 слова, основная цель инициативы'
  },
  story: {
    template: "{title}",
    validate: (s: string) => {
      const words = s.trim().split(/\s+/).filter(Boolean);
      if (words.length < 1) return { valid: false, error: 'Story summary must be 1-5 words' };
      if (words.length > 5) return { valid: false, error: 'Story summary must be 1-5 words' };
      if (/^(D:|F:|B:|Аналитика)/.test(s.trim())) {
        return { valid: false, error: 'Story summary must not start with D:/F:/B:/Аналитика' };
      }
      return { valid: true };
    },
    examples: ['Логин через email', 'Регистрация пользователя', 'Сброс пароля'],
    guidelines: '1-5 слов, название декомпозированной задачи'
  },
  task: {
    template: "D: {app? - }{what}",
    validate: (s: string) => {
      if (!s.trim().startsWith('D: ')) {
        return { valid: false, error: 'Task summary must start with "D: "' };
      }
      const content = s.trim().slice(3);
      if (content.length < 3) {
        return { valid: false, error: 'Task summary too short after "D: "' };
      }
      return { valid: true };
    },
    examples: ['D: core - настроить деплой', 'D: настроить CI/CD', 'D: frontend - обновить зависимости'],
    guidelines: 'Отвечает на "Что сделать?". Формат: D: {app} - {what} или D: {what}'
  },
  bug: {
    template: "{prefix}: {app? - }{what}",
    validate: (s: string) => {
      const trimmed = s.trim();
      if (!trimmed.startsWith('F: ') && !trimmed.startsWith('B: ')) {
        return { valid: false, error: 'Bug summary must start with "F: " (frontend) or "B: " (backend)' };
      }
      const content = trimmed.slice(3);
      if (content.length < 3) {
        return { valid: false, error: 'Bug summary too short after prefix' };
      }
      return { valid: true };
    },
    examples: ['F: кнопка не нажимается', 'B: core - 500 ошибка при логине'],
    guidelines: 'Отвечает на "Что сделать?". Фронт: F: {what}. Бэк: B: {app} - {what}'
  },
  devtask: {
    template: "D: {what}",
    validate: (s: string) => {
      if (!s.trim().startsWith('D: ')) {
        return { valid: false, error: 'DevTask summary must start with "D: "' };
      }
      const content = s.trim().slice(3);
      if (content.length < 3) {
        return { valid: false, error: 'DevTask summary too short after "D: "' };
      }
      return { valid: true };
    },
    examples: ['D: добавить валидацию email', 'D: реализовать API логина'],
    guidelines: 'Отвечает на "Что сделать?". Всегда начинается с "D: "'
  },
  analysistask: {
    template: "Аналитика{: what}",
    validate: (s: string) => {
      const trimmed = s.trim();
      if (!trimmed.startsWith('Аналитика')) {
        return { valid: false, error: 'AnalysisTask summary must start with "Аналитика"' };
      }
      return { valid: true };
    },
    examples: ['Аналитика', 'Аналитика: разобраться с OAuth провайдерами', 'Аналитика: производительность БД'],
    guidelines: 'Начинается с "Аналитика" или "Аналитика: {what}"'
  },
  subtask: {
    template: "{what}",
    validate: (s: string) => {
      const words = s.trim().split(/\s+/).filter(Boolean);
      if (words.length < 1) return { valid: false, error: 'SubTask summary must be 1-6 words' };
      if (words.length > 6) return { valid: false, error: 'SubTask summary must be 1-6 words' };
      return { valid: true };
    },
    examples: ['Написать юнит-тесты', 'Обновить документацию', 'Сделать код-ревью'],
    guidelines: '1-6 слов, отвечает на "Что сделать?"'
  },
  testingtask: {
    template: "{what}",
    validate: (s: string) => {
      if (s.trim().length < 3) {
        return { valid: false, error: 'TestingTask summary too short' };
      }
      return { valid: true };
    },
    examples: ['Проверить регресс авторизации', 'Протестировать форму регистрации'],
    guidelines: 'Свободный формат, отвечает на "Что сделать?" — что тестировать'
  },
  designtask: {
    template: "{what}",
    validate: (s: string) => {
      if (s.trim().length < 3) {
        return { valid: false, error: 'DesignTask summary too short' };
      }
      return { valid: true };
    },
    examples: ['Сделать макет экрана логина', 'Проектировать юзер-флоу оплаты'],
    guidelines: 'Свободный формат, отвечает на "Что сделать?" — что проектировать'
  },
  defect: {
    template: "{what}",
    validate: (s: string) => {
      if (s.trim().length < 3) {
        return { valid: false, error: 'Defect summary too short' };
      }
      return { valid: true };
    },
    examples: ['Исправить отступы на мобильном', 'Поправить валидацию телефона'],
    guidelines: 'Свободный формат, отвечает на "Что сделать?" — что исправить в рамках истории'
  }
};

export function getFormats(configPath?: string): Record<string, SummaryFormat> {
  const config = configPath ? loadConfig(configPath) : null;
  if (config?.summaryFormats) {
    const merged = { ...DEFAULT_FORMATS };
    for (const [key, template] of Object.entries(config.summaryFormats)) {
      if (merged[key]) {
        merged[key] = { ...merged[key], template };
      }
    }
    return merged;
  }
  return DEFAULT_FORMATS;
}

export function formatSummary(
  type: string,
  params: Record<string, string>,
  configPath?: string
): FormattedSummary {
  const formats = getFormats(configPath);
  const format = formats[type];
  
  if (!format) {
    return { summary: '', valid: false, error: `Unknown type: ${type}` };
  }

  let summary = format.template;
  for (const [key, value] of Object.entries(params)) {
    const placeholder = `{${key}}`;
    const optionalPlaceholder = `{${key}?`;
    summary = summary.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
    summary = summary.replace(new RegExp(optionalPlaceholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^}]*}', 'g'), value ? value + ' - ' : '');
  }

  // Clean up any remaining optional placeholders
  summary = summary.replace(/\{[^}]+\?[^}]*\}/g, '');

  const validation = format.validate(summary);
  return {
    summary: summary.trim(),
    valid: validation.valid,
    error: validation.error
  };
}

export function validateSummary(type: string, summary: string, configPath?: string): { valid: boolean; error?: string } {
  const formats = getFormats(configPath);
  const format = formats[type];
  if (!format) {
    return { valid: false, error: `Unknown type: ${type}` };
  }
  return format.validate(summary);
}

export function getGuidelines(type: string, configPath?: string): string {
  const formats = getFormats(configPath);
  return formats[type]?.guidelines ?? '';
}

export function getExamples(type: string, configPath?: string): string[] {
  const formats = getFormats(configPath);
  return formats[type]?.examples ?? [];
}

export function getPlaceholderHints(type: string): string[] {
  const hints: Record<string, string[]> = {
    epic: ['goal'],
    story: ['title'],
    task: ['app', 'what'],
    bug: ['prefix', 'app', 'what'],
    devtask: ['what'],
    analysistask: ['what'],
    subtask: ['what'],
    testingtask: ['what'],
    designtask: ['what'],
    defect: ['what']
  };
  return hints[type] ?? [];
}