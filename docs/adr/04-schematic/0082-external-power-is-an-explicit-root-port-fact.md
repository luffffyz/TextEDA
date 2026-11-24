# ADR-0082: External Power Is an Explicit Root Port Fact

Status: Accepted
Date: 2026-11-23
Scope: Decides: `schematic main` uses an `external_power` section to name root ports supplied from outside the board, and only those ports suppress `net.power-undriven`. Does not decide: how a physical connector or battery is modeled inside a module, which remains in the component and module descriptions.
Impact: Adds the language 0.20 `external_power` section and the optional `external_power_ports` field to the schematic IR. Ordinary root ports and module ports remain connectivity facts, not proof of an external power source.

## Decision

A project may explicitly mark an external power entry at the logical root:

```teda
ports
  DC_IN  ADAPTER_P

external_power
  DC_IN
```

Each row names one existing root port. The section is root-only, rows are unique, and an unknown port is an error. The parser projects the sorted port ids to `external_power_ports` in the schematic IR. The field is omitted when the section is empty.

The ERC uses the root port's net as `externallyDrivenNets` only when that port appears in `external_power`. A normal root port still suppresses the single-member-net warning because it is an external interface, but it does not suppress `net.power-undriven`. A module port likewise does not prove that its net is supplied from outside: another module or an on-board source may drive it.

This distinction keeps the common adapter-entry case explicit without silently treating battery inputs or downstream rails as externally powered. Existing files without `external_power` retain their prior syntax and IR shape; they now receive the power-undriven note unless a real pin drives the net.

## Versioning

The surface addition is language 0.20. The schematic IR field is optional and additive in the current v0.23 contract: old shards remain valid, and consumers that do not understand the field still see the ordinary port and net facts. No migration is required; files using the section must update their language version to 0.20.

## Rejected alternatives

- Treating every root port or module port as externally powered would hide missing connections and misclassify battery-backed designs.
- Adding a direction column to every port would conflate ordinary interfaces with the narrower ERC fact and would require direction semantics for non-power ports.
- Naming arbitrary nets directly would allow internal rails to bypass the root boundary and would make the declaration less auditable.
