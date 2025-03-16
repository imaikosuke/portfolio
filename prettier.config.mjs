/** @type {import("prettier").Config} */
const config = {
	tabWidth: 2,
	printWidth: 90,
	useTabs: true,
	overrides: [
		{
			files: "*.md",
			options: {
				trailingComma: "none",
			},
		},
	],
};

export default config;
