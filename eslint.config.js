import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules', 'playwright-report', 'test-results'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
  // Frontera 1: src/core es motor puro (sin React ni capas superiores)
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['react', 'react-dom', 'react-router', 'lucide-react'],
          patterns: [
            '@radix-ui/*',
            '**/shared/**',
            '**/hub/**',
            '**/registry/**',
            '**/app/**',
            '**/games/**',
            '../shared/**',
            '../hub/**',
            '../registry/**',
            '../app/**',
            '../games/**',
            '../../shared/**',
            '../../hub/**',
            '../../registry/**',
            '../../app/**',
            '../../games/**',
          ],
        },
      ],
    },
  },
  // Frontera 2: src/shared no depende de hub, registry, app ni games
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/hub/**',
            '**/registry/**',
            '**/app/**',
            '**/games/**',
            '../hub/**',
            '../registry/**',
            '../app/**',
            '../games/**',
            '../../hub/**',
            '../../registry/**',
            '../../app/**',
            '../../games/**',
          ],
        },
      ],
    },
  },
  // Frontera 3: src/hub no importa internals de games ni arrastra break_eternity.js
  {
    files: ['src/hub/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'break_eternity.js',
              message: 'El HUB no debe cargar break_eternity.js en el bundle inicial.',
            },
          ],
          patterns: [
            '**/games/**',
            '../games/**',
            '../../games/**',
            '**/core/math/bigNum*',
            '../../core/math/bigNum*',
          ],
        },
      ],
    },
  },
  // Frontera 4: src/games no importa hub, app ni registry
  {
    files: ['src/games/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/hub/**',
            '**/app/**',
            '**/registry/**',
            '../hub/**',
            '../app/**',
            '../registry/**',
            '../../hub/**',
            '../../app/**',
            '../../registry/**',
          ],
        },
      ],
    },
  },
);
