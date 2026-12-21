export const contactEmail = "seanyoungsongjie@gmail.com";

export function contactSender() {
  if (!process.env.RESEND_API_KEY?.trim()) return "";
  return (
    process.env.RESEND_FROM?.trim() ||
    (process.env.NODE_ENV === "development" ? "onboarding@resend.dev" : "")
  );
}
