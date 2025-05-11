import * as React from "react";

interface ContactFormEmailProps {
  email: string;
  message: string;
  name: string;
}

export const ContactFormEmail: React.FC<Readonly<ContactFormEmailProps>> = ({
  email,
  message,
  name,
}) => (
  <div
    style={{
      fontFamily: "Arial, sans-serif",
      maxWidth: "600px",
      padding: "20px",
    }}
  >
    <h2
      style={{
        borderBottom: "1px solid #eee",
        color: "#333",
        paddingBottom: "10px",
      }}
    >
      New Contact Form Submission
    </h2>

    <div style={{ margin: "20px 0" }}>
      <p style={{ fontSize: "16px", margin: "5px 0" }}>
        <strong>Name:</strong> {name}
      </p>
      <p style={{ fontSize: "16px", margin: "5px 0" }}>
        <strong>Email:</strong> {email}
      </p>
    </div>

    <div
      style={{
        backgroundColor: "#f7f7f7",
        borderRadius: "5px",
        margin: "20px 0",
        padding: "15px",
      }}
    >
      <h3 style={{ color: "#444", margin: "0 0 10px 0" }}>Message:</h3>
      <p style={{ fontSize: "16px", margin: "0", whiteSpace: "pre-wrap" }}>
        {message}
      </p>
    </div>

    <div
      style={{
        borderTop: "1px solid #eee",
        color: "#777",
        fontSize: "14px",
        marginTop: "20px",
        paddingTop: "10px",
      }}
    >
      This message was sent from your portfolio contact form.
    </div>
  </div>
);
