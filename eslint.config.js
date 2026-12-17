import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public', 'assets-src'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  // Architecture rule (README "Conventions"): astro-math and workers never import rendering code.
  {
    files: ['src/astro-math/**', 'src/workers/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['three', 'three/*', '**/render/**', '**/ui/**'],
              message: 'astro-math and workers must not import rendering/UI code.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
