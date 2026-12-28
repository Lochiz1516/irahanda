import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'android/'] },
  js.configs.recommended,
  {
    files: ['src/main.js', 'src/core/**', 'scripts/**', 'test/**'],
    languageOptions: { globals: globals.node },
  },
  { files: ['**/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  // The page runs like a website, so using anything from Node.js there is an error.
  { files: ['src/ui/**', 'src/phone/**', 'test/app/**'], languageOptions: { globals: globals.browser } },
];
