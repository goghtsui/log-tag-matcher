# Log Tag Matcher

Quickly look up your own log tags, search keywords and frequently used commands from the keyboard — no switching to a notes app or a terminal.

Rules are entirely yours and live in VS Code settings (`logTagMatcher.rules`). Add or remove them with shortcuts, or edit the JSON by hand. The list syncs with Settings Sync, and you can paste it to a teammate as-is.

> The extension ships with **no built-in rules and never writes or migrates any**: the list starts empty. Press `⌘⇧J` (`Ctrl+Shift+J` on Windows/Linux) to add your first rule, or paste the JSON sample below into your settings.

[中文说明](#中文说明)

## Features

- One shortcut opens your rule list; type to filter, no need to remember full names
- Each rule holds either text or a command: text fills the global search box, a command runs in the terminal
- Rules live in settings — add, remove, hand-edit, share, sync
- Five commands, no runtime dependencies, no network access, no data collection

## Keybindings

| Action | macOS | Windows / Linux |
|--------|-------|-----------------|
| Pick a rule and apply it (fill search box / run command) | `⌘⇧T` | `Ctrl+Shift+T` |
| Pick a rule and copy its content | `⌘⇧L` | `Ctrl+Shift+L` |
| Add a rule | `⌘⇧J` | `Ctrl+Shift+J` |
| Delete rules (multi-select) | `⌘⇧U` | `Ctrl+Shift+U` |

Also reachable from the Command Palette (`⌘⇧P` / `Ctrl+Shift+P`) or the editor context menu → **Tag Rules**.

## Rule types and behavior

Every rule has a required **label** plus one of the two content fields:

| Type | Field | What happens when picked |
|------|-------|--------------------------|
| Text to search | `desc` | Fills the VS Code global search box (`⌘⇧T`) / copied to clipboard (`⌘⇧L`) |
| Command to run | `command` | Prints label, desc and command in the terminal, then runs the command |

- `desc` only: fills the search box
- `command` only: prints a note in the terminal, then runs the command
- Both: prints label, desc and command first, then runs the command
- Neither: shows a warning

`⌘⇧L` only copies (prefers `desc`, falls back to `command`) and **never executes anything**, so you can review a command before running it.

## Quick start

1. Press `⌘⇧J` and fill in:
   - a label, e.g. "Android crash"
   - the type: text to search, or a command to run
   - the content: a search expression, or a shell command
2. Press `⌘⇧T`, type to filter, press Enter to apply

## Storing and editing rules

All rules live in user settings, under `logTagMatcher.rules` (Command Palette → **Preferences: Open User Settings (JSON)**):

```json
"logTagMatcher.rules": [
  { "label": "Android crash", "desc": "FATAL EXCEPTION|AndroidRuntime" },
  { "label": "Network", "desc": "OkHttp|Retrofit|HttpLogging" },
  { "label": "Clear and capture logs", "command": "adb logcat -c && adb logcat > logcat.txt" },
  { "label": "Current processes", "command": "adb shell ps | grep myapp" }
]
```

| Field | Required | Description |
|-------|----------|-------------|
| `label` | yes | Rule name shown in the list; must be unique — duplicates keep one |
| `desc` | one of two | Text filled into the global search box on `⌘⇧T`; use a literal `\n` for multi-line notes |
| `command` | one of two | Shell command to run, e.g. an `adb` command, `grep`, a build script |

- Changes take effect immediately — no reload or restart (the config is re-read on every invocation)
- Entries with an empty `label` are ignored; duplicate labels keep the first one, with the content you saved
- The list syncs through Settings Sync, so a new machine needs no re-typing

## Commands

| Command Palette title | Command ID | Description |
|-----------------------|------------|-------------|
| Search Log Tags | `logTagMatcher.search` | pick a rule, copy its content |
| Search Log Tags and Apply | `logTagMatcher.searchAndFill` | pick a rule, fill the search box or run the command |
| Run Tag Command | `logTagMatcher.runCommand` | pick a rule that has a `command` and run it |
| Add Tag Rule | `logTagMatcher.addRule` | three-step wizard |
| Delete Tag Rule | `logTagMatcher.deleteRule` | multi-select delete |

All of them can be rebound in VS Code's **Keyboard Shortcuts** editor.

## Settings

| Setting | Type | Description |
|---------|------|-------------|
| `logTagMatcher.rules` | array | **All rules**, the single source of truth; edit by hand anytime |

The extension UI (labels, messages, setting descriptions) follows your VS Code display language: English by default, Chinese for `zh-cn`.

## Recipes

- **Android logs**: keep frequent tag combinations in `desc` and fill them with one `⌘⇧T`; keep commands such as `adb logcat -c && adb logcat > logcat.txt` or `adb shell am start ...` in `command`
- **Narrowing down a module**: write `module|error code|key method` in `desc`; join keywords with `|`
- **Multi-line cheat sheet**: use `\n` inside `desc` to store enum values or status code notes in a single rule, then copy it with `⌘⇧L`
- **Environment commands**: turn build, clean, capture or restart commands into rules — `⌘⇧L` to copy and check, `⌘⇧T` to run directly

## Notes and limitations

- Commands are sent line by line to the active integrated terminal; results depend on your shell environment
- Filling the search box relies on VS Code's global search view; if a Search Editor is already open, the content is copied and its search box focused — press `⌘V` to paste
- No built-in rules, no network access, no data collection; every `command` is authored by you, so review it before running
- The extension only reads `logTagMatcher.rules` and never writes or migrates entries; the legacy `logTagMatcher.customRules` key from 1.6.x is no longer read and can be deleted

---

## 中文说明

在 VS Code 里用快捷键秒查自己的日志 tag、搜索关键字和常用命令，不用离开编辑器去翻笔记或切终端。

规则**完全由你定义**，保存在 VS Code 设置里（`logTagMatcher.rules`），可以快捷键增删，也可以直接手写 JSON；
配好后还能通过 Settings Sync 在机器间同步，或者直接粘给同事用。

> 插件**不内置、也不会自动生成或迁移任何规则**：初次打开时列表是空的，按 `⌘⇧J`（Windows/Linux `Ctrl+Shift+J`）添加第一条，或把下面的 JSON 示例粘进设置。

### 特性

- 一个快捷键唤起规则列表，输入关键字模糊筛选，不用记全名
- 每条规则可以是「一段文本」或「一条命令」：文本会填充到全局搜索框，命令在终端执行
- 规则存在设置里，可增删、可手写、可分享、可随账号同步
- 只有 5 个命令，代码无运行时依赖，不联网、不收集任何数据

### 快捷键

| 操作 | macOS | Windows / Linux |
|------|-------|-----------------|
| 搜索规则并执行（填充搜索框 / 执行命令） | `⌘⇧T` | `Ctrl+Shift+T` |
| 搜索规则并复制内容到剪贴板 | `⌘⇧L` | `Ctrl+Shift+L` |
| 新增规则 | `⌘⇧J` | `Ctrl+Shift+J` |
| 删除规则（可多选） | `⌘⇧U` | `Ctrl+Shift+U` |

也可以从命令面板（`⌘⇧P` / `Ctrl+Shift+P`）或编辑器右键菜单 → **Tag 规则管理** 进入。

### 规则类型与执行逻辑

每条规则包含**描述**（必填）和以下两种内容之一：

| 规则类型 | 字段 | 选中后行为 |
|----------|------|------------|
| 输出内容 | `desc` | 填充到 VS Code 全局搜索框（`⌘⇧T`）／复制到剪贴板（`⌘⇧L`） |
| 执行命令 | `command` | 在终端先输出 label / desc / 命令提示，再执行命令 |

- 只有 `desc`：填充搜索框
- 只有 `command`：终端输出提示后执行命令
- 两者都有：先提示 label、desc、命令，再执行命令
- 两者都没有：提示警告

`⌘⇧L` 无论哪种类型都只把内容复制到剪贴板（优先 `desc`，否则 `command`），**不会执行命令**。

### 快速开始

1. 按 `⌘⇧J` 新增规则：输入描述 → 选择类型（输出内容 / 执行命令）→ 输入内容
2. 按 `⌘⇧T` 唤起列表，输入关键字筛选，回车即执行

### 规则存储与编辑

所有规则都写在用户设置 `settings.json` 的 `logTagMatcher.rules` 里（命令面板 → **Preferences: Open User Settings (JSON)**）：

```json
"logTagMatcher.rules": [
  { "label": "Android 崩溃", "desc": "FATAL EXCEPTION|AndroidRuntime" },
  { "label": "网络请求", "desc": "OkHttp|Retrofit|HttpLogging" },
  { "label": "清空并抓日志", "command": "adb logcat -c && adb logcat > logcat.txt" },
  { "label": "看当前设备进程", "command": "adb shell ps | grep myapp" }
]
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `label` | 是 | 规则描述，列表里显示的名字，需唯一；重复 label 只保留一条 |
| `desc` | 二选一 | 输出内容，`⌘⇧T` 时填充到全局搜索框；多行说明可写字面量 `\n` |
| `command` | 二选一 | 要执行的 shell 命令，如 `adb` 命令、`grep`、构建脚本 |

- 保存即生效，无需重启或重载窗口（每次触发都重新读取配置）
- `label` 为空的条目会被忽略；`label` 重复时保留第一条，内容以你保存的那份为准
- 配置随 Settings Sync 同步，换机器不用重新配

### 命令

| 命令面板标题 | 命令 ID | 说明 |
|--------------|---------|------|
| 搜索日志 Tag | `logTagMatcher.search` | 选择规则后复制内容 |
| 搜索日志 Tag 并应用 | `logTagMatcher.searchAndFill` | 选择规则后填充搜索框或执行命令 |
| 执行 Tag 关联命令 | `logTagMatcher.runCommand` | 只选带 `command` 的规则并执行 |
| 新增 Tag 规则 | `logTagMatcher.addRule` | 三步向导新增 |
| 删除 Tag 规则 | `logTagMatcher.deleteRule` | 多选删除 |

以上命令都可以在 VS Code 的键盘快捷方式设置里改绑自己的按键。

### 配置项

| 配置项 | 类型 | 说明 |
|--------|------|------|
| `logTagMatcher.rules` | array | **全部规则列表**，唯一数据源，可手写增删 |

插件界面（标题、提示、设置说明）跟随 VS Code 显示语言：默认英文，`zh-cn` 显示中文。

### 常见用法

- **Android 日志**：把常用 tag 组合存成 `desc`，`⌘⇧T` 一键填进搜索框；把 `adb logcat -c && adb logcat > logcat.txt`、`adb shell am start ...` 之类存成 `command`
- **排查特定模块**：`desc` 里写 `模块名|错误码|关键方法`，多个关键字用 `|` 连接
- **多行速查表**：`desc` 里用 `\n` 换行，把枚举值、状态码说明存成一条规则，`⌘⇧L` 复制走
- **环境相关命令**：把构建、清理、抓包、重启服务的命令做成规则，`⌘⇧L` 先复制确认，`⌘⇧T` 直接执行

### 说明与限制

- 命令在 VS Code 集成终端的当前活动终端里逐行发送，执行结果依赖你的 shell 环境
- 搜索框填充依赖 VS Code 的全局搜索视图，若已打开 Search Editor，则会复制内容并聚焦其搜索框，按 `⌘V` 粘贴即可
- 不内置规则、不联网、不采集数据，`command` 由你本人配置，执行前请自行确认内容无误
- 插件只读 `logTagMatcher.rules`，从不自动写入或迁移条目；旧版本遗留的 `logTagMatcher.customRules` 不再被读取，可自行删除
