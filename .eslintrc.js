module.exports = {
  env: {
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module',
    project: './tsconfig.json',
  },
  plugins: ['@typescript-eslint'],
  ignorePatterns: ['dist/**/*', 'build/**/*'], // Exclude dist and build folders
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { 
        argsIgnorePattern: '^_', // Ignore unused variables starting with _
        varsIgnorePattern: '^_', // Ignore unused arguments starting with _
        caughtErrorsIgnorePattern: '^_', // Ignore unused catch variables starting with _
      },
    ],
    '@typescript-eslint/no-explicit-any': 'warn', // Warn instead of error for `any`
    'prettier/prettier': 'error', // Ensure Prettier formatting issues are treated as errors
  },
};