# Volleyball competition foundation

This branch introduces a persistence-independent domain layer for volleyball competitions.

## Included

- Competition and competition-participant contracts, including internal club teams and external opponents.
- Set-by-set match result contract.
- Best-of-five result validation (25-point regular sets, 15-point deciding set, two-point margin).
- Configurable scoring rules and standings calculation.
- Ranking tie-breaks: match points, wins, set ratio, point ratio, participant name and stable id.
- Calendar fixture adapter that keeps schedule data separate from set-by-set results.
- Competition read model that projects fixtures and standings from published result revisions only.

## Boundaries

- This is a domain/read-model foundation only. It does not create database tables, alter existing calendar RPCs, import legacy records, or publish results.
- The default points allocation (3 points for a 3-0/3-1 win; 2-1 for a 3-2 match) is configurable and must be confirmed against the competition regulations before being used for official standings.
- The read model counts only revisions explicitly marked `published`. Draft, in-review, approved-but-unpublished, rejected and superseded revisions do not affect public standings.
- The read model requires each published result to match an existing fixture, competition and home/away participant pairing. A published result changes the projected calendar event to `completed` without inventing legacy scalar scores.
- Competition-specific youth rules may require a different rules configuration.

## Participant integrity

The domain validator also enforces that a standings roster belongs to one competition, participant ids are unique, internal club participants reference a club team exactly once, and external opponents do not masquerade as club teams.

## Calendar boundary adapter

`src/lib/volleyball-calendar-adapter.ts` projects a relational volleyball fixture into the current `MatchEvent` display contract.

- Fixture scheduling data and set-by-set match results remain separate.
- A fixture can be scheduled, postponed or cancelled; completion is derived only from a separately published volleyball result.
- Participant and competition references are checked before projection.
- The adapter intentionally does not populate legacy scalar `homeScore`/`awayScore` or `outcome` fields. A set score such as 25-19 must never be mistaken for a match score.
- This is a pure read/display adapter. It does not change the calendar editor, database schema, RPCs or public data source.

## Competition read model

`src/lib/volleyball-read-model.ts` composes one competition, its participants, fixtures and result revisions into a read-only projection.

- Participant display order is stable.
- Fixtures are sorted chronologically for calendar display.
- Only `published` result revisions contribute to standings or mark a fixture as completed.
- Duplicate fixtures, orphan published results, cross-competition references, mismatched participant pairings and results attached to postponed/cancelled fixtures fail closed.
- The module is not wired to Supabase or public routes. A persistence adapter and publication workflow must be defined and tested separately before integration.
