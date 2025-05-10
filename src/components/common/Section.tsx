import React from "react";

interface SectionProps {
	children: React.ReactNode;
	title?: string;
}

export const Section: React.FC<SectionProps> = ({ children, title }) => (
	<div className="mb-12">
		{title && (
			<h2 className="text-2xl font-bold mb-4 border-b border-zinc-300 dark:border-zinc-700 pb-2">
				{title}
			</h2>
		)}
		<div className="space-y-4">{children}</div>
	</div>
);

export default Section;
