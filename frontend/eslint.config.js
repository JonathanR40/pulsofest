// ===========================================================
// eslint.config.js — Reglas de calidad de código (npm run lint)
// Base del proyecto de clase + reglas para los tests de Jasmine
// ===========================================================
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Carpetas generadas que no se revisan
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Los tests usan las funciones globales de Jasmine (describe, it, expect, spyOn...)
    files: ['tests/**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.jasmine },
    },
    rules: {
      // En los tests exportamos ayudantes junto a componentes de prueba
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Archivos de configuración que corren en Node (Karma y scripts)
    files: ['**/*.{cjs,mjs}'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
