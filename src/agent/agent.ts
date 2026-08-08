import { EventLog } from '../events/event-log.js';
import { message, validateMessage, type ProtocolMessage } from '../protocol/types.js';
import type { Transport } from '../transport/local-transport.js';
export type AgentPhase = 'DISCONNECTED'|'DETECTED'|'DISCOVERING'|'NEGOTIATING'|'COUPLED'|'ACTIVE'|'FAILED';
export interface AgentState { phase: AgentPhase; light: 'off'|'glowing'; kinetic: 'still'|'moving'; lastPeerState?: AgentPhase }
export interface AgentDefinition { id: string; objectType: string; capabilities: readonly string[]; port: string }
export class Agent {
  readonly state: AgentState = { phase: 'DISCONNECTED', light: 'off', kinetic: 'still' };
  readonly memory: ProtocolMessage[] = [];
  constructor(readonly definition: AgentDefinition, private readonly transport: Transport, readonly events: EventLog) { transport.register(definition.id, value => this.receive(value)); }
  transition(phase: AgentPhase, at: number): void { if (this.state.phase === phase) return; this.state.phase = phase; this.events.append(this.definition.id, phase, at); }
  send(type: ProtocolMessage['type'], receiverId: string, at: number, payload: Record<string, unknown> = {}): void { this.transport.send(message(type, this.definition.id, receiverId, at, payload)); }
  private receive(value: ProtocolMessage): void {
    validateMessage(value); if (value.receiverId !== this.definition.id) throw new Error('Message addressed to another object');
    this.memory.push(value); this.events.append(this.definition.id, `RECEIVED_${value.type}`, value.timestamp, value.payload);
    if (value.type === 'STATE' && typeof value.payload.phase === 'string') this.state.lastPeerState = value.payload.phase as AgentPhase;
    if (value.type === 'EVENT' && value.payload.kind === 'touch' && this.definition.id === 'B') { this.state.kinetic = 'moving'; this.events.append('B', 'MOVEMENT', value.timestamp, { cause: 'touch:A' }); this.send('EVENT', 'A', value.timestamp, { kind: 'movement' }); }
    if (value.type === 'EVENT' && value.payload.kind === 'movement' && this.definition.id === 'A') { this.state.light = 'glowing'; this.events.append('A', 'LIGHT', value.timestamp, { cause: 'movement:B' }); }
    if (value.type === 'DISCONNECT') this.transition('DISCONNECTED', value.timestamp);
  }
}
