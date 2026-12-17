import { COMPANY } from "@/lib/catalog";

const MESSAGE =
  "Hi Amita Foods! I'd like to enquire about your product lineup (atta, dals and pulses). Could you please share the price list, pack sizes and how I can order?";

/** A small round WhatsApp button, fixed bottom right. It opens a chat with the message already typed in. */
export default function WhatsAppFab() {
  const href = `https://wa.me/${COMPANY.phoneIntl}?text=${encodeURIComponent(MESSAGE)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Amita Foods on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-[max(14px,env(safe-area-inset-bottom))] right-[max(14px,env(safe-area-inset-right))] z-[58] grid size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_26px_-8px_rgba(10,80,40,.55),0_2px_6px_rgba(0,0,0,.12)] ring-2 ring-white/80 transition-[background-color,box-shadow] duration-200 hover:bg-[#1ebe5a] hover:shadow-[0_14px_30px_-8px_rgba(10,80,40,.6),0_2px_6px_rgba(0,0,0,.14)] md:bottom-6 md:right-6 md:size-14"
    >
      <svg viewBox="0 0 32 32" aria-hidden className="size-[26px] md:size-[30px]" fill="currentColor">
        <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.96 12.96 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3Zm0 23.8c-1.98 0-3.92-.53-5.61-1.54l-.4-.24-3.97 1.04 1.06-3.86-.26-.4A10.76 10.76 0 0 1 5.2 16c0-5.97 4.86-10.82 10.84-10.82 5.96 0 10.8 4.85 10.8 10.82 0 5.96-4.84 10.8-10.8 10.8Zm5.93-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.74.16-.22.33-.85 1.06-1.04 1.28-.19.22-.38.25-.71.08-.33-.16-1.38-.51-2.63-1.62-.97-.87-1.63-1.94-1.82-2.27-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.79-1.01-2.45-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71 0 1.6 1.17 3.15 1.33 3.36.16.22 2.3 3.51 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.63-.38Z" />
      </svg>
    </a>
  );
}
