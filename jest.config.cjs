module.exports = {
  clearMocks: true,

  collectCoverage: true,
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['lib/**/*.{js,jsx,ts,tsx}'],
  coverageThreshold: {
    global: {
      branches: 74,
      functions: 97,
      lines: 97,
      statements: 97,
    },
  },

  // A set of global variables that need to be available in all test environments
  globals: {
    BUILD_VERSION: 'one.two.three',
  },

  transform: {
    '^.+\\.[tj]s$': [
      'ts-jest',
      {
        isolatedModules: true,
        tsconfig: {
          ...require('./tsconfig.json').compilerOptions,
          allowJs: true,
          target: 'es2022',
        },
      },
    ],
  },
  transformIgnorePatterns: ['/node_modules/(?!jose/)'],
  moduleDirectories: ['node_modules', 'lib'],

  testTimeout: 2000,

  roots: ['lib'],
};
