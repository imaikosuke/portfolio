"use server";

import { z } from "zod";
import { Resend } from "resend";
import { ContactFormEmail } from "@/components/email/ContactFormEmail";
import { contactFormSchema } from "./schema";
import * as React from "react";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendContactForm(formData: z.infer<typeof contactFormSchema>) {
	// Validate the form data
	const validatedFields = contactFormSchema.safeParse(formData);

	if (!validatedFields.success) {
		return {
			success: false,
			error: "Invalid form data. Please check your inputs.",
		};
	}

	const { name, email, message } = validatedFields.data;

	try {
		const reactNode = <ContactFormEmail name={name} email={email} message={message} />;
		const { data, error } = await resend.emails.send({
			from: "Portfolio Contact <onboarding@resend.dev>", // You'll change this after domain verification
			to: "imaikosuke2@gmail.com",
			subject: `Portfolio Contact: ${name}`,
			replyTo: email,
			react: reactNode,
		});

		if (error) {
			console.error("Error sending email:", error);
			return {
				success: false,
				error: "Failed to send email. Please try again later.",
			};
		}

		return {
			success: true,
			data,
		};
	} catch (error) {
		console.error("Error sending email:", error);
		return {
			success: false,
			error: "An unexpected error occurred. Please try again later.",
		};
	}
}
