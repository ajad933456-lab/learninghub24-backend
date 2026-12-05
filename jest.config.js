'use strict';

/**
 * Jest configuration for the backend test suites in `__tests__/`.
 *
 * This is the only Jest config: package.json must not carry a `jest` block,
 * because Jest 28+ refuses to start when it finds more than one config.
 *
 * HTTP suites run the Express app against an in-memory MongoDB
 * (mongodb-memory-server), and `firebase-admin` / `firebase-admin/auth` are
 * always replaced by the fake in `__tests__/helpers/firebaseAdminMock.js`, so
 * no test reaches a real database or Firebase.
 *
 * @type {import('jest').Config}
 */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  // Registers the firebase-admin fake for every suite.
  setupFiles: ['<rootDir>/__tests__/helpers/setupFirebaseMock.js'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/seed/**',
    '!src/__mocks__/**',
  ],
};
