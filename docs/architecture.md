# Architecture

The conceptual object is `O_i = <B_i, K_i, C_i, N_i>`: material body, agent core, coupling interfaces, and a future network interface. Stage 1 implements only virtual `K_i` and `C_i`. `Agent`, `Coupling`, `EventLog`, protocol, and transport are separate modules. `LocalTransport` is an in-process adapter behind `Transport`; future UART, ESP-NOW, TWAI/CAN, or MQTT adapters may replace it without changing message semantics. No server or Internet service participates.

Ports are identities, not incidental metadata: coupling `C_AB` binds `A.P1 ↔ B.P1`.
