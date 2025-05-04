import React from "react";

interface SectionProps {
	title: string;
	children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, children }) => (
	<div className="mb-12">
		<h2 className="text-2xl font-bold mb-4 border-b pb-2">{title}</h2>
		<div className="space-y-4">{children}</div>
	</div>
);

export default Section;
