import './styles/placeholder.css';

const record = new URLSearchParams(location.search).has('record');
const app = document.querySelector<HTMLDivElement>('#app')!;

app.innerHTML = `
  <main class="stage">
    <p class="meta">01 / 13 &nbsp; 2 INKS: TEAL + ORANGE</p>
    <h1><span class="teal">Playing</span><span class="orange">Both</span><span class="serif">Sides</span></h1>
    <p class="meta">Placeholder. Stage 0 deploy check 2.</p>
    <p class="meta" data-testid="mode">${record ? 'RECORD MODE ON' : 'RECORD MODE OFF'}</p>
  </main>
`;

document.fonts.ready.then(() => {
  const loaded = ['Anton', 'Fraunces', 'IBM Plex Mono'].filter((f) => document.fonts.check(`16px "${f}"`));
  document.documentElement.dataset.fonts = loaded.join(',');
});
