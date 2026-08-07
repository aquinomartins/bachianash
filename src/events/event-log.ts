import { PROTOCOL_VERSION } from '../protocol/types.js';
export interface DomainEvent { readonly eventId: string; readonly timestamp: number; readonly objectId: string; readonly type: string; readonly protocolVersion: string; readonly payload: Readonly<Record<string, unknown>> }
export class EventLog {
  #events: DomainEvent[] = [];
  append(objectId: string, type: string, timestamp: number, payload: Record<string, unknown> = {}): DomainEvent {
    const event = Object.freeze({ eventId: `e-${this.#events.length + 1}`, timestamp, objectId, type, protocolVersion: PROTOCOL_VERSION, payload: Object.freeze({ ...payload }) });
    this.#events.push(event); return event;
  }
  all(): readonly DomainEvent[] { return Object.freeze([...this.#events]); }
}
