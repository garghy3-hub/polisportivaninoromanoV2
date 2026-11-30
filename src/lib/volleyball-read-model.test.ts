import { describe, expect, it } from "vitest";
import { buildVolleyballCompetitionReadModel } from "./volleyball-read-model";
import type { Competition, CompetitionParticipant, VolleyballMatchResult } from "./volleyball";
import type { VolleyballFixture } from "./volleyball-calendar-adapter";

const competition: Competition = {
  id: "serie-c",
  seasonId: "2026-27",
  name: "Serie C Femminile",
  slug: "serie-c-femminile",
  category: "senior",
  groupLabel: "Girone B",
};

const participants: CompetitionParticipant[] = [
  { id: "nrm", competitionId: "serie-c", type: "internal", teamId: "team-nrm", name: "Nino Romano", displayOrder: 1 },
  { id: "opponent", competitionId: "serie-c", type: "external", name: "Avversaria", displayOrder: 2 },
];

const fixture: VolleyballFixture = {
  id: "match-1",
  competitionId: "serie-c",
  homeParticipantId: "nrm",
  awayParticipantId: "opponent",
  startsAt: "2026-11-28T18:00:00+01:00",
  status: "scheduled",
};

const result: VolleyballMatchResult = {
  matchId: "match-1",
  competitionId: "serie-c",
  homeParticipantId: "nrm",
  awayParticipantId: "opponent",
  sets: [
    { setNumber: 1, homePoints: 25, awayPoints: 20 },
    { setNumber: 2, homePoints: 25, awayPoints: 21 },
    { setNumber: 3, homePoints: 25, awayPoints: 22 },
  ],
};

describe("volleyball competition read model", () => {
  it("uses only published revisions for completed calendar events and standings", () => {
    const model = buildVolleyballCompetitionReadModel({
      competition,
      participants,
      fixtures: [fixture],
      resultRevisions: [
        { id: "draft", status: "draft", result: { ...result, matchId: "unpublished-draft" } },
        { id: "review", status: "in-review", result },
        { id: "approved", status: "approved", result },
        { id: "published", status: "published", result },
      ],
    });

    expect(model.publishedResultCount).toBe(1);
    expect(model.calendarEvents[0]).toMatchObject({
      id: "match-1",
      status: "completed",
    });
    expect(model.calendarEvents[0]?.homeScore).toBeUndefined();
    expect(model.calendarEvents[0]?.awayScore).toBeUndefined();
    expect(model.standings.find((row) => row.participantId === "nrm")).toMatchObject({
      matchesPlayed: 1,
      wins: 1,
      matchPoints: 3,
      setsFor: 3,
      setsAgainst: 0,
    });
  });

  it("does not count draft or approved-but-unpublished results", () => {
    const model = buildVolleyballCompetitionReadModel({
      competition,
      participants,
      fixtures: [fixture],
      resultRevisions: [
        { id: "draft", status: "draft", result },
        { id: "approved", status: "approved", result },
      ],
    });

    expect(model.publishedResultCount).toBe(0);
    expect(model.calendarEvents[0]?.status).toBe("scheduled");
    expect(model.standings.every((row) => row.matchesPlayed === 0)).toBe(true);
  });

  it("rejects published results without a matching fixture or participant pairing", () => {
    expect(() => buildVolleyballCompetitionReadModel({
      competition, participants, fixtures: [],
      resultRevisions: [{ id: "published", status: "published", result }],
    })).toThrow(/has no fixture/);

    expect(() => buildVolleyballCompetitionReadModel({
      competition, participants,
      fixtures: [{ ...fixture, awayParticipantId: "nrm" }],
      resultRevisions: [{ id: "published", status: "published", result }],
    })).toThrow(/does not match its fixture/);
  });

  it("rejects published results for postponed or cancelled fixtures", () => {
    expect(() => buildVolleyballCompetitionReadModel({
      competition, participants,
      fixtures: [{ ...fixture, status: "postponed" }],
      resultRevisions: [{ id: "published", status: "published", result }],
    })).toThrow(/conflicts with fixture status/);
  });

  it("rejects duplicate fixture ids and participants from another competition", () => {
    expect(() => buildVolleyballCompetitionReadModel({
      competition, participants,
      fixtures: [fixture, fixture],
      resultRevisions: [],
    })).toThrow(/Duplicate fixture id/);

    expect(() => buildVolleyballCompetitionReadModel({
      competition,
      participants: [{ ...participants[0]!, competitionId: "under-17" }],
      fixtures: [],
      resultRevisions: [],
    })).toThrow(/participants must belong/);
  });
});
