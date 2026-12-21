"use client";
import { useState } from "react";

export default function ContactForm({
  direct,
  recipient,
}: {
  direct: boolean;
  recipient: string;
}) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  return (
    <form
      className="fields contactForm"
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sending) return;
        const form = e.currentTarget;
        const data = Object.fromEntries(new FormData(form));
        const draft =
          "mailto:" +
          recipient +
          "?subject=" +
          encodeURIComponent(String(data.topic)) +
          "&body=" +
          encodeURIComponent(
            [data.message, "", data.name, data.email].join("\n"),
          );
        if (!direct) {
          setStatus(
            "Send the draft from your email app. If it didn’t open, use the email address on this page.",
          );
          location.href = draft;
          return;
        }
        setSending(true);
        setStatus("");
        try {
          const result = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (result.status === 204) {
            form.reset();
            setStatus("Thanks! Your message has been submitted.");
          } else if (result.status === 400) {
            setStatus(
              "Check your email address and make sure every field is filled in.",
            );
          } else if (result.status === 429) {
            setStatus(
              "Please wait a minute before trying again, or email me directly.",
            );
          } else {
            setStatus(
              "I couldn’t confirm delivery. Your message is still here. Please email me directly.",
            );
          }
        } catch {
          setStatus(
            "I couldn’t confirm delivery. Check your connection or email me directly.",
          );
        } finally {
          setSending(false);
        }
      }}
    >
      <label>
        Your name
        <input
          required
          readOnly={sending}
          name="name"
          autoComplete="name"
          maxLength={80}
        />
      </label>
      <label>
        Your email
        <input
          required
          readOnly={sending}
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
        />
      </label>
      <label hidden aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Subject
        <input required readOnly={sending} name="topic" maxLength={100} />
      </label>
      <label>
        Message
        <textarea required readOnly={sending} name="message" maxLength={1200} />
      </label>
      <button className="cta" disabled={sending}>
        {sending
          ? "Sending…"
          : direct
            ? "Send message →"
            : "Open email draft ↗"}
      </button>
      <p role="status">
        {status ||
          (direct
            ? "Your message goes to my inbox. I’ll reply to the address you enter above."
            : "Your email app will open with a draft addressed to Sean. You decide when to send it.")}
      </p>
    </form>
  );
}
