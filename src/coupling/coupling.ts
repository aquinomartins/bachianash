import type { DomainEvent } from '../events/event-log.js';
export type CouplingState = 'DETECTED'|'DISCOVERING'|'NEGOTIATING'|'COUPLED'|'ACTIVE'|'DISCONNECTED'|'FAILED';
export interface Coupling { readonly id: string; readonly objectA: string; readonly portA: string; readonly objectB: string; readonly portB: string; readonly profile: string; state: CouplingState; readonly createdAt: number; readonly history: DomainEvent[] }
