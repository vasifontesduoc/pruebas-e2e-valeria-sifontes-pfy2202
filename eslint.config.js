import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'cypress/screenshots', 'cypress/videos', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // Pruebas: Jest define test, expect, describe, etc.
  {
    files: ['**/*.test.{js,jsx}', 'jest.setup.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
  },
  // Pruebas E2E: Cypress define cy, Cypress, describe, it, beforeEach, etc.
  {
    files: ['cypress/**/*.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly' } },
  },
  // Archivos de configuración en CommonJS
  {
    files: ['**/*.cjs'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
])
