"use client";

import { useCallback, useEffect, useRef } from "react";

export type BookingStep = 1 | 2 | 3;

/**
 * Gives each booking step its own browser-history entry, so the phone's back
 * swipe or the browser's back button goes to the previous step instead of
 * leaving the booking page. The address stays /book throughout.
 */
const KEY = "bookingStep";

function stepInHistory(): BookingStep | null {
  const step = window.history.state?.[KEY];
  return step === 1 || step === 2 || step === 3 ? step : null;
}

// Keep the router's own data in the entry: without it, going back reloads the page.
const stateFor = (step: number) => ({ ...window.history.state, [KEY]: step });

export function useStepHistory({
  enabled,
  step,
  maxStep,
  setStep,
}: {
  /** False until the saved booking has been read. */
  enabled: boolean;
  step: BookingStep;
  /** The furthest step the information entered so far allows. */
  maxStep: BookingStep;
  setStep: (step: BookingStep) => void;
}): (target: BookingStep) => void {
  const latest = useRef({ step, maxStep, setStep });
  useEffect(() => {
    latest.current = { step, maxStep, setStep };
  });

  useEffect(() => {
    if (!enabled) return;

    function follow(target: BookingStep) {
      const { maxStep, setStep } = latest.current;
      const allowed = Math.min(target, maxStep) as BookingStep;
      setStep(allowed);
      // E.g. pressing Forward to the review after emptying a required box.
      if (allowed < target) window.history.go(allowed - target);
    }

    const current = stepInHistory();
    if (current) {
      // Refreshed, or came back from the payment page: the entries still exist.
      follow(current);
    } else {
      // Fresh visit. Resuming a saved booking gets the earlier steps behind it.
      const start = Math.min(latest.current.step, latest.current.maxStep) as BookingStep;
      window.history.replaceState(stateFor(1), "");
      for (let s = 2; s <= start; s++) window.history.pushState(stateFor(s), "");
      latest.current.setStep(start);
    }

    function onPopState() {
      const target = stepInHistory();
      if (target) follow(target);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [enabled]);

  return useCallback((target: BookingStep) => {
    const { step, setStep } = latest.current;
    if (target === step) return;
    // The header's "Book Now" link rewrites the current entry without our mark.
    if (stepInHistory() !== step) window.history.replaceState(stateFor(step), "");
    if (target < step) {
      window.history.go(target - step); // popstate then shows the step
    } else {
      window.history.pushState(stateFor(target), "");
      setStep(target);
    }
  }, []);
}
