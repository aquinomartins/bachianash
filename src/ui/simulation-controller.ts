import { ArtMechanismSimulation, systemClock, type Clock } from '../coupling/simulation.js';
import type { DomainEvent } from '../events/event-log.js';

export interface SimulationProjection {
  readonly simulation: ArtMechanismSimulation;
  readonly events: readonly DomainEvent[];
  readonly elapsed: number;
  readonly started: boolean;
  readonly canConnect: boolean;
  readonly canTouch: boolean;
  readonly canDisconnect: boolean;
}

export type SimulationFactory = () => ArtMechanismSimulation;

export class SimulationController {
  private readonly factory: SimulationFactory;
  private readonly clock: Clock;
  #simulation: ArtMechanismSimulation;
  #unsubscribeLog: () => void = () => undefined;
  #listeners = new Set<(projection: SimulationProjection) => void>();
  #started = false;
  #ended = false;
  #elapsed = 0;
  #ticker: number | undefined;
  constructor(factory?: SimulationFactory, clock: Clock = systemClock) {
    this.clock = clock; this.factory = factory ?? (() => new ArtMechanismSimulation(clock));
    this.#simulation = this.factory(); this.#observeLog();
  }
  get projection(): SimulationProjection {
    return Object.freeze({ simulation: this.#simulation, events: this.#simulation.log.all(), elapsed: this.#elapsed, started: this.#started, canConnect: !this.#started, canTouch: !this.#ended && this.#simulation.coupling.state === 'ACTIVE', canDisconnect: this.#started && !this.#ended });
  }
  subscribe(listener: (projection: SimulationProjection) => void): () => void { this.#listeners.add(listener); listener(this.projection); return () => this.#listeners.delete(listener); }
  connect(): boolean { if (this.#started) return false; this.#started = true; this.#simulation.connect(); this.#tick(); return true; }
  touchA(): boolean { if (this.#simulation.coupling.state !== 'ACTIVE') return false; this.#simulation.touchA(); return true; }
  disconnect(): boolean { if (!this.projection.canDisconnect) return false; this.#ended = true; this.#simulation.disconnect(); this.#elapsed = Math.min(5000, this.#simulation.logicalTime); this.#stopTicker(); this.#emit(); return true; }
  reset(): void { if (this.projection.canDisconnect) this.#simulation.disconnect(); this.#stopTicker(); this.#unsubscribeLog(); this.#simulation = this.factory(); this.#started = false; this.#ended = false; this.#elapsed = 0; this.#observeLog(); this.#emit(); }
  dispose(): void { if (this.projection.canDisconnect) this.#simulation.disconnect(); this.#stopTicker(); this.#unsubscribeLog(); this.#listeners.clear(); }
  #observeLog(): void { this.#unsubscribeLog = this.#simulation.log.subscribe(event => { this.#elapsed = Math.max(this.#elapsed, Math.min(5000, event.timestamp)); this.#emit(); }); }
  #emit(): void { const projection = this.projection; for (const listener of this.#listeners) listener(projection); }
  #tick(): void { this.#elapsed = Math.max(this.#elapsed, Math.min(5000, this.#simulation.logicalTime)); this.#emit(); if (this.#elapsed < 5000 && this.#simulation.coupling.state !== 'DISCONNECTED') this.#ticker = this.clock.setTimeout(() => this.#tick(), 50); }
  #stopTicker(): void { if (this.#ticker !== undefined) this.clock.clearTimeout(this.#ticker); this.#ticker = undefined; }
}
