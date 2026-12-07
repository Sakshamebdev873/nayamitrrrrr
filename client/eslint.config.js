import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Core ESLint does not see `<motion.div>` as a use of `motion`, so it is allow-listed.
      'no-unused-vars': [
        'error',
        // `icon: Icon` props are used as <Icon />, which core ESLint can't see either.
        { varsIgnorePattern: '^([A-Z_]|motion$)', argsIgnorePattern: '^[A-Z_]', ignoreRestSiblings: true },
      ],
      'react-refresh/only-export-components': [
        'warn',
        // Route modules export `loader`/`action` next to the page component by design.
        { allowConstantExport: true, allowExportNames: ['loader', 'action'] },
      ],
    },
  },
  {
    files: ['vite.config.js'],
    languageOptions: { globals: globals.node },
  },
]
