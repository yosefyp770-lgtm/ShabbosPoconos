"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CONCERT } from "@/lib/concert";

/** The concert code: a popup the first time a booking is confirmed, and a card that stays. */
export default function ConcertOffer({ code, reference }: { code: string; reference: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const key = `concert-offer-${reference}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "shown");
    } catch {
      // Storage is off: show it anyway.
    }
    dialog.current?.showModal();
  }, [reference]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // The code is on screen, so it can still be typed in.
    }
  }

  const offer = (
    <>
      <p className="font-display text-3xl text-gold">15% off</p>
      <p className="font-title mt-1 text-3xl text-white">Midwinter Concert tickets</p>
      <p className="mt-3 text-cream/90">
        {CONCERT.when}, at the {CONCERT.where}
      </p>
      <p className="label mt-5 text-xs text-cream/80">Your code</p>
      <p className="font-display mt-1 select-all break-all text-2xl text-white">{code}</p>
      <a
        href={CONCERT.ticketsUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={copy}
        className="btn-gold mt-5 w-full text-center"
      >
        Copy code and get tickets
      </a>
      <p role="status" className="mt-3 text-sm text-cream/80">
        {copied ? "Code copied. " : ""}
        {CONCERT.codeStep}
      </p>
    </>
  );

  return (
    <>
      <div className="mb-6 rounded-sm bg-navy p-6 text-center text-cream">{offer}</div>
      <dialog
        ref={dialog}
        aria-label="15% off Midwinter Concert tickets"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="m-auto max-h-[94dvh] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-sm bg-[#0a1330] p-0 text-cream backdrop:bg-black/70"
      >
        <a
          href={CONCERT.ticketsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={copy}
          tabIndex={-1}
          className="relative block aspect-[1236/742] outline-none"
        >
          <Image src={CONCERT.image} alt={CONCERT.imageAlt} fill sizes="416px" className="object-cover" />
        </a>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close"
          className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-black/60 text-2xl leading-none text-white"
        >
          ×
        </button>
        <div className="px-6 pb-6 pt-5 text-center">{offer}</div>
      </dialog>
    </>
  );
}
