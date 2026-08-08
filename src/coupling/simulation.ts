import { Agent } from '../agent/agent.js';
import { EventLog } from '../events/event-log.js';
import { LocalTransport } from '../transport/local-transport.js';
import type { Coupling, CouplingState } from './coupling.js';
export interface Clock { setTimeout(callback: () => void, delay: number): number; clearTimeout(handle: number): void; now(): number }
export const systemClock: Clock = {
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: handle => globalThis.clearTimeout(handle),
  now: () => Date.now(),
};
export class ArtMechanismSimulation {
  readonly log = new EventLog(); readonly transport = new LocalTransport();
  readonly A = new Agent({ id: 'A', objectType: 'luminous', capabilities: ['touch','light','memory'], port: 'P1' }, this.transport, this.log);
  readonly B = new Agent({ id: 'B', objectType: 'kinetic', capabilities: ['movement','proximity'], port: 'P1' }, this.transport, this.log);
  readonly coupling: Coupling = { id: 'C_AB', objectA: 'A', portA: 'P1', objectB: 'B', portB: 'P1', profile: 'p7', state: 'DISCONNECTED', createdAt: 0, history: [] };
  #pending = new Set<number>();
  #started = false;
  #ended = false;
  #startedAt = 0;
  #endedAt: number | undefined;
  constructor(private readonly clock: Clock = systemClock) {}
  get logicalTime(): number {
    if (!this.#started) return 0;
    return Math.max(0, (this.#endedAt ?? this.clock.now()) - this.#startedAt);
  }
  private record(type: string, at: number, payload: Record<string, unknown> = {}): void { const event = this.log.append(this.coupling.id, type, at, payload); this.coupling.history.push(event); }
  private couplingState(state: CouplingState, at: number): void { if (this.coupling.state === state) return; this.coupling.state = state; this.record(state, at); }
  private schedule(callback: () => void, delay: number): void {
    const handle = this.clock.setTimeout(() => { this.#pending.delete(handle); callback(); }, delay);
    this.#pending.add(handle);
  }
  private cancelPending(): void { for (const handle of this.#pending) this.clock.clearTimeout(handle); this.#pending.clear(); }
  connect(): void {
    if (this.#started) return;
    this.#started = true;
    this.#startedAt = this.clock.now();
    this.record('CONNECT', 0, { endpoints: 'A.P1 ↔ B.P1' });
    this.schedule(() => { this.A.transition('DETECTED',100); this.B.transition('DETECTED',100); this.couplingState('DETECTED',100); this.A.send('HELLO','B',100,{ port:'P1', objectType:'luminous' }); this.record('HELLO',100,{ direction:'A → B' }); this.B.send('HELLO','A',100,{ port:'P1', objectType:'kinetic' }); this.record('HELLO',100,{ direction:'B → A' }); },100);
    this.schedule(() => { this.A.transition('DISCOVERING',500); this.B.transition('DISCOVERING',500); this.couplingState('DISCOVERING',500); this.A.send('CAPABILITIES','B',500,{ capabilities:this.A.definition.capabilities }); this.B.send('CAPABILITIES','A',500,{ capabilities:this.B.definition.capabilities }); this.record('CAPABILITIES',500,{ direction:'A ↔ B' }); },500);
    this.schedule(() => { this.A.send('STATE','B',1000,{ phase:this.A.state.phase }); this.B.send('STATE','A',1000,{ phase:this.B.state.phase }); this.record('STATE',1000,{ direction:'A ↔ B' }); },1000);
    this.schedule(() => { this.A.transition('NEGOTIATING',1500); this.B.transition('NEGOTIATING',1500); this.couplingState('NEGOTIATING',1500); this.A.send('PROPOSE','B',1500,{ profile:'p7' }); this.record('PROPOSE',1500,{ profile:'p7' }); },1500);
    this.schedule(() => { this.B.send('ACCEPT','A',2000,{ profile:'p7' }); this.record('ACCEPT',2000,{ profile:'p7' }); },2000);
    this.schedule(() => { this.A.send('COMMIT','B',2500,{ profile:'p7' }); this.B.send('COMMIT','A',2500,{ profile:'p7' }); this.record('COMMIT',2500,{ profile:'p7' }); },2500);
    this.schedule(() => { this.A.transition('COUPLED',3000); this.B.transition('COUPLED',3000); this.couplingState('COUPLED',3000); },3000);
    this.schedule(() => this.record('ACTION',4000,{ name:'activation' }),4000);
    this.schedule(() => { this.A.transition('ACTIVE',5000); this.B.transition('ACTIVE',5000); this.couplingState('ACTIVE',5000); },5000);
  }
  touchA(at = this.logicalTime): void { if (this.coupling.state !== 'ACTIVE') throw new Error('Coupling is not active'); this.log.append('A','TOUCH',at); this.A.send('EVENT','B',at,{ kind:'touch' }); }
  disconnect(at = this.logicalTime): void { if (!this.#started || this.#ended) return; this.#ended = true; this.#endedAt = this.#startedAt + at; this.cancelPending(); this.A.send('DISCONNECT','B',at,{ couplingId:'C_AB' }); this.B.send('DISCONNECT','A',at,{ couplingId:'C_AB' }); this.couplingState('DISCONNECTED',at); }
}
