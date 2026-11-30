import { describe, expect, it } from "vitest";
import type { Competition, CompetitionParticipant } from "./volleyball";
import { toCalendarMatchEvent, type VolleyballFixture } from "./volleyball-calendar-adapter";

const competition: Competition = {
  id: "serie-c-2026-27",
  seasonId: "2026-27",
  name: "Serie C Femminile · Girone B",
  slug: "serie-c-femminile-girone-b",
  category: "senior",
  groupLabel: "Girone B",
};

const participants: CompetitionParticipant[] = [
  { id: "nrm", competitionId: competition.id, type: "internal", teamId: "team-nrm", name: "Nino Romano", displayCode: "NRM", displayColor: "#241b6e", displayOrder: 1 },
  { id: "barcellona", competitionId: competition.id, type: "external", name: "Più Formazione Barcellona", displayOrder: 2 },
];

const fixture: VolleyballFixture = {
  id: "fixture-1",
  competitionId: competition.id,
  homeParticipantId: "nrm",
  awayParticipantId: "barcellona",
  startsAt: "2026-12-05T18:00:00+01:00",
  status: "scheduled",
  seasonLabel: "2026/27",
  roundLabel: "6ª giornata",
  venue: "PalaCiantro · Milazzo",
  displayOrder: 6,
};

describe("volleyball calendar adapter", () => {
  it("projects fixture identity and participant display names to the legacy calendar shape", () => {
    expect(toCalendarMatchEvent(fixture, { competition, participants })).toEqual({
      id: "fixture-1",
      dateTime: "2026-12-05T17:00:00.000Z",
      homeTeam: "Nino Romano",
      awayTeam: "Più Formazione Barcellona",
      type: "Partite",
      competition: "Serie C Femminile · Girone B",
      status: "scheduled",
      season: "2026/27",
      round: "6ª giornata",
      venue: "PalaCiantro · Milazzo",
      order: 6,
    });
  });

  it("preserves postponed and cancelled schedule states", () => {
    expect(toCalendarMatchEvent({ ...fixture, status: "postponed" }, { competition, participants }).status)
      .toBe("postponed");
    expect(toCalendarMatchEvent({ ...fixture, status: "cancelled" }, { competition, participants }).status)
      .toBe("cancelled");
  });

  it("does not invent scalar scores for a volleyball fixture", () => {
    const event = toCalendarMatchEvent(fixture, { competition, participants });
    expect(event.homeScore).toBeUndefined();
    expect(event.awayScore).toBeUndefined();
    expect(event.outcome).toBeUndefined();
  });

  it("rejects a fixture linked to a different competition", () => {
    expect(() => toCalendarMatchEvent(
      { ...fixture, competitionId: "under-17" },
      { competition, participants },
    )).toThrow(/ids do not match/);
  });

  it("rejects participants from another competition", () => {
    expect(() => toCalendarMatchEvent(
      fixture,
      { competition, participants: participants.map((participant) => ({ ...participant, competitionId: "under-17" })) },
    )).toThrow(/must belong to its competition/);
  });

  it("rejects unknown and identical participants", () => {
    expect(() => toCalendarMatchEvent(
      { ...fixture, awayParticipantId: "unknown" },
      { competition, participants },
    )).toThrow(/unknown participant/);
    expect(() => toCalendarMatchEvent(
      { ...fixture, awayParticipantId: "nrm" },
      { competition, participants },
    )).toThrow(/against itself/);
  });

  it("rejects invalid fixture identity and dates", () => {
    expect(() => toCalendarMatchEvent(
      { ...fixture, id: " " },
      { competition, participants },
    )).toThrow(/Fixture id is required/);
    expect(() => toCalendarMatchEvent(
      { ...fixture, startsAt: "not-a-date" },
      { competition, participants },
    )).toThrow(/valid ISO date/);
  });
});
