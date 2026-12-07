const defaultConfig = require( '@wordpress/scripts/config/jest-unit.config' );

module.exports = {
	...defaultConfig,
	roots: [ '<rootDir>/src', '<rootDir>/tests/js' ],
	setupFilesAfterEnv: [
		...( defaultConfig.setupFilesAfterEnv || [] ),
		'<rootDir>/tests/js/setupTests.ts',
	],
	testMatch: [
		'<rootDir>/tests/js/**/*.(spec|test).(ts|tsx|js|jsx)',
		'<rootDir>/src/**/*.(spec|test).(ts|tsx|js|jsx)',
	],
};
