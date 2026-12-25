# Changelog

All notable changes to the "Log Tag Matcher" extension are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.2] - 2026-12-25

### Added

- MIT `LICENSE` file plus `license` and `repository` metadata in `package.json`.
- Extension UI localization: `package.nls.json` (English) and `package.nls.zh-cn.json` (Chinese) cover the description, all five command titles, the submenu label and the settings descriptions.
- Runtime localization via `vscode.l10n`: prompts, notifications and terminal hints follow the VS Code display language (`l10n/bundle.l10n.zh-cn.json`).
- Bilingual `README.md` — English first, Chinese section below.

### Changed

- The rule list is now read exclusively from the `logTagMatcher.rules` setting; the extension never writes, seeds or migrates rules by itself.

## [1.0.1] - 2026-12-25

### Changed

- `displayName` unified to "Log Tag Matcher".

## [1.0.0] - 2026-12-25

### Added

- First public release: one shortcut opens your rule list, then either fills the global search box (`desc`) or runs a linked shell command (`command`).
- Five commands: search & copy, search & apply, run command, add rule, delete rule (multi-select).
- Custom 128×128 icon; rules are fully user-managed in `logTagMatcher.rules`.

### Removed

- No built-in rules are shipped: the rule list starts empty.
