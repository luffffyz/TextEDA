# ADR-0084: Project Nets Promise Voltage; Module Ports State Requirements

Status: Accepted
Date: 2026-11-24
Scope: Decides: a project net's voltage window is declared once at the schematic root as the project's promise, while a module may state an acceptable voltage window for one of its ports. Does not decide: voltage limits on component ratings or how a physical PCB derives rail limits — see [ADR-0026](../07-devices/0026-a-part-states-its-own-ratings.md) and [ADR-0081](../05-pcb/0081-rail-current-is-a-pcb-rule.md).
Related: [ADR-0026](../07-devices/0026-a-part-states-its-own-ratings.md), [ADR-0069](../03-project/0069-project-level-logical-root-and-physical-board-mapping.md)
Impact: Adds the module `requires` section in language 0.21 and `port_voltage_requirements` to IR v0.24. A root voltage window must be fully contained by every bound module port's acceptable window. Module-local net windows remain in `constraints`; exported nets use the root's window.

## Decision

The project root owns each project net's voltage window. A module does not repeat that window in its `constraints` section when the local net is exported through a port. `constraints` continues to describe module-private nets and component-pin requirements.

A module may independently declare an acceptable voltage window for an interface port:

```teda
ports
  DC_IN  VIN_5V

requires
  voltage  DC_IN  4.5V..5.5V
```

This is a requirement, not a second promise about the connected project net. The requirement is represented separately in the IR with the qualified module port and the bound project net. The root's promised window must be a subset of the module's acceptable window. If no root window is declared, the checker emits a note; it does not report the requirement as satisfied. A promise outside the acceptable window is an error.

A `requires` row must name a declared, bound module port. Only voltage requirements are defined by this decision. The section is module-only. Root `voltage <net>` constraints remain project promises; module `constraints voltage` rows remain valid only for private module nets in language 0.21 and later.

This separates three authorities without inferring a module's input/output direction: the root states what the project net promises, the module states what it can accept, and the component rating states what a part can withstand. Voltage ratings and design promises continue to be compared as defined by [ADR-0026](../07-devices/0026-a-part-states-its-own-ratings.md).

## Versioning

The new module section is available from language 0.21. In files declaring 0.21 or later, a module voltage constraint on a port-bound net is invalid; move the statement to `requires` using the port id. Older language files retain their prior interpretation. The IR adds the optional `port_voltage_requirements` field in v0.24; v0.23 remains unchanged.

## Rejected alternatives

- Keeping both declarations as the same `voltage` constraint preserves duplication and cannot distinguish a module requirement from a project promise.
- Making the module the sole owner removes the project's declared window and leaves the root unable to state its own promise.
- Making the root the sole source of all voltage information loses the reusable module's interface acceptance range.
- Adding a direction field to every port is unnecessary for checking an acceptable voltage range and would affect non-voltage interfaces.
