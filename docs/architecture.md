# Architecture

The conceptual object is `O_i = <B_i, K_i, C_i, N_i>`: material body, agent core, coupling interfaces, and a future network interface. Stage 1 implements only virtual `K_i` and `C_i`. `Agent`, `Coupling`, `EventLog`, protocol, and transport are separate modules. `LocalTransport` is an in-process adapter behind `Transport`; future UART, ESP-NOW, TWAI/CAN, or MQTT adapters may replace it without changing message semantics. No server or Internet service participates.

Ports are identities, not incidental metadata: coupling `C_AB` binds `A.P1 ↔ B.P1`.

## Visual projection (Stage 1.5)

The Vite interface is a presentation adapter, not a mechanism, agent, coupling, protocol, or operational infrastructure. Its one-way dependency is:

`Domain (ArtMechanismSimulation) → real events and current state → visual projection`

`SimulationController` invokes the public domain operations and observes the append-only `EventLog`; rendering derives every displayed phase and action from the simulation. It contains no handshake schedule, protocol transition table, or fabricated runtime data. Vite's development server only serves static development assets and is not required by local coupling behavior.

The Stage 1.5 semantic corrections make `C_AB` initially `DISCONNECTED`, record `DETECTED` only after CONNECT recognition, and cancel all pending clock tasks on DISCONNECT. Therefore an early disconnect cannot later restore `COUPLED` or `ACTIVE`, while the events already appended remain intact.
