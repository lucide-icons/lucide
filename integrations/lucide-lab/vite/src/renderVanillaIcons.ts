import { sausage, whisk } from '@lucide/lab';
import { createElement, createIcons } from 'lucide';

export default function renderVanillaIcons(root: HTMLElement) {
  root.innerHTML = '<i data-lucide="whisk" data-testid="replaced-icon"></i>';
  createIcons({ root, icons: { Whisk: whisk } });

  root.append(createElement(sausage, { 'data-testid': 'element-icon' }));
}
