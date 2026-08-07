import { ArtMechanismSimulation } from '../src/coupling/simulation.js';
const simulation = new ArtMechanismSimulation();
const width = (value: number): string => String(value).padStart(4,'0');
simulation.connect();
setTimeout(() => {
  for (const event of simulation.coupling.history) {
    const detail = event.type === 'CONNECT' || event.type === 'COUPLED' ? 'A.P1 ↔ B.P1' : event.type === 'ACTIVE' ? 'C_AB' : event.type === 'ACTION' ? 'activation' : event.payload.profile ? String(event.payload.profile) : event.payload.direction ? String(event.payload.direction) : '';
    console.log(`${width(event.timestamp)}ms  ${event.type.padEnd(12)} ${detail}`.trimEnd());
  }
  console.log('\nTOUCH A'); simulation.touchA(); console.log('MOVEMENT B'); console.log('LIGHT A');
},5000);
