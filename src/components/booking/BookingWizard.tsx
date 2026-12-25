"use client";

import { useEffect, useMemo, useState } from "react";
import type { SiteSettings } from "@/lib/data/priceTable";
import type { RoomSelection } from "@/lib/booking/types";
import {
  BookingDraft,
  BookingNotes,
  EMPTY_LEAD,
  EMPTY_NOTES,
  LeadGuest,
  RoomGuestDetails,
  loadDraft,
  repairDraft,
  saveDraft,
  syncGuestDetailsToRoom,
} from "@/lib/booking/draft";
import { createDefaultRoomSelection } from "@/lib/booking/defaults";
import { calculateBookingTotal } from "@/lib/booking/pricing";
import { validateBooking } from "@/lib/booking/limits";
import WaitlistForm from "./WaitlistForm";
import RoomsStep from "./RoomsStep";
import DetailsStep from "./DetailsStep";
import ReviewStep from "./ReviewStep";
import TotalPanel from "./TotalPanel";
import StepHeader from "./StepHeader";

function initialDraft(defaultRoomTypeId: string): BookingDraft {
  const room = createDefaultRoomSelection(defaultRoomTypeId);
  return {
    rooms: [room],
    guestDetails: { [room.localId]: syncGuestDetailsToRoom(undefined, room) },
    lead: EMPTY_LEAD,
    notes: EMPTY_NOTES,
    agreedToTerms: false,
    step: 1,
  };
}

export default function BookingWizard({ settings }: { settings: SiteSettings }) {
  const defaultRoomTypeId = settings.priceTable.roomTypes[0]?.roomTypeId ?? "double-queen";
  const [draft, setDraft] = useState<BookingDraft>(() => initialDraft(defaultRoomTypeId));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadDraft();
    const stored =
      saved &&
      repairDraft(
        saved,
        settings.priceTable.roomTypes.map((rt) => rt.roomTypeId)
      );
    if (stored) setDraft(stored);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (hydrated) saveDraft(draft);
  }, [draft, hydrated]);

  const total = useMemo(
    () => calculateBookingTotal(draft.rooms, settings.priceTable, settings.tax),
    [draft.rooms, settings.priceTable, settings.tax]
  );

  const validationIssues = useMemo(() => validateBooking(draft.rooms), [draft.rooms]);

  function updateRooms(rooms: RoomSelection[]) {
    setDraft((d) => {
      const guestDetails = { ...d.guestDetails };
      for (const room of rooms) {
        guestDetails[room.localId] = syncGuestDetailsToRoom(
          guestDetails[room.localId],
          room
        );
      }
      for (const key of Object.keys(guestDetails)) {
        if (!rooms.some((r) => r.localId === key)) delete guestDetails[key];
      }
      return { ...d, rooms, guestDetails };
    });
  }

  function updateGuestDetails(roomLocalId: string, details: RoomGuestDetails) {
    setDraft((d) => ({
      ...d,
      guestDetails: { ...d.guestDetails, [roomLocalId]: details },
    }));
  }

  function updateLead(lead: LeadGuest) {
    setDraft((d) => ({ ...d, lead }));
  }

  function updateNotes(notes: BookingNotes) {
    setDraft((d) => ({ ...d, notes }));
  }

  function updateAgreed(agreedToTerms: boolean) {
    setDraft((d) => ({ ...d, agreedToTerms }));
  }

  function goToStep(step: 1 | 2 | 3) {
    setDraft((d) => ({ ...d, step }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!settings.bookingsOpen) {
    return <WaitlistForm />;
  }

  if (!hydrated) {
    return <div className="py-24 text-center text-navy/60">Loading your booking&hellip;</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 pb-28 lg:pb-12">
      <StepHeader step={draft.step} />

      <div className="grid lg:grid-cols-[1fr_360px] gap-10 mt-8">
        <div className="min-w-0">
          {draft.step === 1 && (
            <RoomsStep
              settings={settings}
              rooms={draft.rooms}
              onChange={updateRooms}
              validationIssues={validationIssues}
              onNext={() => goToStep(2)}
            />
          )}
          {draft.step === 2 && (
            <DetailsStep
              rooms={draft.rooms}
              guestDetails={draft.guestDetails}
              onRoomsChange={updateRooms}
              onGuestDetailsChange={updateGuestDetails}
              lead={draft.lead}
              onLeadChange={updateLead}
              notes={draft.notes}
              onNotesChange={updateNotes}
              onBack={() => goToStep(1)}
              onNext={() => goToStep(3)}
            />
          )}
          {draft.step === 3 && (
            <ReviewStep
              draft={draft}
              settings={settings}
              total={total}
              onAgreedChange={updateAgreed}
              onBack={() => goToStep(2)}
            />
          )}
        </div>

        <TotalPanel
          total={total}
          taxLabel={settings.tax.mode !== "none" ? settings.tax.label : null}
        />
      </div>
    </div>
  );
}
