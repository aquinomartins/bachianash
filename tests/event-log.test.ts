import { describe, expect, it } from 'vitest';
import { EventLog } from '../src/events/event-log.js';

describe('EventLog observation', () => {
  it('notifies observers in append order with the frozen real events', () => {
    const log = new EventLog(); const observed: string[] = [];
    log.subscribe(event => { observed.push(event.type); expect(Object.isFrozen(event)).toBe(true); expect(Object.isFrozen(event.payload)).toBe(true); });
    log.append('A','FIRST',0); log.append('B','SECOND',1);
    expect(observed).toEqual(['FIRST','SECOND']); expect(log.all().map(event => event.type)).toEqual(observed);
  });
  it('unsubscribe prevents later notifications without changing history', () => {
    const log = new EventLog(); const observed: string[] = []; const unsubscribe = log.subscribe(event => observed.push(event.type));
    log.append('A','FIRST',0); unsubscribe(); log.append('A','SECOND',1);
    expect(observed).toEqual(['FIRST']); expect(log.all().map(event => event.type)).toEqual(['FIRST','SECOND']);
    expect(() => (log.all() as unknown[]).push({})).toThrow();
  });
});
