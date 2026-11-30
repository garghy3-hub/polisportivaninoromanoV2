import type { MatchEvent } from "./content-types";
import {
  calculateVolleyballStandings,
  type Competition,
  type CompetitionParticipant,
  type VolleyballMatchResult,
  type VolleyballStanding,
} from "./volleyball";
import {
  toCalendarMatchEvent,
  type VolleyballFixture,
} from "./volleyball-calendar-adapter";

export type VolleyballResultRevisionStatus =
  | "draft"
  | "in-review"
  | "approved"
  | "published"
  | "rejected"
  | "superseded";

export interface VolleyballResultRevision {
  id: string;
  status: VolleyballResultRevisionStatus;
  result: VolleyballMatchResult;
}

export interface VolleyballCompetitionReadModel {
  competition: Competition;
  participants: CompetitionParticipant[];
  calendarEvents: MatchEvent[];
  standings: VolleyballStanding[];
  publishedResultCount: number;
}

/**
 * Builds a public-facing, persistence-independent view of one competition.
 * Only published result revisions contribute to completed calendar states
 * and standings. Draft, review, approved-but-unpublished and rejected
 * revisions are deliberately ignored.
 */
export function buildVolleyballCompetitionReadModel(input: {
  competition: Competition;
  participants: readonly CompetitionParticipant[];
  fixtures: readonly VolleyballFixture[];
  resultRevisions: readonly VolleyballResultRevision[];
}): VolleyballCompetitionReadModel {
  const { competition } = input;
  if (!competition.id.trim()) throw new Error("Competition id is required.");

  const participants = [...input.participants]
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));

  if (participants.some((participant) => participant.competitionId !== competition.id))
    throw new Error("All read-model participants must belong to its competition.");

  const fixtureIds = new Set<string>();
  const fixtures = [...input.fixtures];
  for (const fixture of fixtures) {
    if (fixtureIds.has(fixture.id)) throw new Error(`Duplicate fixture id: ${fixture.id}`);
    fixtureIds.add(fixture.id);
    if (fixture.competitionId !== competition.id)
      throw new Error(`Fixture ${fixture.id} belongs to another competition.`);
  }

  const publishedRevisions = input.resultRevisions.filter(
    (revision) => revision.status === "published",
  );
  const publishedResults = new Map<string, VolleyballMatchResult>();

  for (const revision of publishedRevisions) {
    const result = revision.result;
    if (publishedResults.has(result.matchId))
      throw new Error(`Multiple published results exist for match ${result.matchId}.`);
    const fixture = fixtures.find((item) => item.id === result.matchId);
    if (!fixture) throw new Error(`Published result ${result.matchId} has no fixture.`);
    if (fixture.status !== "scheduled")
      throw new Error(`Published result ${result.matchId} conflicts with fixture status ${fixture.status}.`);
    if (result.competitionId !== competition.id
      || result.homeParticipantId !== fixture.homeParticipantId
      || result.awayParticipantId !== fixture.awayParticipantId)
      throw new Error(`Published result ${result.matchId} does not match its fixture.`);
    publishedResults.set(result.matchId, result);
  }

  const calendarEvents = fixtures
    .map((fixture) => {
      const event = toCalendarMatchEvent(fixture, { competition, participants });
      return publishedResults.has(fixture.id)
        ? { ...event, status: "completed" as const }
        : event;
    })
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime)
      || (a.order ?? 0) - (b.order ?? 0)
      || a.id.localeCompare(b.id));

  return {
    competition,
    participants,
    calendarEvents,
    standings: calculateVolleyballStandings(participants, [...publishedResults.values()]),
    publishedResultCount: publishedResults.size,
  };
}
