import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

// Luật ES6 theo yêu cầu #2 của đề: không var, ưu tiên const, arrow function, template string
export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true }, sourceType: 'module' },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
         
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-arrow-callback': 'error',
      'prefer-template': 'warn',
      'object-shorthand': 'error',
      'func-style': ['error', 'expression'],
      'no-restricted-syntax': [
        'warn',
        {
          selector: "CallExpression[callee.property.name='then']",
          message: 'Dùng async/await thay cho .then()',
        },
      ],
    },
  },
];
