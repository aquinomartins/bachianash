import { PROTOCOL_VERSION } from '../protocol/types.js';
export interface DomainEvent { readonly eventId: string; readonly timestamp: number; readonly objectId: string; readonly type: string; readonly protocolVersion: string; readonly payload: Readonly<Record<string, unknown>> }
export class EventLog {
  #events: DomainEvent[] = [];
  #listeners = new Set<(event: DomainEvent) => void>();
  append(objectId: string, type: string, timestamp: number, payload: Record<string, unknown> = {}): DomainEvent {
    const event = Object.freeze({ eventId: `e-${this.#events.length + 1}`, timestamp, objectId, type, protocolVersion: PROTOCOL_VERSION, payload: Object.freeze({ ...payload }) });
    this.#events.push(event);
    for (const listener of this.#listeners) listener(event);
    return event;
  }
  all(): readonly DomainEvent[] { return Object.freeze([...this.#events]); }
  subscribe(listener: (event: DomainEvent) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}
