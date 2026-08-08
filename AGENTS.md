# Art Mechanism invariants

- Object, agent, coupling, protocol, mechanism, and infrastructure are distinct entities.
- A server must never be required for local coupling operation.
- Every object has its own identity and state.
- Every coupling explicitly references ports.
- Event history is append-only.
- Every protocol change requires versioning.
- Simulators and future firmware obey the same protocol.
- Behavioral changes require tests.
- Do not introduce dependencies or architectural complexity without demonstrated need.
- The visual interface is a projection of domain state and events. It neither implements nor duplicates protocol rules.
