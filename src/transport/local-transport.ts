import { validateMessage, type ProtocolMessage } from '../protocol/types.js';
export interface Transport { register(id: string, receiver: (message: ProtocolMessage) => void): void; send(message: ProtocolMessage): void }
export class LocalTransport implements Transport {
  #receivers = new Map<string, (message: ProtocolMessage) => void>();
  readonly sent: ProtocolMessage[] = [];
  register(id: string, receiver: (message: ProtocolMessage) => void): void { this.#receivers.set(id, receiver); }
  send(value: ProtocolMessage): void { validateMessage(value); const receiver = this.#receivers.get(value.receiverId); if (!receiver) throw new Error(`Unknown receiver: ${value.receiverId}`); this.sent.push(value); receiver(value); }
}
