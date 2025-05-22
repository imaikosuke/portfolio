import ContactEmail from "@/emails/contact-email";
import { resend } from "@/lib/resend";

type EmailRequest = {
  from: string;
  to: string;
  name: string;
  email: string;
  message: string;
};

export async function POST(request: Request) {
  const { from, to, name, email, message } =
    (await request.json()) as EmailRequest;

  const subject = `Contact: ${name}`;
  const react = ContactEmail({ name, email, message });

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      react,
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }
    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
