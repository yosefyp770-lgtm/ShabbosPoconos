import { EVENT } from "@/lib/config";

/** "Text or WhatsApp 929-888-5757": each word opens that app with the number filled in. */
export default function TextOrWhatsApp({ linkClassName = "" }: { linkClassName?: string }) {
  return (
    <>
      <a href={EVENT.textHref} className={linkClassName} aria-label={`Text ${EVENT.phone}`}>
        Text
      </a>{" "}
      or{" "}
      <a
        href={EVENT.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
        aria-label={`WhatsApp ${EVENT.phone}`}
      >
        WhatsApp {EVENT.phone}
      </a>
    </>
  );
}
