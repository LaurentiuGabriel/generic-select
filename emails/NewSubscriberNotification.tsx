import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface NewSubscriberNotificationProps {
  email: string;
}

export const NewSubscriberNotification = ({
  email,
}: NewSubscriberNotificationProps) => (
  <Html>
    <Head />
    <Preview>New Newsletter Subscriber</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={paragraph}>You have a new newsletter subscriber:</Text>
        <Text style={paragraph}>{email}</Text>
      </Container>
    </Body>
  </Html>
);

export default NewSubscriberNotification;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};
