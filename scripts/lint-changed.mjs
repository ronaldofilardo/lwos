import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

function listChangedFiles() {
  const baseRef = process.env.GITHUB_BASE_REF;
  const diffArgs = baseRef
    ? ['diff', '--name-only', '--diff-filter=ACMR', `origin/${baseRef}...HEAD`]
    : ['diff', '--name-only', '--diff-filter=ACMR', 'HEAD'];

  let tracked = '';
  try {
    tracked = execFileSync('git', diffArgs, { encoding: 'utf8' });
  } catch {
    tracked = execFileSync(
      'git',
      ['diff', '--name-only', '--diff-filter=ACMR', 'HEAD~1...HEAD'],
      { encoding: 'utf8' }
    );
  }

  const untracked = execFileSync(
    'git',
    ['ls-files', '--others', '--exclude-standard'],
    { encoding: 'utf8' }
  );

  const unique = new Set(
    `${tracked}\n${untracked}`
      .split(/\r?\n/)
      .map(entry => entry.trim())
      .filter(Boolean)
  );

  return [...unique].filter(file => {
    const isCode = /\.(ts|tsx)$/.test(file);
    const isScoped =
      file.startsWith('client/src/') ||
      file.startsWith('server/') ||
      file.startsWith('shared/');
    return isCode && isScoped && existsSync(file);
  });
}

const files = listChangedFiles();
if (files.length === 0) {
  console.info('lint:changed: nenhum arquivo .ts/.tsx alterado no escopo.');
  process.exit(0);
}

console.info(`lint:changed: validando ${files.length} arquivo(s)...`);
const result = spawnSync('pnpm', ['exec', 'eslint', ...files], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
