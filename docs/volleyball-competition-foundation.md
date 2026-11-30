# Volleyball competition foundation

This branch introduces a persistence-independent domain layer for volleyball competitions.

## Included

- Competition and competition-participant contracts, including internal club teams and external opponents.
- Set-by-set match result contract.
- Best-of-five result validation (25-point regular sets, 15-point deciding set, two-point margin).
- Configurable scoring rules and standings calculation.
- Ranking tie-breaks: match points, wins, set ratio, point ratio, participant name and stable id.

## Boundaries

- This is a domain foundation only. It does not create database tables, alter existing calendar RPCs, import legacy records, or publish results.
- The default points allocation (3 points for a 3-0/3-1 win; 2-1 for a 3-2 match) is configurable and must be confirmed against the competition regulations before being used for official standings.
- The module expects only verified completed results. Draft, unverified and unpublished records must not be passed to the public standings projection.
- Competition-specific youth rules may require a different rules configuration.

## Participant integrity

The domain validator also enforces that a standings roster belongs to one competition, participant ids are unique, internal club participants reference a club team exactly once, and external opponents do not masquerade as club teams.
