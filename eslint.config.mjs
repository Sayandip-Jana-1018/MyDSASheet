import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';

const config = [
  ...next,
  ...ts,
  { ignores: ['.next/**', 'content/**', 'next-env.d.ts', 'src/lib/glass/**', 'extension/dist/**', 'test-results/**', 'playwright-report/**'] },
  { rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }], '@next/next/no-html-link-for-pages': 'off' } },
];
export default config;
