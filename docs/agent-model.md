# Agent model

`K_i = <S_i, X_i, Y_i, δ_i>`. `S_i` is the independently owned mutable current state; `X_i` is validated protocol input; `Y_i` comprises messages and local light/movement actions; `δ_i` is implemented by transitions and message handling. The explicit phases are DISCONNECTED → DETECTED → DISCOVERING → NEGOTIATING → COUPLED → ACTIVE, with FAILED reserved for failure and DISCONNECT returning to DISCONNECTED. Memory retains received messages while the append-only event log records facts separately from current state.
