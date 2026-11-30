import type { MatchEvent } from "./content-types";
import type { Competition, CompetitionParticipant } from "./volleyball";

/**
 * Calendar-facing schedule contract for a volleyball fixture.
 *
 * A completed match is intentionally not a fixture status: completion belongs
 * to a separately verified set-by-set result. This prevents the legacy
 * scalar-score calendar contract from becoming a false representation of
 * volleyball set scores.
 */
export interface VolleyballFixture {
  id: string;
  competitionId: string;
  homeParticipantId: string;
  awayParticipantId: string;
  startsAt: string;
  status: "scheduled" | "postponed" | "cancelled";
  seasonLabel?: string;
  roundLabel?: string;
  venue?: string;
  displayOrder?: number;
}

export interface VolleyballCalendarContext {
  competition: Competition;
  participants: readonly CompetitionParticipant[];
}

/**
 * Projects a relational volleyball fixture into the existing calendar display
 * contract. It is a read/display adapter only: it never writes persistence
 * records and never maps set scores to the legacy homeScore/awayScore fields.
 */
export function toCalendarMatchEvent(
  fixture: VolleyballFixture,
  context: VolleyballCalendarContext,
): MatchEvent {
  if (!fixture.id.trim()) throw new Error("Fixture id is required.");
  if (fixture.competitionId !== context.competition.id)
    throw new Error("Fixture and competition ids do not match.");

  const startsAt = new Date(fixture.startsAt);
  if (!fixture.startsAt.trim() || !Number.isFinite(startsAt.getTime()))
    throw new Error("Fixture start date must be a valid ISO date.");

  if (fixture.homeParticipantId === fixture.awayParticipantId)
    throw new Error("A participant cannot play against itself.");

  const home = context.participants.find(
    (participant) => participant.id === fixture.homeParticipantId,
  );
  const away = context.participants.find(
    (participant) => participant.id === fixture.awayParticipantId,
  );

  if (!home || !away) throw new Error("Fixture references an unknown participant.");
  if (home.competitionId !== fixture.competitionId
    || away.competitionId !== fixture.competitionId)
    throw new Error("Fixture participants must belong to its competition.");

  return {
    id: fixture.id,
    dateTime: startsAt.toISOString(),
    homeTeam: home.name,
    awayTeam: away.name,
    type: "Partite",
    competition: context.competition.name,
    status: fixture.status,
    ...(fixture.seasonLabel ? { season: fixture.seasonLabel } : {}),
    ...(fixture.roundLabel ? { round: fixture.roundLabel } : {}),
    ...(fixture.venue ? { venue: fixture.venue } : {}),
    ...(fixture.displayOrder !== undefined ? { order: fixture.displayOrder } : {}),
  };
}
