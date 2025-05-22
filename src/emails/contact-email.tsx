import * as React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Preview,
  Tailwind,
  Text,
} from "@react-email/components";

type WelcomeEmailProps = {
  username: string;
  email: string;
  message: string;
};

function ContactEmail({ username, email, message }: WelcomeEmailProps) {
  return (
    <Tailwind>
      <Head />
      <Preview>{username}さんからお問合せがありました！</Preview>
      <Body className="bg-white font-sans">
        <Container className="mx-auto w-[560px] px-0 py-5">
          <Heading className="mt-10 mb-0 text-2xl font-bold text-gray-700">
            {username}({email})さんからお問合せがありました！
          </Heading>
          <Text className="text-base leading-7 text-gray-700">
            お問合せ内容は以下の通りです。
          </Text>
          <Text className="text-base leading-7 text-gray-700">{message}</Text>
        </Container>
      </Body>
    </Tailwind>
  );
}

export default ContactEmail;
