import { Camera, Edit2, Pen } from 'lucide-static';
import smileUrl from 'lucide-static/icons/smile.svg';
import sprite from 'lucide-static/sprite.svg?raw';
import './iconShowcase.css';

export default function renderIconShowcase(root: HTMLElement) {
  root.innerHTML = `
    <main aria-label="Lucide integration">
      <span data-testid="string-icon">${Camera}</span>
      <span data-testid="canonical-icon">${Pen}</span>
      <span data-testid="alias-icon">${Edit2}</span>
      <img data-testid="image-icon" src="${smileUrl}" alt="Smile" />
      <div data-testid="background-icon" class="background-icon"></div>
      <div style="display: none">${sprite}</div>
      <svg data-testid="sprite-icon" class="sprite-icon"><use href="#alarm-clock-check" /></svg>
      <svg data-testid="sprite-alias-icon" class="sprite-icon"><use href="#edit-2" /></svg>
    </main>
  `;
}
