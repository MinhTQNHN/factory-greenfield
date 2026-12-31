import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createApp } from "../../../server/app.ts";
import { SEED_MEMBERS } from "../../../server/seed.ts";
import { addDays, type TimetableResponse } from "../../../shared/studio.ts";
import { TimetableScreen } from "./timetable-screen";

function renderWithTimetable(data: TimetableResponse) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(["timetable", ""], data);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(TimetableScreen)));
}

describe("Public landing page & timetable screen (AC-2, AC-3, AC-4, AC-5)", () => {
  it("renders studio overview, rooms, class styles, pass packs, and live timetable without out-of-scope controls or member names", async () => {
    const app = createApp(":memory:");
    const current = (await (await app.request("/api/timetable")).json()) as TimetableResponse;
    const next = (await (await app.request(`/api/timetable?week=${addDays(current.weekStart, 7)}`)).json()) as TimetableResponse;
    const combinedClasses = [...current.classes, ...next.classes.slice(0, 6)];
    const html = renderWithTimetable({ ...current, classes: combinedClasses });

    // AC-2.1: Studio intro, rooms, class styles, pass packs, and in-person desk payment note
    expect(html).toContain("Cedar Studio");
    expect(html).toContain("418 Alder Street");
    expect(html).toContain("Sun Room");
    expect(html).toContain("10 spots");
    expect(html).toContain("Timber Room");
    expect(html).toContain("6 spots");
    expect(html).toContain("Pilates");
    expect(html).toContain("Yoga");
    expect(html).toContain("Mobility");
    expect(html).toContain("Drop-in");
    expect(html.match(/\$28/g)).toHaveLength(1);
    expect(html).toContain("14 days");
    expect(html).toContain("5-Pack");
    expect(html.match(/\$125/g)).toHaveLength(1);
    expect(html).toContain("45 days");
    expect(html).toContain("10-Pack");
    expect(html.match(/\$220/g)).toHaveLength(1);
    expect(html).toContain("90 days");
    expect(html).toContain("in person at the studio desk");

    // AC-2.2: Zero sign-in, booking, waitlist, member dashboard, or manager controls
    expect(html).not.toContain("Member Sign In");
    expect(html).not.toContain("Sign in");
    expect(html).not.toContain("Book spot");
    expect(html).not.toContain("Join waitlist");
    expect(html).not.toContain("Member Area");
    expect(html).not.toContain("Studio Manager");

    // AC-3 & AC-4: Timetable controls, exact listitem count matching class rows, and live availability pills
    expect(html).toContain("All days");
    expect(html).toContain("All styles");
    expect(html).toContain("All rooms");
    expect(html).toContain("Prev");
    expect(html).toContain("Next");
    expect(html).toContain("spots left");
    expect(html).toContain("Full — Waitlist open");
    expect(html).toContain("Cancelled");
    expect(html.match(/<li\b/g) ?? []).toHaveLength(combinedClasses.length);

    // AC-5.2: Zero regular member names or CEDAR- codes anywhere in rendered HTML
    expect(html).not.toMatch(/CEDAR-[A-Z0-9]+/);
    for (const member of SEED_MEMBERS) {
      expect(html).not.toContain(member.name);
      expect(html).not.toContain(member.code);
    }
  });
});
