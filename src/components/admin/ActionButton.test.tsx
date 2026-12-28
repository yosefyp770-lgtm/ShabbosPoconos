import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ActionButton from "./ActionButton";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const props = {
  fields: { bookingId: "b1" },
  label: "Go",
  pendingLabel: "Going…",
  doneMessage: "Done.",
  className: "",
};

describe("ActionButton", () => {
  it("sends the fields and says when it's done", async () => {
    const action = vi.fn(async (data: FormData) => {
      expect(data.get("bookingId")).toBe("b1");
    });
    render(<ActionButton {...props} action={action} />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(await screen.findByText("Done.")).toBeTruthy();
    expect(action).toHaveBeenCalledTimes(1);
  });

  it("does nothing when the confirmation is declined", () => {
    const action = vi.fn(async () => {});
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<ActionButton {...props} action={action} confirmMessage="Sure?" />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(action).not.toHaveBeenCalled();
  });

  it("says when it failed", async () => {
    render(<ActionButton {...props} action={async () => { throw new Error("no"); }} />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(await screen.findByText(/didn't work/)).toBeTruthy();
  });
});
