// Test files are `**/__tests__/**/*.test.ts` and `*.test.ts` (DD-02, DD-16).
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/scripts'],
  testMatch: ['**/*.test.ts'],
  transform: { '^.+\\.ts$': 'babel-jest' },
  moduleFileExtensions: ['ts', 'js', 'mjs', 'json'],
};
