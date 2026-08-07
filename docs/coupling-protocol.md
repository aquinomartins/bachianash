# Coupling protocol 1.0

Every message has `protocolVersion`, `messageId`, `timestamp`, `senderId`, `receiverId`, `type`, and `payload`. Version 1.0 defines HELLO, CAPABILITIES, STATE, PROPOSE, ACCEPT, COMMIT, EVENT, and DISCONNECT; incompatible versions and invalid recipients are rejected.

The p7 handshake detects `A.P1 ↔ B.P1`, exchanges bidirectional HELLO, capabilities, and state, then A proposes p7, B accepts, and both commit. Only then does `C_AB` become COUPLED and later ACTIVE. DISCONNECT terminates the operational relation. Timestamps are logical and the same rules apply to the simulator and future firmware.
