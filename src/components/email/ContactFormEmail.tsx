import * as React from "react";

interface ContactFormEmailProps {
	name: string;
	email: string;
	message: string;
}

export const ContactFormEmail: React.FC<Readonly<ContactFormEmailProps>> = ({
	name,
	email,
	message,
}) => (
	<div style={{ fontFamily: "Arial, sans-serif", padding: "20px", maxWidth: "600px" }}>
		<h2 style={{ color: "#333", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
			New Contact Form Submission
		</h2>

		<div style={{ margin: "20px 0" }}>
			<p style={{ margin: "5px 0", fontSize: "16px" }}>
				<strong>Name:</strong> {name}
			</p>
			<p style={{ margin: "5px 0", fontSize: "16px" }}>
				<strong>Email:</strong> {email}
			</p>
		</div>

		<div
			style={{
				margin: "20px 0",
				padding: "15px",
				backgroundColor: "#f7f7f7",
				borderRadius: "5px",
			}}
		>
			<h3 style={{ margin: "0 0 10px 0", color: "#444" }}>Message:</h3>
			<p style={{ margin: "0", fontSize: "16px", whiteSpace: "pre-wrap" }}>{message}</p>
		</div>

		<div
			style={{
				fontSize: "14px",
				color: "#777",
				marginTop: "20px",
				borderTop: "1px solid #eee",
				paddingTop: "10px",
			}}
		>
			This message was sent from your portfolio contact form.
		</div>
	</div>
);
