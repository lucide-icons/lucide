import {
  Camera,
  Circle,
  createElement,
  createIcons,
  Droplet,
  Edit2,
  House,
  type IconNode,
  Pen,
} from 'lucide';

const customIconNode: IconNode = [['path', { d: 'M4 12h16' }]];

export default function renderIconShowcase(root: HTMLElement) {
  root.innerHTML = `
    <main aria-label="Lucide integration">
      <i data-lucide="camera" data-testid="static-icon"></i>
      <i
        data-lucide="droplet"
        data-testid="custom-icon"
        class="consumer-icon"
        width="48"
        height="48"
        stroke="red"
        stroke-width="4"
      ></i>
      <i data-lucide="pen" data-testid="canonical-icon"></i>
      <i data-lucide="edit-2" data-testid="alias-icon"></i>
      <i data-lucide="circle" data-testid="labelled-icon" aria-label="Labelled circle"></i>
      <i data-lucide="consumer-line" data-testid="icon-node-icon"></i>
      <i data-icon="house" data-testid="name-attr-icon"></i>
      <template><i data-lucide="camera" data-testid="template-icon"></i></template>
      <div id="shadow-host"></div>
    </main>
  `;

  createIcons({
    root,
    icons: { Camera, Circle, ConsumerLine: customIconNode, Droplet, Edit2, Pen },
    inTemplates: true,
  });

  // `attrs` is applied to every icon in the call, and `nameAttr` picks which elements it covers.
  createIcons({
    root,
    icons: { House },
    nameAttr: 'data-icon',
    attrs: { class: 'shared-icon', stroke: 'purple', 'stroke-width': 3 },
  });

  const main = root.querySelector('main')!;
  main.append(root.querySelector('template')!.content.cloneNode(true));

  const element = createElement(Camera, { 'data-testid': 'element-icon', width: 32, height: 32 });
  main.append(element);

  const shadowRoot = root.querySelector('#shadow-host')!.attachShadow({ mode: 'open' });
  shadowRoot.innerHTML = '<i data-lucide="house" data-testid="shadow-icon"></i>';
  createIcons({ root: shadowRoot, icons: { House } });
}
