#!/usr/bin/env node
// ponytail — removes state ponytail wrote outside the plugin's own files:
// the mode and band flags, the config file, the statusline script copy, the
// statusLine entry it added to settings.json, and its entries in
// ~/.cursor/hooks.json. Plugin files themselves are removed by each host's
// own uninstall command (see README); this only cleans up what those
// commands can't see.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { getConfigPath, getClaudeDir, getQoderDir, writeSettingsFile } = require('../hooks/ponytail-config');
const cursorHooks = require('./cursor-hooks');

// A separator counts only outside quotes: the rest of the command must have balanced quotes.
const UNQUOTED = /(?=(?:\\.|[^"'\\]|"(?:\\.|[^"\\])*"|'[^']*')*$)/.source;
// `&` in redirects (2>&1, &>file) and in `|&` is not a separator.
const SEPARATOR = new RegExp(/(&&|\|\||;|(?<![<>|])&(?!>))/.source + UNQUOTED);
const PIPE = new RegExp(/((?<!>)\|&?)/.source + UNQUOTED);
// Any separator left in a split command is quoted. A leading `&` is PowerShell's call operator.
const QUOTED_SEPARATOR = /[;|]|&&|(?<!["'<>&]\s*)&(?!>)/;
const STATUSLINE_SCRIPT = /(?:^|[\s"'\\/])ponytail-statusline\.(?:sh|ps1)(?=$|[\s"';|&])/;

// The command without ponytail's stages of the pipe, or null when they cannot be cut out safely.
function withoutPonytail(command) {
  const stages = command.split(PIPE);
  for (let i = stages.length - 1; i >= 0; i -= 2) {
    if (!STATUSLINE_SCRIPT.test(stages[i])) continue;
    const unbalanced = stages[i].split('(').length !== stages[i].split(')').length;
    if (unbalanced || QUOTED_SEPARATOR.test(stages[i])) return null;
    stages.splice(Math.max(i - 1, 0), 2);
  }
  // What only fed ponytail its input would print the raw JSON on its own.
  return stages.length === 1 && /^\s*(?:echo|printf|cat)\b/.test(stages[0]) ? '' : stages.join('');
}

function removeIfExists(filePath, label) {
  try {
    fs.unlinkSync(filePath);
    console.log(`Removed ${label}: ${filePath}`);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}

removeIfExists(path.join(getClaudeDir(), '.ponytail-active'), 'mode flag');
removeIfExists(path.join(getClaudeDir(), '.ponytail-statusline-nudged'), 'statusline nudge flag');
removeIfExists(path.join(getClaudeDir(), '.ponytail-band'), 'band flag');
removeIfExists(path.join(os.homedir(), '.cursor', '.ponytail-active'), 'Cursor mode flag');
removeIfExists(path.join(getQoderDir(), '.ponytail-active'), 'Qoder mode flag');
for (const dir of [path.join(getClaudeDir(), 'ponytail-modes'), path.join(os.homedir(), '.cursor', 'ponytail-modes'), path.join(process.env.CODEBUDDY_CONFIG_DIR || path.join(os.homedir(), '.codebuddy'), 'ponytail-modes')]) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
    console.log(`Removed per-project mode flags: ${dir}`);
  }
}
removeIfExists(path.join(process.env.CODEBUDDY_CONFIG_DIR || path.join(os.homedir(), '.codebuddy'), '.ponytail-active'), 'CodeBuddy mode flag');
removeIfExists(path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'opencode', '.ponytail-active'), 'OpenCode mode flag');
removeIfExists(getConfigPath(), 'config file');
// Statusline script copies the activate hook keeps in the config dir (#1032).
for (const name of ['ponytail-statusline.sh', 'ponytail-statusline.ps1']) {
  removeIfExists(path.join(getClaudeDir(), name), 'statusline script');
}

// Cursor hooks (#817): drop only ponytail's entries from ~/.cursor/hooks.json,
// keep every other hook the user configured there.
try {
  const hooksFile = cursorHooks.uninstall('user');
  if (hooksFile) console.log(`Removed ponytail hooks from ${hooksFile}`);
} catch (e) {
  if (e instanceof SyntaxError) {
    // ponytail: malformed hooks.json — can't safely edit it; leave intact, warn
    console.warn(`~/.cursor/hooks.json is malformed — could not remove the ponytail hook entries. Remove them manually from: ${cursorHooks.hooksPath('user')} (${e.message})`);
  } else {
    throw e;
  }
}

const settingsPath = path.join(getClaudeDir(), 'settings.json');
try {
  const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
  const settings = JSON.parse(raw);
  const cmd = settings.statusLine && settings.statusLine.command;
  // Only remove the parts ponytail owns. If the user combined statuslines
  // (e.g. caveman && ponytail), keep the other plugin's command intact.
  if (typeof cmd === 'string' && STATUSLINE_SCRIPT.test(cmd)) {
    // [command, separator, command, ...]: each ponytail command leaves with one separator.
    const parts = cmd.split(SEPARATOR);
    for (let i = parts.length - 1; i >= 0; i -= 2) {
      if (!STATUSLINE_SCRIPT.test(parts[i])) continue;
      const rest = withoutPonytail(parts[i]);
      if (rest === null) continue; // warned about below
      if (rest.trim()) { parts[i] = rest; continue; }
      // Keep a `;` or `&` before it, so the next command still runs whatever the previous one returned.
      const dropNext = i === 0 || (/^[;&]$/.test(parts[i - 1]) && i < parts.length - 1);
      parts.splice(dropNext ? i : i - 1, 2);
    }
    const others = parts.join('').trim();
    if (!others) {
      delete settings.statusLine;
      writeSettingsFile(settingsPath, JSON.stringify(settings, null, 2));
      console.log(`Removed ponytail statusLine entry from ${settingsPath}`);
    } else if (others !== cmd.trim()) {
      settings.statusLine.command = others;
      writeSettingsFile(settingsPath, JSON.stringify(settings, null, 2));
      console.log(`Removed ponytail statusLine segment from ${settingsPath}`);
    }
    if (STATUSLINE_SCRIPT.test(others)) {
      console.warn(`The statusLine command in ${settingsPath} still mentions ponytail inside quotes or parentheses — could not remove it safely. Edit it manually.`);
    }
  }
} catch (e) {
  if (e.code === 'ENOENT') {
    // no settings.json — nothing to clean
  } else if (e instanceof SyntaxError) {
    // ponytail: malformed settings.json — can't safely edit it; leave intact, warn
    console.warn(`settings.json is malformed — could not remove the ponytail statusLine entry. Remove it manually from: ${settingsPath} (${e.message})`);
  } else {
    throw e;
  }
}
