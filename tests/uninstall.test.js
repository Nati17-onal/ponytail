#!/usr/bin/env node

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');

function runUninstall(env) {
  return spawnSync(process.execPath, [path.join(root, 'scripts', 'uninstall.js')], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
}

delete process.env.CLAUDE_CONFIG_DIR;

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ponytail-uninstall-'));
process.on('exit', () => fs.rmSync(temp, { recursive: true, force: true }));

const home = path.join(temp, 'home');
const claudeDir = path.join(home, '.claude');
fs.mkdirSync(claudeDir, { recursive: true });

const flagPath = path.join(claudeDir, '.ponytail-active');
fs.writeFileSync(flagPath, 'full');

// Qoder keeps its flag in ~/.qoder (hooks/ponytail-runtime.js), and since
// #676 it holds "off", so a leftover would start a reinstall switched off.
const qoderFlagPath = path.join(home, '.qoder', '.ponytail-active');
fs.mkdirSync(path.dirname(qoderFlagPath), { recursive: true });
fs.writeFileSync(qoderFlagPath, 'ultra');
const qoderCustomDir = path.join(temp, 'qoder-custom-config');
const qoderCustomFlagPath = path.join(qoderCustomDir, '.ponytail-active');
fs.mkdirSync(qoderCustomDir, { recursive: true });
fs.writeFileSync(qoderCustomFlagPath, 'lite');

// OpenCode keeps its flag beside its own config; a leftover "off" would start a
// reinstall switched off.
const opencodeFlagPath = path.join(temp, 'config-home', 'opencode', '.ponytail-active');
fs.mkdirSync(path.dirname(opencodeFlagPath), { recursive: true });
fs.writeFileSync(opencodeFlagPath, 'off');

const nudgeFlagPath = path.join(claudeDir, '.ponytail-statusline-nudged');
fs.writeFileSync(nudgeFlagPath, '');

const bandFlagPath = path.join(claudeDir, '.ponytail-band');
fs.writeFileSync(bandFlagPath, 'off');

const configDir = path.join(temp, 'config-home', 'ponytail');
fs.mkdirSync(configDir, { recursive: true });
const configPath = path.join(configDir, 'config.json');
fs.writeFileSync(configPath, JSON.stringify({ defaultMode: 'ultra' }));

// #1032: the statusline script copy kept in the config dir.
const statuslineCopyPath = path.join(claudeDir, 'ponytail-statusline.sh');
fs.writeFileSync(statuslineCopyPath, '#!/usr/bin/env bash\n');
const statuslinePs1CopyPath = path.join(claudeDir, 'ponytail-statusline.ps1');
fs.writeFileSync(statuslinePs1CopyPath, '');

const settingsPath = path.join(claudeDir, 'settings.json');
fs.writeFileSync(settingsPath, JSON.stringify({
  statusLine: { type: 'command', command: 'bash /some/path/ponytail-statusline.sh' },
}));

// Cursor (#817): the Cursor mode flag goes too, and ~/.cursor/hooks.json loses
// only ponytail's entries; the user's other hooks stay.
const cursorDir = path.join(home, '.cursor');
fs.mkdirSync(cursorDir, { recursive: true });
const cursorFlagPath = path.join(cursorDir, '.ponytail-active');
fs.writeFileSync(cursorFlagPath, 'lite');
const cursorHooksPath = path.join(cursorDir, 'hooks.json');
fs.writeFileSync(cursorHooksPath, JSON.stringify({
  version: 1,
  hooks: {
    sessionStart: [
      { command: './hooks/mine.sh' },
      { command: 'node "/p/ponytail/hooks/ponytail-activate.js"', timeout: 5 },
    ],
    beforeSubmitPrompt: [{ command: 'node "/p/ponytail/hooks/ponytail-mode-tracker.js"', timeout: 5 }],
  },
}));

const env = {
  HOME: home,
  USERPROFILE: home,
  XDG_CONFIG_HOME: path.join(temp, 'config-home'),
};

let result = runUninstall(env);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.existsSync(flagPath), false, 'mode flag must be removed');
assert.equal(fs.existsSync(qoderFlagPath), false, 'Qoder mode flag must be removed');
assert.equal(fs.existsSync(opencodeFlagPath), false, 'OpenCode mode flag must be removed');
assert.equal(fs.existsSync(qoderCustomFlagPath), true, 'default Qoder uninstall must not touch a separate custom config');
assert.equal(fs.existsSync(nudgeFlagPath), false, 'statusline nudge flag must be removed');
assert.equal(fs.existsSync(bandFlagPath), false, 'band flag must be removed');
assert.equal(fs.existsSync(configPath), false, 'config file must be removed');
assert.equal(fs.existsSync(cursorFlagPath), false, 'Cursor mode flag must be removed');
assert.equal(fs.existsSync(statuslineCopyPath), false, 'statusline script copy must be removed (#1032)');
assert.equal(fs.existsSync(statuslinePs1CopyPath), false, 'statusline .ps1 copy must be removed (#1032)');
assert.deepEqual(
  JSON.parse(fs.readFileSync(cursorHooksPath, 'utf8')),
  { version: 1, hooks: { sessionStart: [{ command: './hooks/mine.sh' }] } },
  "only ponytail's entries may leave ~/.cursor/hooks.json",
);

const settingsAfter = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
assert.equal(
  settingsAfter.statusLine,
  undefined,
  'ponytail statusLine entry must be removed',
);

// A user's own, unrelated statusLine must survive untouched.
fs.writeFileSync(settingsPath, JSON.stringify({
  statusLine: { type: 'command', command: 'bash ~/my-custom-statusline.sh' },
}));

result = runUninstall(env);
assert.equal(result.status, 0, result.stderr);
const settingsAfter2 = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
assert.equal(
  settingsAfter2.statusLine.command,
  'bash ~/my-custom-statusline.sh',
  "a user's own statusLine must not be touched",
);

// A user command that merely contains ponytail's script name must also survive.
fs.writeFileSync(settingsPath, JSON.stringify({
  statusLine: { type: 'command', command: 'bash ~/my-ponytail-statusline.sh' },
}));

result = runUninstall(env);
assert.equal(result.status, 0, result.stderr);
const settingsAfterSimilarName = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
assert.equal(
  settingsAfterSimilarName.statusLine.command,
  'bash ~/my-ponytail-statusline.sh',
  "a similarly named user statusLine must not be touched",
);

// #374: a combined statusline (another plugin && ponytail) must keep the other
// plugin's part — uninstall must not nuke the whole command or leave a husk.
fs.writeFileSync(settingsPath, JSON.stringify({
  statusLine: { type: 'command', command: 'bash ~/caveman-statusline.sh && bash /p/ponytail-statusline.sh' },
}));

result = runUninstall(env);
assert.equal(result.status, 0, result.stderr);
const settingsAfter3 = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
assert.equal(
  settingsAfter3.statusLine.command,
  'bash ~/caveman-statusline.sh',
  'a combined statusLine must keep the non-ponytail command',
);

// The commands that stay keep the separators the user wrote between them.
for (const [before, after] of [
  ['a; b; bash /p/ponytail-statusline.sh', 'a; b'],
  ['a && b; bash /p/ponytail-statusline.sh', 'a && b'],
  ['a || b && bash /p/ponytail-statusline.sh', 'a || b'],
  ['a || bash /p/ponytail-statusline.sh', 'a'],
  ['bash /p/ponytail-statusline.sh; a || b', 'a || b'],
  ['a; bash /p/ponytail-statusline.sh && b', 'a; b'],
  ['a || bash /p/ponytail-statusline.sh; b', 'a ; b'],
  ['bash -c "a;  b" ; bash /p/ponytail-statusline.sh', 'bash -c "a;  b"'],
  ['bash /p/ponytail-statusline.sh||a', 'a'],
  // Another tool on the same pipe or joined with & stays (Graphify review).
  ['bash /p/ponytail-statusline.sh|a', 'a'],
  ['a | bash /p/ponytail-statusline.sh', 'a'],
  ['a | bash /p/ponytail-statusline.sh | b; c', 'a | b; c'],
  ['a 2>&1 | bash /p/ponytail-statusline.sh 2>&1', 'a 2>&1'],
  ['a & bash /p/ponytail-statusline.sh', 'a'],
  ['a & bash /p/ponytail-statusline.sh && b', 'a & b'],
  ['bash /p/ponytail-statusline.sh & a', 'a'],
  ['& "C:/p/ponytail-statusline.ps1"', undefined],
  ["powershell -Command \"& 'C:/p/ponytail-statusline.ps1'\"", undefined],
  // A command that only feeds ponytail its input goes with it, or its raw JSON would show.
  ['input=$(cat); echo "$input" | bash /p/ponytail-statusline.sh; echo "$input" | a', 'input=$(cat); echo "$input" | a'],
  ['echo "$input" | bash /p/ponytail-statusline.sh', undefined],
  ['bash /p/ponytail-statusline.sh;', undefined],
  // Separators inside quotes belong to the quoted text.
  ["a 'x; y' && bash \"/p/ponytail-statusline.sh\"", "a 'x; y'"],
  ["echo 'ponytail-statusline.sh; keep'", "echo 'ponytail-statusline.sh; keep'"],
  ['bash -c "bash /p/ponytail-statusline.sh; b"; c', 'bash -c "bash /p/ponytail-statusline.sh; b"; c'],
  ['bash -c "a | bash /p/ponytail-statusline.sh"', 'bash -c "a | bash /p/ponytail-statusline.sh"'],
  // Half of a $(...) must not be cut out.
  ['x=$(a | bash /p/ponytail-statusline.sh ); b', 'x=$(a | bash /p/ponytail-statusline.sh ); b'],
]) {
  fs.writeFileSync(settingsPath, JSON.stringify({ statusLine: { type: 'command', command: before } }));
  result = runUninstall(env);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(fs.readFileSync(settingsPath, 'utf8')).statusLine?.command, after, before);
  assert.equal(/could not remove/.test(result.stderr), /ponytail/.test(after), 'a mention that stays must be reported');
}

// A write that dies halfway must leave settings.json and hooks.json as they were.
const diskFull = path.join(temp, 'disk-full.js');
fs.writeFileSync(diskFull, `const fs = require('fs');
const write = fs.writeFileSync;
fs.writeFileSync = (file, text, options) => {
  write(file, text.slice(0, 7), options);
  throw Object.assign(new Error('disk full'), { code: 'ENOSPC' });
};
`);
const combinedSettings = JSON.stringify({ model: 'opus', statusLine: { type: 'command', command: 'a; bash /p/ponytail-statusline.sh' } });
const combinedHooks = JSON.stringify({ hooks: { stop: [{ command: './mine.sh' }, { command: 'node "/p/hooks/ponytail-activate.js"' }] } });
for (const [file, original] of [[settingsPath, combinedSettings], [cursorHooksPath, combinedHooks]]) {
  const clean = fs.readFileSync(file);
  const names = fs.readdirSync(path.dirname(file));
  fs.writeFileSync(file, original);
  result = spawnSync(process.execPath, ['--require', diskFull, path.join(root, 'scripts', 'uninstall.js')],
    { env: { ...process.env, ...env }, encoding: 'utf8' });
  assert.match(result.stderr, /disk full/);
  assert.equal(fs.readFileSync(file, 'utf8'), original, `${file} must survive a failed write`);
  assert.deepEqual(fs.readdirSync(path.dirname(file)), names, 'no temporary files may stay behind');
  fs.writeFileSync(file, clean);
}

// Replacing the files keeps their permissions, symlinks (dotfile repos) and hard links.
if (process.platform !== 'win32') {
  for (const [file, original] of [[settingsPath, combinedSettings], [cursorHooksPath, combinedHooks]]) {
    const real = path.join(temp, 'dotfiles-' + path.basename(file));
    fs.writeFileSync(real, original);
    fs.chmodSync(real, 0o640);
    fs.unlinkSync(file);
    fs.symlinkSync(real, file);
    const inode = fs.statSync(real).ino;
    result = runUninstall(env);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.lstatSync(file).isSymbolicLink(), 'the symlink must stay');
    assert.doesNotMatch(fs.readFileSync(real, 'utf8'), /ponytail/);
    assert.equal(fs.statSync(real).mode & 0o777, 0o640);
    assert.notEqual(fs.statSync(real).ino, inode, 'the file must be replaced, not overwritten');

    fs.writeFileSync(real, original);
    fs.linkSync(real, real + '.link');
    result = runUninstall(env);
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(fs.readFileSync(real + '.link', 'utf8'), /ponytail/, 'hard-linked names must stay one file');

    // A failed write to a hard-linked file puts the old contents back under every name.
    fs.writeFileSync(real, original);
    result = runUninstall({ ...env, NODE_OPTIONS: `--require "${diskFull}"` });
    assert.match(result.stderr, /disk full/);
    assert.equal(fs.readFileSync(real, 'utf8'), original);
    assert.equal(fs.readFileSync(real + '.link', 'utf8'), original);
    assert.equal(fs.statSync(real).nlink, 2);

    // A writable file in a folder the user cannot write to (root can write anywhere).
    fs.unlinkSync(real + '.link');
    if (process.getuid() !== 0) {
      const locked = path.join(temp, 'locked-' + path.basename(file));
      fs.mkdirSync(locked);
      const lockedFile = path.join(locked, path.basename(file));
      fs.writeFileSync(lockedFile, original);
      fs.unlinkSync(file);
      fs.symlinkSync(lockedFile, file);
      fs.chmodSync(locked, 0o555);
      result = runUninstall(env);
      fs.chmodSync(locked, 0o755);
      assert.equal(result.status, 0, result.stderr);
      assert.doesNotMatch(fs.readFileSync(lockedFile, 'utf8'), /ponytail/);
    }
    fs.unlinkSync(file);
    fs.writeFileSync(file, '{}');
  }
}

result = runUninstall({ ...env, QODER_CONFIG_DIR: qoderCustomDir });
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.existsSync(qoderCustomFlagPath), false, 'Qoder custom config mode flag must be removed');

// #434: a malformed settings.json must not crash the script mid-cleanup. It
// can't be safely edited, so uninstall warns and leaves the file byte-for-byte
// intact instead of throwing a SyntaxError after other state was already removed.
const malformedSettings = '{ "statusLine": { "command": "ponytail-statusline.sh", broken';
fs.writeFileSync(settingsPath, malformedSettings);

result = runUninstall(env);
assert.equal(
  result.status,
  0,
  `expected exit 0 on malformed settings.json, got:\n${result.stdout}${result.stderr}`,
);
assert.ok(
  /malformed/i.test(result.stdout + result.stderr),
  'must warn that the statusLine entry could not be removed',
);
assert.equal(
  fs.readFileSync(settingsPath, 'utf8'),
  malformedSettings,
  'malformed settings.json must be left unchanged',
);

// A malformed ~/.cursor/hooks.json must not crash the script either (#817).
const malformedHooks = '{ "version": 1, "hooks": { broken';
fs.writeFileSync(cursorHooksPath, malformedHooks);

result = runUninstall(env);
assert.equal(result.status, 0, result.stderr);
assert.ok(
  /hooks\.json is malformed/.test(result.stdout + result.stderr),
  'must warn that the Cursor hook entries could not be removed',
);
assert.equal(
  fs.readFileSync(cursorHooksPath, 'utf8'),
  malformedHooks,
  'malformed hooks.json must be left unchanged',
);

// Running on an already-clean machine must not throw.
result = runUninstall({ HOME: path.join(temp, 'home-empty'), USERPROFILE: path.join(temp, 'home-empty') });
assert.equal(result.status, 0, result.stderr);

console.log('uninstall script checks passed');
