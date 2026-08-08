import { describe, expect, it } from 'vitest';
import type { DomainEvent } from '../src/events/event-log.js';
import { groupEventsByTimestamp } from '../src/ui/render.js';

const event = (eventId: string, timestamp: number, type: string): DomainEvent => Object.freeze({ eventId, timestamp, objectId: 'C_AB', type, protocolVersion: '1.0', payload: Object.freeze({}) });

describe('timeline projection', () => {
  it('produces one selectable marker group for events at the same timestamp', () => {
    const groups=groupEventsByTimestamp([event('e-1',100,'DETECTED'),event('e-2',100,'HELLO'),event('e-3',500,'DISCOVERING')]);
    expect(groups.map(group=>group.timestamp)).toEqual([100,500]); expect(groups[0]?.events.map(item=>item.eventId)).toEqual(['e-1','e-2']);
  });
  it('reports the exact event count in every timestamp group', () => {
    const groups=groupEventsByTimestamp([event('e-1',1500,'NEGOTIATING'),event('e-2',1500,'PROPOSE'),event('e-3',1500,'RECEIVED_PROPOSE')]);
    expect(groups).toHaveLength(1); expect(groups[0]?.events).toHaveLength(3);
  });
});
