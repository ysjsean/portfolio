import { contactEmail, contactSender } from "@/lib/contact";

// Bound bursts on this server instance without storing messages or addresses.
const attempts: number[] = [];

export async function POST(request: Request) {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 12000)
    return new Response(null, { status: 413 });

  const data = await request.json().catch(() => null);
  const field = (key: string) =>
    typeof data?.[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const subject = field("topic");
  const message = field("message");
  if (
    field("website") ||
    !name ||
    name.length > 80 ||
    !subject ||
    subject.length > 100 ||
    !message ||
    message.length > 1200 ||
    email.length > 254 ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
    /[\r\n\0]/.test(name + email + subject)
  )
    return new Response(null, { status: 400 });

  const from = contactSender();
  if (!from) return new Response(null, { status: 503 });
  const now = Date.now();
  while (attempts.length && attempts[0] <= now - 60000) attempts.shift();
  if (attempts.length >= 5) return new Response(null, { status: 429 });
  attempts.push(now);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [contactEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok && (await response.json()).id)
      return new Response(null, { status: 204 });
  } catch {
    // Keep provider details and visitor data out of the response.
  }
  return new Response(null, { status: 502 });
}
