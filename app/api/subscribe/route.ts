import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import NewSubscriberNotification from "@/emails/NewSubscriberNotification";
import SubscriptionConfirmation from "@/emails/SubscriptionConfirmation";

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.NEWSLETTER_FROM_EMAIL || "Template <onboarding@resend.dev>";
const adminEmail = process.env.NEWSLETTER_ADMIN_EMAIL || "owner@example.com";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: "New Newsletter Subscriber",
      react: NewSubscriberNotification({ email }),
    });

    await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: "Subscription Confirmed",
      react: SubscriptionConfirmation({ email }),
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { error: "Error sending email" },
      { status: 500 }
    );
  }
}
