// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*'],
  },
  {
    // Asset scripts run in Node (npm scripts, not the app), so Node globals are fine.
    files: ['scripts/**/*.js'],
    languageOptions: {
      globals: { Buffer: 'readonly', __dirname: 'readonly', require: 'readonly', module: 'writable', process: 'readonly' },
    },
  },
]);
