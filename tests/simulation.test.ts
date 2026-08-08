import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArtMechanismSimulation } from '../src/coupling/simulation.js';
import { EventLog } from '../src/events/event-log.js';
import { LocalTransport } from '../src/transport/local-transport.js';
import { message, type ProtocolMessage } from '../src/protocol/types.js';

describe('local agent coupling', () => {
  beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
  const active = () => { const s = new ArtMechanismSimulation(); s.connect(); vi.advanceTimersByTime(5000); return s; };
  it('starts A, B and C_AB disconnected', () => { const s = new ArtMechanismSimulation(); expect([s.A.state.phase,s.B.state.phase,s.coupling.state]).toEqual(['DISCONNECTED','DISCONNECTED','DISCONNECTED']); });
  it('records CONNECT before recognition and includes domain coupling phases', () => { const s = active(); expect(s.coupling.history.map(event => event.type)).toEqual(expect.arrayContaining(['CONNECT','DETECTED','DISCOVERING','NEGOTIATING','COUPLED','ACTIVE'])); expect(s.coupling.history.slice(0,3).map(event => event.type)).toEqual(['CONNECT','DETECTED','HELLO']); });
  it('keeps independent object identities and state', () => { const s=active(); expect(s.A.definition.id).toBe('A'); expect(s.B.definition.id).toBe('B'); expect(s.A.state).not.toBe(s.B.state); });
  it('detects explicit ports and sends bidirectional HELLO', () => { const s=new ArtMechanismSimulation(); s.connect(); vi.advanceTimersByTime(100); expect(s.coupling).toMatchObject({objectA:'A',portA:'P1',objectB:'B',portB:'P1'}); expect(s.transport.sent.filter(x=>x.type==='HELLO').map(x=>`${x.senderId}-${x.receiverId}`)).toEqual(['A-B','B-A']); });
  it('exchanges capabilities and state', () => { const s=new ArtMechanismSimulation(); s.connect(); vi.advanceTimersByTime(1000); expect(s.transport.sent.filter(x=>x.type==='CAPABILITIES')).toHaveLength(2); expect(s.transport.sent.filter(x=>x.type==='STATE')).toHaveLength(2); expect(s.A.state.lastPeerState).toBe('DISCOVERING'); });
  it('negotiates and commits p7', () => { const s=new ArtMechanismSimulation(); s.connect(); vi.advanceTimersByTime(2500); expect(s.transport.sent.find(x=>x.type==='PROPOSE')?.payload.profile).toBe('p7'); expect(s.transport.sent.find(x=>x.type==='ACCEPT')?.payload.profile).toBe('p7'); expect(s.transport.sent.filter(x=>x.type==='COMMIT')).toHaveLength(2); });
  it('transitions both agents and coupling through COUPLED to ACTIVE', () => { const s=new ArtMechanismSimulation(); s.connect(); vi.advanceTimersByTime(3000); expect([s.A.state.phase,s.B.state.phase,s.coupling.state]).toEqual(['COUPLED','COUPLED','COUPLED']); vi.advanceTimersByTime(2000); expect([s.A.state.phase,s.B.state.phase,s.coupling.state]).toEqual(['ACTIVE','ACTIVE','ACTIVE']); });
  it('executes touch(A) to movement(B) to light(A)', () => { const s=active(); s.touchA(); expect(s.B.state.kinetic).toBe('moving'); expect(s.A.state.light).toBe('glowing'); expect(s.log.all().filter(x=>['TOUCH','MOVEMENT','LIGHT'].includes(x.type)).map(x=>x.type)).toEqual(['TOUCH','MOVEMENT','LIGHT']); });
  it('disconnects both objects and the coupling', () => { const s=active(); s.disconnect(); expect([s.A.state.phase,s.B.state.phase,s.coupling.state]).toEqual(['DISCONNECTED','DISCONNECTED','DISCONNECTED']); });
  it('preserves immutable append-only history distinct from current state', () => { const s=active(); const snapshot=s.log.all(); expect(()=>{ (snapshot as ProtocolMessage[]).push(message('HELLO','A','B',0,{})); }).toThrow(); s.disconnect(); expect(snapshot.length).toBeLessThan(s.log.all().length); expect(s.coupling.history.map(x=>x.type)).toContain('ACTIVE'); });
  it('rejects incompatible versions and malformed routing', () => { const t=new LocalTransport(); t.register('B',()=>undefined); const incompatible={...message('HELLO','A','B',0,{}),protocolVersion:'2.0'}; expect(()=>t.send(incompatible)).toThrow(/version/); expect(()=>t.send(message('HELLO','A','missing',0,{}))).toThrow(/receiver/); });
  it('puts protocol version 1.0 on every message and event', () => { const s=active(); expect(s.transport.sent.every(x=>x.protocolVersion==='1.0')).toBe(true); expect(s.log.all().every(x=>x.protocolVersion==='1.0')).toBe(true); });
  it('event log freezes historical payloads', () => { const log=new EventLog(); const event=log.append('A','X',0,{value:1}); expect(Object.isFrozen(event.payload)).toBe(true); });
});
