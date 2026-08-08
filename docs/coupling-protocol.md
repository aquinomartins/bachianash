# Coupling protocol 1.0

Every message has `protocolVersion`, `messageId`, `timestamp`, `senderId`, `receiverId`, `type`, and `payload`. Version 1.0 defines HELLO, CAPABILITIES, STATE, PROPOSE, ACCEPT, COMMIT, EVENT, and DISCONNECT; incompatible versions and invalid recipients are rejected.

The p7 handshake starts with `C_AB` disconnected. CONNECT represents the initial physical/logical event; DETECTED represents its recognition at 100 ms. The objects then exchange bidirectional HELLO, capabilities, and state, A proposes p7, B accepts, and both commit. Only then does `C_AB` become COUPLED and later ACTIVE. DISCONNECT terminates the operational relation and cancels pending handshake transitions. Timestamps are logical and the same protocol 1.0 rules apply to the textual simulator, visual projection, and future firmware.
