import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface SubscriptionConfirmationProps {
  email: string;
}

export const SubscriptionConfirmation = ({
  email,
}: SubscriptionConfirmationProps) => (
  <Html>
    <Head />
    <Preview>Subscription Confirmed</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={paragraph}>
          Thank you for subscribing to our newsletter!
        </Text>
        <Text style={paragraph}>
          You will receive the latest updates from us at {email}.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default SubscriptionConfirmation;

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
