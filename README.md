# Art Mechanism — Stage 1

A minimal TypeScript proof of local agency and port-specific virtual coupling. It models independent luminous object A and kinetic object B, coupling entity `C_AB` (`A.P1 ↔ B.P1`), protocol 1.0, immutable historical events, p7 negotiation, and the causal interaction A → B → A. There is no backend, broker, database, cloud, or hardware dependency.

## Commands

```sh
pnpm install
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm sim
```

The simulator uses real time for a readable five-second demonstration; automated tests use Vitest fake timers and complete immediately.

## Later hardware decisions

Only when prototypes exist should the project select electrical connectors and pinout, physical detection/debounce, UART versus ESP-NOW versus TWAI/CAN, framing and checksums, retry/time-out policy, power negotiation, persistent-memory limits, security/authentication, clock synchronization, and recovery behavior under brownout or hot unplug. MQTT and infrastructure remain optional observational adapters, never prerequisites for local operation.
