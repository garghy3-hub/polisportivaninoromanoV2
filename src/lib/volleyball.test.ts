import { describe, expect, it } from "vitest";
import {
  calculateVolleyballStandings,
  validateVolleyballResult,
  validateCompetitionParticipants,
  type CompetitionParticipant,
  type VolleyballMatchResult,
} from "./volleyball";

const participants: CompetitionParticipant[] = [
  { id: "nrm", competitionId: "serie-c", type: "internal", teamId: "team-nrm", name: "Nino Romano", displayOrder: 1 },
  { id: "barcellona", competitionId: "serie-c", type: "external", name: "Più Formazione Barcellona", displayOrder: 2 },
  { id: "zafferana", competitionId: "serie-c", type: "external", name: "Zafferana", displayOrder: 3 },
  { id: "randazzo", competitionId: "serie-c", type: "external", name: "New Randazzo", displayOrder: 4 },
  { id: "paner", competitionId: "serie-c", type: "external", name: "Paner Liberamente Aci Catena", displayOrder: 5 },
];

const straightWin: VolleyballMatchResult = {
  matchId: "match-1", competitionId: "serie-c", homeParticipantId: "nrm", awayParticipantId: "barcellona",
  sets: [
    { setNumber: 1, homePoints: 25, awayPoints: 19 },
    { setNumber: 2, homePoints: 25, awayPoints: 20 },
    { setNumber: 3, homePoints: 27, awayPoints: 25 },
  ],
};

describe("competition participant validation", () => {
  it("requires unique ids, names, order and an internal team link", () => {
    expect(validateCompetitionParticipants(participants)).toEqual([]);
    expect(validateCompetitionParticipants([
      { ...participants[0]!, teamId: undefined },
    ])).toContain("Participant 1: internal participants require a club team id.");
    expect(validateCompetitionParticipants([
      participants[0]!, { ...participants[1]!, id: "nrm" },
    ])).toContain("Participant 2: duplicate participant id nrm.");
  });

  it("does not allow a mixed-competition standings roster", () => {
    expect(validateCompetitionParticipants([
      ...participants,
      { id: "other", competitionId: "under-17", type: "external", name: "Other", displayOrder: 6 },
    ])).toContain("A standings table can contain participants from only one competition.");
  });
});

describe("volleyball result validation", () => {
  it("accepts a valid 3-0 result including a deuce set", () => {
    expect(validateVolleyballResult(straightWin).valid).toBe(true);
  });

  it("accepts a valid five-set match with a 15-point deciding set", () => {
    const result: VolleyballMatchResult = {
      matchId: "match-2", competitionId: "serie-c", homeParticipantId: "nrm", awayParticipantId: "randazzo",
      sets: [
        { setNumber: 1, homePoints: 21, awayPoints: 25 },
        { setNumber: 2, homePoints: 25, awayPoints: 17 },
        { setNumber: 3, homePoints: 25, awayPoints: 15 },
        { setNumber: 4, homePoints: 20, awayPoints: 25 },
        { setNumber: 5, homePoints: 15, awayPoints: 12 },
      ],
    };
    expect(validateVolleyballResult(result).valid).toBe(true);
  });

  it("rejects ties, incomplete matches, bad numbering and impossible set endings", () => {
    expect(validateVolleyballResult({ ...straightWin, sets: straightWin.sets.slice(0, 2) }).valid).toBe(false);
    expect(validateVolleyballResult({ ...straightWin, sets: [{ ...straightWin.sets[0]!, homePoints: 24, awayPoints: 24 }, ...straightWin.sets.slice(1)] }).valid).toBe(false);
    expect(validateVolleyballResult({ ...straightWin, sets: straightWin.sets.map((set, i) => ({ ...set, setNumber: i + 2 })) }).valid).toBe(false);
    expect(validateVolleyballResult({ ...straightWin, sets: [...straightWin.sets, { setNumber: 4, homePoints: 25, awayPoints: 10 }] }).valid).toBe(false);
  });

  it("calculates points, sets and ranking with 3-0/3-1 and 3-2 scoring", () => {
    const fiveSetLoss: VolleyballMatchResult = {
      matchId: "match-2", competitionId: "serie-c", homeParticipantId: "randazzo", awayParticipantId: "nrm",
      sets: [
        { setNumber: 1, homePoints: 25, awayPoints: 21 },
        { setNumber: 2, homePoints: 17, awayPoints: 25 },
        { setNumber: 3, homePoints: 25, awayPoints: 20 },
        { setNumber: 4, homePoints: 19, awayPoints: 25 },
        { setNumber: 5, homePoints: 12, awayPoints: 15 },
      ],
    };
    const table = calculateVolleyballStandings(participants, [straightWin, fiveSetLoss]);
    expect(table[0]?.participantId).toBe("nrm");
    expect(table.find((row) => row.participantId === "nrm")).toMatchObject({
      matchesPlayed: 2, wins: 2, losses: 0, matchPoints: 5, setsFor: 6, setsAgainst: 2,
    });
    expect(table.find((row) => row.participantId === "randazzo")).toMatchObject({
      matchesPlayed: 1, wins: 0, losses: 1, matchPoints: 1, setsFor: 2, setsAgainst: 3,
    });
  });

  it("validates the four known 2026/27 Serie C legacy scorelines", () => {
    const legacyResults: VolleyballMatchResult[] = [
      { matchId: "legacy-barcellona", competitionId: "serie-c", homeParticipantId: "barcellona", awayParticipantId: "nrm",
        sets: [{ setNumber: 1, homePoints: 25, awayPoints: 21 }, { setNumber: 2, homePoints: 25, awayPoints: 18 }, { setNumber: 3, homePoints: 27, awayPoints: 25 }] },
      { matchId: "legacy-zafferana", competitionId: "serie-c", homeParticipantId: "nrm", awayParticipantId: "zafferana",
        sets: [{ setNumber: 1, homePoints: 25, awayPoints: 19 }, { setNumber: 2, homePoints: 25, awayPoints: 19 }, { setNumber: 3, homePoints: 25, awayPoints: 15 }] },
      { matchId: "legacy-new-randazzo", competitionId: "serie-c", homeParticipantId: "randazzo", awayParticipantId: "nrm",
        sets: [{ setNumber: 1, homePoints: 21, awayPoints: 25 }, { setNumber: 2, homePoints: 25, awayPoints: 17 }, { setNumber: 3, homePoints: 15, awayPoints: 25 }, { setNumber: 4, homePoints: 10, awayPoints: 25 }] },
      { matchId: "legacy-paner", competitionId: "serie-c", homeParticipantId: "nrm", awayParticipantId: "paner",
        sets: [{ setNumber: 1, homePoints: 25, awayPoints: 14 }, { setNumber: 2, homePoints: 25, awayPoints: 20 }, { setNumber: 3, homePoints: 25, awayPoints: 20 }] },
    ];
    expect(legacyResults.every((result) => validateVolleyballResult(result).valid)).toBe(true);
    const table = calculateVolleyballStandings(participants, legacyResults);
    expect(table.find((row) => row.participantId === "nrm")).toMatchObject({
      matchesPlayed: 4, wins: 3, losses: 1, matchPoints: 9, setsFor: 9, setsAgainst: 4,
      pointsFor: 306, pointsAgainst: 255,
    });
  });

  it("rejects a match that mixes participants from different competitions", () => {
    const crossCompetition = [
      ...participants,
      { id: "other", competitionId: "under-17", type: "external" as const, name: "Other", displayOrder: 1 },
    ];
    expect(() => calculateVolleyballStandings(crossCompetition, [
      { ...straightWin, awayParticipantId: "other" },
    ])).toThrow(/must belong to competition/);
  });

  it("fails closed for unknown participants and invalid results", () => {
    expect(() => calculateVolleyballStandings(participants, [
      { ...straightWin, awayParticipantId: "missing" },
    ])).toThrow(/Unknown participant/);
    expect(() => calculateVolleyballStandings(participants, [
      { ...straightWin, sets: straightWin.sets.slice(0, 2) },
    ])).toThrow(/Invalid result/);
  });
});
