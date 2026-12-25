/**
 * @author: gaoxiaofeng < xiaofeng355@hotmail.com >
 * extension.js — 日志 Tag 匹配 VSCode 插件
 *
 * 功能：
 *   1. cmd+shift+t — 搜索 tag，desc 规则填充全局搜索框，command 规则在终端提示后执行
 *   2. cmd+shift+l — 搜索 tag，结果复制到剪贴板
 *   3. 支持模糊搜索，无需记住全名
 *   4. 规则完全由用户维护，统一存放在 settings.json 的 logTagMatcher.rules 中，
 *      可用 cmd+shift+j / cmd+shift+u 增删，也可直接编辑配置项
 */

const vscode = require('vscode');

// ── 配置项 ────────────────────────────────────────────────

const CONFIG_SECTION = 'logTagMatcher';
const RULES_KEY = 'rules';              // 规则列表（唯一数据源；插件从不自动写入或迁移）

// ── 配置读写 ──────────────────────────────────────────────

function getConfig() {
    return vscode.workspace.getConfiguration(CONFIG_SECTION);
}

// 规范化规则列表：丢弃非法项、去重、补齐字段类型
function normalizeRules(list) {
    if (!Array.isArray(list)) return [];

    const seenLabels = new Set();
    const rules = [];

    for (const item of list) {
        if (!item || typeof item !== 'object') continue;

        const label = typeof item.label === 'string' ? item.label.trim() : '';
        if (!label) continue;
        if (seenLabels.has(label)) continue;

        const desc = typeof item.desc === 'string' ? item.desc : '';
        const command = typeof item.command === 'string' ? item.command : '';

        const rule = { label };
        if (desc) rule.desc = desc;
        if (command) rule.command = command;

        seenLabels.add(label);
        rules.push(rule);
    }

    return rules;
}

// ── 获取所有规则（唯一来源：配置项 logTagMatcher.rules） ────

function getAllRules() {
    return normalizeRules(getConfig().get(RULES_KEY, []));
}

// ── 保存规则列表 ──────────────────────────────────────────

async function saveRules(rules) {
    await getConfig().update(RULES_KEY, rules, vscode.ConfigurationTarget.Global);
}

// ── 插件激活入口 ──────────────────────────────────────────

async function activate(context) {
    let searchCmd = vscode.commands.registerCommand('logTagMatcher.search', async () => {
        const result = await pickTag();
        if (result) {
            // 只复制到剪贴板 + 提示，不执行命令，不在终端显示
            const copyText = result.desc || result.command || '';
            if (copyText) {
                await vscode.env.clipboard.writeText(copyText);
                vscode.window.showInformationMessage(vscode.l10n.t('📋 Copied: {0}', result.label));
            } else {
                vscode.window.showWarningMessage(vscode.l10n.t('"{0}" has no content to copy', result.label));
            }
        }
    });

    let searchAndFillCmd = vscode.commands.registerCommand('logTagMatcher.searchAndFill', async () => {
        const result = await pickTag();
        if (!result) return;

        if (result.command) {
            // 有 command：desc 作为提示信息在终端输出，然后执行命令
            runCommand(result.command, result.label, result.desc);
        } else if (result.desc) {
            // 无 command：desc 填充到搜索框
            await fillFindWidget(result.desc);
        } else {
            vscode.window.showWarningMessage(vscode.l10n.t('"{0}" has neither text nor a command', result.label));
        }
    });

    let runCmd = vscode.commands.registerCommand('logTagMatcher.runCommand', async () => {
        const result = await pickTag();
        if (result && result.command) {
            runCommand(result.command, result.label, result.desc);
        } else if (result && !result.command) {
            vscode.window.showInformationMessage(vscode.l10n.t('"{0}" has no associated command', result.label));
        }
    });

    let addRuleCmd = vscode.commands.registerCommand('logTagMatcher.addRule', async () => {
        await addRule();
    });

    let deleteRuleCmd = vscode.commands.registerCommand('logTagMatcher.deleteRule', async () => {
        await deleteRule();
    });

    context.subscriptions.push(searchCmd, searchAndFillCmd, runCmd, addRuleCmd, deleteRuleCmd);
}

// ── 新增规则 ──────────────────────────────────────────────

async function addRule() {
    // 第 1 步：输入描述（必填）
    const label = await vscode.window.showInputBox({
        prompt: vscode.l10n.t('Enter a rule name'),
        placeHolder: vscode.l10n.t('e.g. Custom network logs'),
        validateInput: (v) => {
            if (!v || !v.trim()) return vscode.l10n.t('Rule name cannot be empty');
            const exists = getAllRules().some(r => r.label === v.trim());
            if (exists) return vscode.l10n.t('Rule name "{0}" already exists', v.trim());
            return null;
        },
    });
    if (label === undefined) return;

    // 第 2 步：选择类型（输出内容 或 执行命令，二选一）
    const typePick = await vscode.window.showQuickPick(
        [
            { label: vscode.l10n.t('$(search) Text to search'), kind: vscode.QuickPickItemKind.Default, type: 'desc' },
            { label: vscode.l10n.t('$(terminal) Command to run'), kind: vscode.QuickPickItemKind.Default, type: 'command' },
        ],
        { placeHolder: vscode.l10n.t('Choose what the rule does') },
    );
    if (!typePick) return;

    // 第 3 步：根据类型输入对应内容
    const isDesc = typePick.type === 'desc';
    const content = await vscode.window.showInputBox({
        prompt: isDesc ? vscode.l10n.t('Enter the text to fill into the search box') : vscode.l10n.t('Enter the command to run'),
        placeHolder: isDesc ? vscode.l10n.t('e.g. MyTag|FilterRule|CustomLog') : vscode.l10n.t('e.g. adb logcat | grep MyTag'),
        validateInput: (v) => {
            if (!v || !v.trim()) return isDesc ? vscode.l10n.t('Text cannot be empty') : vscode.l10n.t('Command cannot be empty');
            return null;
        },
    });
    if (content === undefined) return;

    // 组装规则并保存
    const newRule = { label: label.trim() };
    if (isDesc) {
        newRule.desc = content.trim();
    } else {
        newRule.command = content.trim();
    }

    const rules = getAllRules();
    rules.push(newRule);
    await saveRules(rules);

    vscode.window.showInformationMessage(vscode.l10n.t('✅ Rule added: {0}', newRule.label));
}

// ── 删除规则（可多选） ────────────────────────────────────

async function deleteRule() {
    const rules = getAllRules();

    if (rules.length === 0) {
        vscode.window.showInformationMessage(vscode.l10n.t('No rules to delete. Press cmd+shift+j to add one.'));
        return;
    }

    const items = rules.map(r => ({
        label: r.label,
        description: ruleSummary(r),
        rule: r,
    }));

    const picks = await vscode.window.showQuickPick(items, {
        placeHolder: vscode.l10n.t('Select rules to delete (multi-select)'),
        matchOnDescription: true,
        canPickMany: true,
    });

    if (!picks || picks.length === 0) return;

    const labelsToDelete = new Set(picks.map(p => p.rule.label));
    const remaining = rules.filter(r => !labelsToDelete.has(r.label));
    await saveRules(remaining);

    vscode.window.showInformationMessage(vscode.l10n.t('✅ Deleted {0} rule(s), {1} remaining', picks.length, remaining.length));
}

// ── 规则摘要（用于列表展示） ──────────────────────────────

function ruleSummary(rule) {
    const preview = (rule.desc || rule.command || '').replace(/\\n/g, ' ');
    const short = preview.length > 40 ? preview.substring(0, 40) + '…' : preview;
    return rule.command ? `$(terminal) ${short}` : `$(search) ${short}`;
}

// ── QuickPick 选择器 ──────────────────────────────────────

async function pickTag() {
    const rules = getAllRules();

    if (rules.length === 0) {
        vscode.window.showInformationMessage(
            vscode.l10n.t('No rules yet. Press cmd+shift+j to add the first one, or edit logTagMatcher.rules in your settings.')
        );
        return null;
    }

    const items = rules.map(r => ({
        label: r.label,
        description: ruleSummary(r),
        rule: r,
    }));

    const pick = await vscode.window.showQuickPick(items, {
        placeHolder: vscode.l10n.t('Filter your log tags (fuzzy match)…'),
        matchOnDescription: true,
    });

    return pick ? pick.rule : null;
}

// ── 结果展示 ──────────────────────────────────────────────

function showResult(rule) {
    const desc = rule.desc ? rule.desc.replace(/\\n/g, '\n') : '';

    const channel = vscode.window.createOutputChannel(vscode.l10n.t('Log Tag Matcher'));
    channel.clear();
    const border = '──────────────────────────────────────────';
    channel.appendLine(border);
    channel.appendLine(vscode.l10n.t('✅ Rule: {0}', rule.label));
    if (desc) {
        channel.appendLine(vscode.l10n.t('📝 Text: {0}', desc));
    }
    if (rule.command) {
        channel.appendLine(vscode.l10n.t('⚡ Command: {0}', rule.command));
    }
    channel.appendLine(border);
    channel.show(true);

    // 复制到剪贴板（有 desc 复制 desc，否则复制 command）
    const copyText = desc || rule.command || '';
    if (copyText) {
        vscode.env.clipboard.writeText(copyText).then(() => {
            vscode.window.showInformationMessage(vscode.l10n.t('✅ {0} — copied to clipboard', rule.label));
        });
    }
}

// ── 填充搜索框 ────────────────────────────────────────────
// 策略：
//   1. 如果当前已有 Search Editor 标签页打开，复制 tag 到剪贴板并聚焦它的搜索框
//   2. 如果没有 Search Editor，打开左侧全局搜索面板并填充
//   两种方式都只需 cmd+v 粘贴回车即可，不会重复开标签页

async function fillFindWidget(searchText) {
    // 复制 tag 到剪贴板
    await vscode.env.clipboard.writeText(searchText);

    // 检查当前是否已有 Search Editor 标签页打开
    const searchEditor = findSearchEditor();

    if (searchEditor) {
        // 已有 Search Editor：聚焦它，选中搜索框内容方便覆盖
        await vscode.window.showTextDocument(searchEditor, { preview: false });
        await delay(100);

        // 聚焦 Search Editor 的搜索输入框（连续 Tab 到达搜索框不可靠，
        // 用 cmd+F 聚焦内置查找框不行，这里用 Search Editor 专属命令）
        await vscode.commands.executeCommand('search.action.focusSearchFromSearchEditor');
        await delay(50);
        await vscode.commands.executeCommand('editor.action.selectAll');

        vscode.window.showInformationMessage(
            vscode.l10n.t('📋 Copied to clipboard. Press cmd+v then Enter to update the search: {0}', searchText.substring(0, 40) + (searchText.length > 40 ? '…' : ''))
        );
    } else {
        // 没有 Search Editor：打开左侧全局搜索面板并填充
        await vscode.commands.executeCommand('workbench.view.search');
        await delay(150);

        await vscode.commands.executeCommand('editor.action.selectAll');
        await vscode.commands.executeCommand('editor.action.clipboardPasteAction');

        await delay(50);
        await vscode.commands.executeCommand('search.action.refreshSearchResults');

        vscode.window.showInformationMessage(
            vscode.l10n.t('✅ Search box filled: {0}. Click Open in editor to change the keyword afterwards', searchText.substring(0, 40) + (searchText.length > 40 ? '…' : ''))
        );
    }
}

// ── 查找已打开的 Search Editor ────────────────────────────

function findSearchEditor() {
    // Search Editor 的 document URI scheme 为 "search-editor" 或包含 search
    // 遍历所有打开的标签页查找
    const tabs = vscode.window.tabGroups;
    for (const group of tabs.all) {
        for (const tab of group.tabs) {
            const input = tab.input;
            if (input && input.uri && input.uri.scheme === 'search-editor') {
                return input.uri;
            }
            // 兜底：部分版本 scheme 可能不同，检查 uri 路径
            if (input && input.uri && (input.uri.path.includes('search') || input.uri.toString().includes('search-editor'))) {
                return input.uri;
            }
        }
    }
    return null;
}

// ── 执行命令 ──────────────────────────────────────────────

function runCommand(command, label, desc) {
    const terminal = vscode.window.createTerminal(vscode.l10n.t('Log Tag Command'));
    terminal.show(true);

    // 先输出提示信息
    if (desc) {
        const cleanDesc = desc.replace(/\\n/g, '\n');
        terminal.sendText(`echo "──────────────────────────────────────────"`);
        terminal.sendText(`echo "✅ ${label}"`);
        terminal.sendText(`echo "📝 ${cleanDesc}"`);
        terminal.sendText(`echo "⚡ ${command}"`);
        terminal.sendText(`echo "──────────────────────────────────────────"`);
    } else {
        terminal.sendText(`echo "⚡ ${label}: ${command}"`);
    }

    // 再执行命令
    terminal.sendText(command);

    vscode.window.showInformationMessage(vscode.l10n.t('⚡ Ran in terminal: {0}', label));
}

// ── 工具函数 ──────────────────────────────────────────────

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ── 插件销毁 ──────────────────────────────────────────────

function deactivate() {}

module.exports = { activate, deactivate };
