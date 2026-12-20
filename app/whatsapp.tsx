import { MessageCircle } from "lucide-react";
import { shivam } from "./words";

/** Opens a WhatsApp chat with the message already typed. */
export const chatLink = (phone: string, message: string) =>
  "https://wa.me/" +
  phone.replace(/\D/g, "") +
  "?text=" +
  encodeURIComponent(message);
export function WhatsApp({
  about,
  className,
}: {
  about?: string;
  className?: string;
}) {
  return (
    <a
      className={className}
      target="_blank"
      rel="noreferrer"
      href={chatLink(
        shivam.phone,
        about
          ? "Hi Shivam, I’m asking about " + about + " on Cat Adopt Delhi."
          : "Hi Shivam, I found you on Cat Adopt Delhi.",
      )}
    >
      <MessageCircle size={18} /> WhatsApp Shivam
    </a>
  );
}
