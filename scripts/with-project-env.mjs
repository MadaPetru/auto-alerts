import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'project-env.json'), 'utf8'));
const prefix = String(config.prefix || '').trim();

if (!/^[A-Z][A-Z0-9_]*$/.test(prefix)) {
  console.error('project-env.json needs a prefix like AUTO_ALERTS');
  process.exit(1);
}

function readWindowsStoredEnv(name) {
  if (process.platform !== 'win32') return '';
  const { execFileSync } = require('node:child_process');
  for (const scope of ['User', 'Machine']) {
    try {
      const value = execFileSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-Command',
          `[Environment]::GetEnvironmentVariable('${name}', '${scope}')`,
        ],
        { encoding: 'utf8' },
      ).trim();
      if (value) return value;
    } catch {
      // Ignore a missing scope and keep looking.
    }
  }
  return '';
}

function readNamed(name) {
  const live = String(process.env[name] || '').trim();
  if (live) return live;
  return readWindowsStoredEnv(name);
}

const childEnv = { ...process.env };

for (const [suffix, publicName] of Object.entries(config.public || {})) {
  const prefixed = `${prefix}_${suffix}`;
  const fromPublic = String(childEnv[publicName] || '').trim();
  const fromPrefix = readNamed(prefixed);
  const value = fromPublic || fromPrefix;
  if (value) childEnv[publicName] = value;
}

// Prefer OS / host environment variables over a local .env file.
childEnv.EXPO_NO_DOTENV = '1';

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/with-project-env.mjs <command> [...args]');
  process.exit(1);
}

const child =
  process.platform === 'win32'
    ? spawn('cmd.exe', ['/d', '/s', '/c', args.join(' ')], {
        stdio: 'inherit',
        env: childEnv,
        cwd: root,
        windowsVerbatimArguments: true,
      })
    : spawn(args[0], args.slice(1), {
        stdio: 'inherit',
        env: childEnv,
        cwd: root,
      });

child.on('exit', (code, signal) => {
  if (signal) process.exit(1);
  process.exit(code ?? 1);
});
