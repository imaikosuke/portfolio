"use server";

import * as React from "react";
import { ContactFormEmail } from "@/components/email/ContactFormEmail";
import { Resend } from "resend";
import { type z } from "zod";

import { contactFormSchema } from "./schema";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendContactForm(
  formData: z.infer<typeof contactFormSchema>,
) {
  // Validate the form data
  const validatedFields = contactFormSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      error: "Invalid form data. Please check your inputs.",
      success: false,
    };
  }

  const { email, message, name } = validatedFields.data;

  try {
    const reactNode = (
      <ContactFormEmail email={email} message={message} name={name} />
    );
    const { data, error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>", // You'll change this after domain verification
      react: reactNode,
      replyTo: email,
      subject: `Portfolio Contact: ${name}`,
      to: "imaikosuke2@gmail.com",
    });

    if (error) {
      console.error("Error sending email:", error);
      return {
        error: "Failed to send email. Please try again later.",
        success: false,
      };
    }

    return {
      data,
      success: true,
    };
  } catch (error) {
    console.error("Error sending email:", error);
    return {
      error: "An unexpected error occurred. Please try again later.",
      success: false,
    };
  }
}
