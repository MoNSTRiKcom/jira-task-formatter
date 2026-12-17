# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] - 2026-12-17

### Added
- **Antigravity support** — installer and uninstaller support for `~/.gemini/config/skills` (`--agent=antigravity`), plus `vitest.config.js` and `.jira-config.example.json`

### Fixed
- **Installer package root resolution** — `getSkillRoot()` now resolves relative to `bin/install.js` (`import.meta.url`) instead of `process.cwd()`, fixing `npx` installs from outside the repo
- **CLI flags & dry-run** — fixed `--verify-mcp=false`, boolean flag parsing (`--dry-run cursor`), wired `--yes`/`-y`, and made `uninstall --dry-run` respect dry-run mode
- **Safe uninstall** — fixed Cursor uninstall (`jira-task.mdc` + `jira-task-support/`) and prevented `runUninstall` from deleting custom `--dir` parent directories
- **MCP verification** — added `opencode.jsonc` comment stripping, `mcp.servers` schema support, and Antigravity/Hermes/Codex config paths
- **Skill & docs alignment** — fixed `loadDraftTemplate`/`createIssuesSequentially` pseudocode in `SKILL.md`, synced `.opencode/command/jira-task.*`, updated `README.md`, `SETUP.md`, `docs/*`, and excluded test/local files from npm package & git index

### Testing
- Expanded Vitest suite to 33 unit tests covering `getSkillRoot`, `parseArgs`, `antigravity`, Cursor/Claude Code uninstall, `DRY_RUN`, and `opencode.jsonc` MCP verification

---

## [2.1.0] - 2026-12-11

### Added
- **Default uninstall all** — `uninstall` defaults to `--agent=all` across all supported agents

### Fixed
- **Multi-agent uninstall** — fixed `uninstall --agent=all` support for Cursor, Hermes, and other agents

---

## [2.0.10] - 2026-12-11

### Fixed
- **Epic Link для BT и Story** — теперь передается через `additional_fields.epicKey` (не верхнеуровневое `epicLink`), с обязательной post-creation проверкой через `jira_get_issue` и фоллбеком `jira_link_to_epic`
- **Тип задачи BT** — теперь берётся точно из конфига `issueTypes.parent` (например, "Бизнес-требование"), а не хардкодится из JSON шаблона
- **Дубликат Epic в draft full** — Epic создается только один раз (первый элемент иерархии), BT и Story ссылаются на него через временный реф `#1`
- **Автозаполнение draft full / bt-story** — агент НЕ запрашивает summary/description/component/sprint у пользователя, использует дефолты из шаблона + `defaultComponent` + первый активный спринт

### Changed
- **loadDraftTemplate()** — новая функция загрузки и резолва draft-шаблонов с динамическим определением `issueType` из конфига
- **createIssuesSequentially()** — добавлена post-creation verification Epic Link для BT и Story через `jira_get_issue` + фоллбек `jira_link_to_epic`
- **SKILL.md** и **.opencode/command/jira-task.md** — обновлена документация: Epic Link через `additional_fields.epicKey`, типы задач из `issueTypes.parent/subtask`, автозаполнение, проверка иерархии

### Testing
- Все 24 теста проходят (vitest)

## [2.0.9] - 2026-12-10

### Added
- **Time Tracking Estimation** (`timetracking_originalestimate`) support for all issue types
  - Interactive prompt during issue creation: "Оценка времени (timetracking_originalestimate, опционально): Примеры: 1h 30m, 4h, 2d, 30m"
  - Standard Jira duration format: w/d/h/m (weeks/days/hours/minutes)
  - Optional field — press Enter to skip
  - Works for ALL issue types: Epic, Story, Task, Bug, and all 6 subtask types (devtask, analysistask, testingtask, designtask, defect, subtask)
- New command: `/jira-task estimate [KEY] [DURATION]` to set/show time estimates

### Changed
- **config/schema.json**: Added `timetracking_originalestimate` to requiredFields defaults for parent and subtask types
- **10 template files** (templates/*.json): Added `timetracking_originalestimate` field with `source: "user_input"`, `format: "duration"`
- **SKILL.md**: Added Time Tracking Estimation section, updated quick commands table, updated field documentation
- **.opencode/command/jira-task.md**: Added example usage, capability row, updated MCP creation instructions

## [2.0.8] - 2026-12-10

### Added
- **SEO Documentation** (6 files):
  - `docs/comparison.md` — Comparison with alternatives
  - `docs/hierarchy.md` — Issue hierarchy guide
  - `docs/mcp-setup.md` — MCP Atlassian setup guide
  - `docs/issue-types.md` — Issue types reference
  - `blog/automate-jira-tickets.md` — Blog post on automation
  - `blog/create-opencode-skill.md` — Blog post on creating OpenCode skills
- Package.json: Added `docs/` and `blog/` to files array

### Changed
- **README files** (4 languages): Removed version pins from npx examples (`npx @aloha_kaptoxa/jira-task-formatter@latest` → `npx @aloha_kaptoxa/jira-task-formatter`)
- **bin/install.js**: Fixed symlink execution for npm link / global install using `fs.realpathSync(process.argv[1])`

### Fixed
- Symlink resolution for import.meta.url comparison (Cyrillic path support)
- Import.meta.url check using new URL() constructor

## [2.0.7] - 2026-12-09

### Added
- **MCP Verification** enabled by default with `--verify-mcp=false` to disable
- **Dry-run mode** (`--dry-run`) showing all operations with 🔍 [DRY-RUN] prefix
- **Verify MCP command** (`verify-mcp`) to check Atlassian MCP configuration
- **CLI flag parsing** supporting both `--agent=opencode` and `--agent opencode` formats

### Changed
- Removed postinstall script (breaks interactive npx)
- Bin path: "bin/install.js" without ./

### Testing
- Added 24 unit tests with vitest (all passing)

## [2.0.6] - 2026-12-08

### Fixed
- URL-encoded path comparison for import.meta.url
- --key=value flag parsing for CLI arguments

## [2.0.5] - 2026-12-07

### Added
- Dry-run mode
- MCP verification
- Unit test suite (vitest)

## [2.0.4] - 2026-12-06

### Added
- Universal installer for OpenCode, Claude Code, Cursor, Hermes, Codex
- MCP Atlassian integration for Jira issue creation
- Interactive CLI with templates for 10 issue types

## [2.0.3] - 2026-12-05

### Added
- SETUP.md translations (RU, ZH, ES) with Windows install guide

## [2.0.2] - 2026-12-04

### Added
- Enforce Epic Link requirement for Story and BT issue types

## [2.0.1] - 2026-12-03

### Added
- Draft commands (epic, story, full, bt-story)
- Updated all README files for new draft commands

## [2.0.0] - 2026-12-02

### Added
- Initial release: Jira Task Formatter with slash command `/jira-task`
- 10 issue type templates (Epic, Story, Task, Bug, DevTask, AnalysisTask, TestingTask, DesignTask, Defect, Subtask)
- Hierarchical issue creation (Epic → BT → Story → Subtasks)
- MCP Atlassian integration
- Multi-language support (EN, RU, ZH, ES)