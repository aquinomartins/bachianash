import './styles.css';
import { SimulationController } from './simulation-controller.js';
import { render, shell } from './render.js';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Application root not found');
root.innerHTML = shell();
const controller = new SimulationController(); let selectedId: string | undefined;
controller.subscribe(projection => render(root, projection, selectedId));
root.addEventListener('click', event => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action], [data-event-id], [data-timestamp]'); if (!target) return;
  const timestamp = target.dataset.timestamp; if (timestamp !== undefined) { selectedId = `time:${timestamp}`; render(root, controller.projection, selectedId); return; }
  const eventId = target.dataset.eventId; if (eventId) { selectedId = eventId; render(root, controller.projection, selectedId); return; }
  if (target.dataset.action === 'connect') controller.connect();
  if (target.dataset.action === 'touch') controller.touchA();
  if (target.dataset.action === 'disconnect') controller.disconnect();
  if (target.dataset.action === 'reset') { selectedId = undefined; controller.reset(); }
});
window.addEventListener('beforeunload', () => controller.dispose());
