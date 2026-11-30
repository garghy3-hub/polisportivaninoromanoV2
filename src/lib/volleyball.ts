/**
 * Volleyball competition domain primitives.
 *
 * This module is deliberately persistence- and UI-independent. It provides
 * validation and standings calculations for completed best-of-five matches.
 * Competition-specific federation rules can be supplied explicitly.
 */

export interface Competition {
  id: string;
  seasonId: string;
  name: string;
  slug: string;
  category: "senior" | "youth";
  groupLabel?: string;
}

export interface CompetitionParticipant {
  id: string;
  competitionId: string;
  type: "internal" | "external";
  teamId?: string;
  name: string;
  displayCode?: string;
  displayColor?: string;
  displayOrder: number;
}

export interface VolleyballSetScore {
  setNumber: number;
  homePoints: number;
  awayPoints: number;
}

export interface VolleyballMatchResult {
  matchId: string;
  competitionId: string;
  homeParticipantId: string;
  awayParticipantId: string;
  sets: VolleyballSetScore[];
}

export interface VolleyballScoringRules {
  setsToWin: number;
  regularSetTarget: number;
  decidingSetTarget: number;
  pointsToWinBy: number;
  pointsForStraightOrFourSetWin: number;
  pointsForFiveSetWin: number;
  pointsForFiveSetLoss: number;
}

export const DEFAULT_VOLLEYBALL_RULES: Readonly<VolleyballScoringRules> = {
  setsToWin: 3,
  regularSetTarget: 25,
  decidingSetTarget: 15,
  pointsToWinBy: 2,
  pointsForStraightOrFourSetWin: 3,
  pointsForFiveSetWin: 2,
  pointsForFiveSetLoss: 1,
};

export interface VolleyballStanding {
  participantId: string;
  participantName: string;
  matchesPlayed: number;
  wins: number;
  losses: number;
  matchPoints: number;
  setsFor: number;
  setsAgainst: number;
  pointsFor: number;
  pointsAgainst: number;
  setRatio: number;
  pointRatio: number;
  position: number;
}

export interface MatchResultValidation {
  valid: boolean;
  issues: string[];
  homeSetsWon: number;
  awaySetsWon: number;
}

const isNonNegativeInteger = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

export function validateVolleyballResult(
  result: VolleyballMatchResult,
  rules: VolleyballScoringRules = DEFAULT_VOLLEYBALL_RULES,
): MatchResultValidation {
  const issues: string[] = [];
  let homeSetsWon = 0;
  let awaySetsWon = 0;

  if (!result.matchId.trim()) issues.push("Match id is required.");
  if (!result.competitionId.trim()) issues.push("Competition id is required.");
  if (!result.homeParticipantId.trim() || !result.awayParticipantId.trim())
    issues.push("Both participants are required.");
  if (result.homeParticipantId === result.awayParticipantId)
    issues.push("A participant cannot play against itself.");
  if (!Number.isInteger(rules.setsToWin) || rules.setsToWin < 1)
    issues.push("setsToWin must be a positive integer.");
  const pointAwards = [
    rules.pointsForStraightOrFourSetWin,
    rules.pointsForFiveSetWin,
    rules.pointsForFiveSetLoss,
  ];
  if (pointAwards.some((points) => !isNonNegativeInteger(points)))
    issues.push("Match-point awards must be non-negative integers.");
  if (!Number.isInteger(rules.regularSetTarget) || rules.regularSetTarget < 1
    || !Number.isInteger(rules.decidingSetTarget) || rules.decidingSetTarget < 1
    || !Number.isInteger(rules.pointsToWinBy) || rules.pointsToWinBy < 1)
    issues.push("Set scoring rules must be positive integers.");
  if (issues.length) return { valid: false, issues, homeSetsWon, awaySetsWon };

  const maximumSets = rules.setsToWin * 2 - 1;
  if (result.sets.length < rules.setsToWin || result.sets.length > maximumSets)
    issues.push(`A completed match must contain between ${rules.setsToWin} and ${maximumSets} sets.`);

  result.sets.forEach((set, index) => {
    if (set.setNumber !== index + 1)
      issues.push("Set numbers must be consecutive and start at 1.");
    if (!isNonNegativeInteger(set.homePoints) || !isNonNegativeInteger(set.awayPoints)) {
      issues.push(`Set ${index + 1}: scores must be non-negative integers.`);
      return;
    }
    if (homeSetsWon === rules.setsToWin || awaySetsWon === rules.setsToWin)
      issues.push("No sets may be recorded after a team has won the match.");

    const deciding = index === maximumSets - 1;
    const target = deciding ? rules.decidingSetTarget : rules.regularSetTarget;
    const high = Math.max(set.homePoints, set.awayPoints);
    const low = Math.min(set.homePoints, set.awayPoints);
    if (high < target || high - low < rules.pointsToWinBy)
      issues.push(`Set ${index + 1}: the winner must reach ${target} points with a ${rules.pointsToWinBy}-point lead.`);
    if (set.homePoints === set.awayPoints)
      issues.push(`Set ${index + 1}: a set cannot end in a tie.`);

    if (set.homePoints > set.awayPoints) homeSetsWon += 1;
    else if (set.awayPoints > set.homePoints) awaySetsWon += 1;
  });

  if (homeSetsWon !== rules.setsToWin && awaySetsWon !== rules.setsToWin)
    issues.push("The result must identify a match winner.");
  if (result.sets.length < maximumSets && result.sets.length > 0
    && homeSetsWon !== rules.setsToWin && awaySetsWon !== rules.setsToWin)
    issues.push("A match cannot end before a team wins the required number of sets.");

  return { valid: issues.length === 0, issues, homeSetsWon, awaySetsWon };
}

export function validateCompetitionParticipants(
  participants: readonly CompetitionParticipant[],
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const internalTeamIds = new Set<string>();
  const competitionIds = new Set<string>();

  participants.forEach((participant, index) => {
    const label = `Participant ${index + 1}`;
    if (!participant.id.trim()) issues.push(`${label}: id is required.`);
    if (ids.has(participant.id)) issues.push(`${label}: duplicate participant id ${participant.id}.`);
    ids.add(participant.id);
    if (!participant.competitionId.trim()) issues.push(`${label}: competition id is required.`);
    competitionIds.add(participant.competitionId);
    if (!participant.name.trim()) issues.push(`${label}: name is required.`);
    if (!Number.isSafeInteger(participant.displayOrder))
      issues.push(`${label}: display order must be an integer.`);
    if (participant.type === "internal") {
      if (!participant.teamId?.trim()) issues.push(`${label}: internal participants require a club team id.`);
      else {
        if (internalTeamIds.has(participant.teamId))
          issues.push(`${label}: a club team can appear only once in a competition.`);
        internalTeamIds.add(participant.teamId);
      }
    } else if (participant.type === "external") {
      if (participant.teamId !== undefined)
        issues.push(`${label}: external opponents cannot reference a club team id.`);
    } else {
      issues.push(`${label}: unknown participant type.`);
    }
  });

  if (competitionIds.size > 1)
    issues.push("A standings table can contain participants from only one competition.");
  return issues;
}

export function calculateVolleyballStandings(
  participants: readonly CompetitionParticipant[],
  results: readonly VolleyballMatchResult[],
  rules: VolleyballScoringRules = DEFAULT_VOLLEYBALL_RULES,
): VolleyballStanding[] {
  const participantIssues = validateCompetitionParticipants(participants);
  if (participantIssues.length)
    throw new Error(`Invalid competition participants: ${participantIssues.join(" ")}`);

  const rows = new Map<string, VolleyballStanding>();

  for (const participant of participants) {
    if (rows.has(participant.id)) throw new Error(`Duplicate participant id: ${participant.id}`);
    rows.set(participant.id, {
      participantId: participant.id,
      participantName: participant.name,
      matchesPlayed: 0, wins: 0, losses: 0, matchPoints: 0,
      setsFor: 0, setsAgainst: 0, pointsFor: 0, pointsAgainst: 0,
      setRatio: 0, pointRatio: 0, position: 0,
    });
  }

  for (const result of results) {
    const validation = validateVolleyballResult(result, rules);
    if (!validation.valid) {
      throw new Error(`Invalid result for match ${result.matchId}: ${validation.issues.join(" ")}`);
    }
    const home = rows.get(result.homeParticipantId);
    const away = rows.get(result.awayParticipantId);
    if (!home || !away) throw new Error(`Unknown participant in match ${result.matchId}`);
    const homeParticipant = participants.find((participant) => participant.id === home.participantId);
    const awayParticipant = participants.find((participant) => participant.id === away.participantId);
    if (homeParticipant?.competitionId !== result.competitionId
      || awayParticipant?.competitionId !== result.competitionId)
      throw new Error(`Participants in match ${result.matchId} must belong to competition ${result.competitionId}`);

    home.matchesPlayed += 1;
    away.matchesPlayed += 1;
    home.setsFor += validation.homeSetsWon;
    home.setsAgainst += validation.awaySetsWon;
    away.setsFor += validation.awaySetsWon;
    away.setsAgainst += validation.homeSetsWon;

    for (const set of result.sets) {
      home.pointsFor += set.homePoints;
      home.pointsAgainst += set.awayPoints;
      away.pointsFor += set.awayPoints;
      away.pointsAgainst += set.homePoints;
    }

    const homeWon = validation.homeSetsWon > validation.awaySetsWon;
    const winner = homeWon ? home : away;
    const loser = homeWon ? away : home;
    winner.wins += 1;
    loser.losses += 1;
    if (result.sets.length === rules.setsToWin * 2 - 1) {
      winner.matchPoints += rules.pointsForFiveSetWin;
      loser.matchPoints += rules.pointsForFiveSetLoss;
    } else {
      winner.matchPoints += rules.pointsForStraightOrFourSetWin;
    }
  }

  const standings = [...rows.values()].map((row) => ({
    ...row,
    setRatio: row.setsAgainst === 0 ? (row.setsFor > 0 ? Number.POSITIVE_INFINITY : 0)
      : row.setsFor / row.setsAgainst,
    pointRatio: row.pointsAgainst === 0 ? (row.pointsFor > 0 ? Number.POSITIVE_INFINITY : 0)
      : row.pointsFor / row.pointsAgainst,
  }));

  standings.sort((a, b) =>
    b.matchPoints - a.matchPoints
    || b.wins - a.wins
    || b.setRatio - a.setRatio
    || b.pointRatio - a.pointRatio
    || a.participantName.localeCompare(b.participantName, "it")
    || a.participantId.localeCompare(b.participantId),
  );

  return standings.map((row, index) => ({ ...row, position: index + 1 }));
}
