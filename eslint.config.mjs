// @ts-check
import tseslint from 'typescript-eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';

/**
 * Configuração canônica ESLint Flat Config para projetos STE-DEV v3.4.1.
 */
export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'api/**',
      'coverage/**',
      'node_modules/**',
      'drizzle/**',
      'scripts/**',
      'eslint.config.mjs',
      'client/src/components/ui/**',
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'complexity': ['error', { max: 15 }],
      'max-lines-per-function': [
        'warn',
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
      'max-lines': [
        'error',
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      'no-alert': 'error',
      'id-denylist': [
        'error',
        'data',
        'info',
        'item',
        'thing',
        'temp',
        'tmp',
        'doAction',
        'handleData',
        'processData',
        'manageData',
        'helper',
        'helpers',
        'utils',
      ],
      'id-length': ['error', { min: 2, exceptions: ['x', 'y', 'z', '_'] }],
    },
  },
  {
    files: ['**/server/**/*-action.ts'],
    rules: { 'max-lines': ['error', { max: 80, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['**/server/**/*-repository.ts'],
    rules: { 'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['**/domain/**/*-rules.ts'],
    rules: { 'max-lines': ['error', { max: 60, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['**/index.ts'],
    ignores: ['server/_core/index.ts'],
    rules: { 'max-lines': ['error', { max: 15, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    rules: {
      'complexity': ['error', { max: 6 }],
      'max-lines': ['error', { max: 120, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        { selector: 'IfStatement', message: 'R-15: teste linear, sem if. Divida em casos atômicos.' },
        { selector: 'SwitchStatement', message: 'R-15: teste linear, sem switch.' },
        { selector: 'ForStatement', message: 'R-15: teste linear, sem for. Use test.each.' },
        { selector: 'ForOfStatement', message: 'R-15: teste linear, sem for...of. Use test.each.' },
        { selector: 'ForInStatement', message: 'R-15: teste linear, sem for...in.' },
        { selector: 'WhileStatement', message: 'R-15: teste linear, sem while.' },
        { selector: 'DoWhileStatement', message: 'R-15: teste linear, sem do/while.' },
        { selector: 'TryStatement', message: 'R-15: teste linear, sem try/catch.' },
        { selector: 'ConditionalExpression', message: 'R-15: teste linear, sem operador ternário.' },
      ],
    },
  },
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['**/*.{jsx,tsx}'],
  }
);
