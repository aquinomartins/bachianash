export const PROTOCOL_VERSION = '1.0' as const;
export const MESSAGE_TYPES = ['HELLO', 'CAPABILITIES', 'STATE', 'PROPOSE', 'ACCEPT', 'COMMIT', 'EVENT', 'DISCONNECT'] as const;
export type MessageType = typeof MESSAGE_TYPES[number];
export interface ProtocolMessage<T = Record<string, unknown>> { protocolVersion: string; messageId: string; timestamp: number; senderId: string; receiverId: string; type: MessageType; payload: T }
let sequence = 0;
export function message<T extends Record<string, unknown>>(type: MessageType, senderId: string, receiverId: string, timestamp: number, payload: T): ProtocolMessage<T> {
  return { protocolVersion: PROTOCOL_VERSION, messageId: `m-${++sequence}`, timestamp, senderId, receiverId, type, payload };
}
export function validateMessage(value: ProtocolMessage): void {
  if (value.protocolVersion !== PROTOCOL_VERSION) throw new Error(`Unsupported protocol version: ${value.protocolVersion}`);
  if (!MESSAGE_TYPES.includes(value.type)) throw new Error(`Unsupported message type: ${String(value.type)}`);
  if (!value.messageId || !value.senderId || !value.receiverId || !Number.isFinite(value.timestamp)) throw new Error('Malformed protocol message');
}
