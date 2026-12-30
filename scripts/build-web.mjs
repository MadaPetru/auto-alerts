import { spawnSync } from 'node:child_process';

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: true });
  if (result.status) process.exit(result.status ?? 1);
}

const clear = process.argv.includes('--clear');
run('npx', ['expo', 'export', '--platform', 'web', ...(clear ? ['--clear'] : [])]);
run('node', ['scripts/write-static-home.mjs']);
run('node', ['scripts/write-static-pages.mjs']);
run('node', ['scripts/write-light-pages.mjs']);
run('node', ['scripts/write-llms-markdown.mjs']);
