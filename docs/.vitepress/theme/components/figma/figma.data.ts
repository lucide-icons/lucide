import iconNodes from '../../../data/iconNodes/index.ts';
import * as iconDetails from '../../../data/iconDetails/index.ts';
import { getReleasedIconCount, isVisibleIcon } from '../../../lib/releasedIcons.ts';
import type { IconNode } from '../../types.ts';

/** Fills the visible part of the canvas frame behind the plugin, also where it is at its widest. */
const CANVAS_ICON_COUNT = 510;

const pluginCategories = [
  {
    title: 'Accessibility',
    icons: [
      'info',
      'eye',
      'circle-question-mark',
      'eye-off',
      'sun',
      'moon',
      'hand',
      'ear',
      'glasses',
      'person-wheelchair-mobility',
      'person-arms-spread',
      'zoom-in',
      'zoom-out',
      'contrast',
    ],
  },
  {
    title: 'Accounts & access',
    icons: [
      'user',
      'settings',
      'users',
      'shield-check',
      'log-out',
      'user-round',
      'bell',
      'bookmark',
      'sliders-horizontal',
      'shield',
      'credit-card',
      'wallet',
      'wrench',
      'tag',
      'ban',
      'lock',
      'key',
    ],
  },
  {
    title: 'Design',
    icons: [
      'pen-tool',
      'palette',
      'brush',
      'pipette',
      'pencil',
      'eraser',
      'layers',
      'shapes',
      'frame',
      'crop',
      'ruler',
      'type',
      'move',
      'scissors',
      'component',
      'swatch-book',
      'wand-sparkles',
      'grid-3x3',
      'square-pen',
      'image',
    ],
  },
  {
    title: 'Communication',
    icons: ['mail', 'message-circle', 'phone', 'send', 'at-sign', 'inbox', 'megaphone'],
  },
  {
    title: 'Travel & nature',
    icons: [
      'map-pin',
      'compass',
      'globe',
      'plane',
      'person-cycling',
      'anchor',
      'umbrella',
      'leaf',
      'cloud',
      'flag',
      'rocket',
      'mountain',
      'tree-pine',
    ],
  },
  {
    title: 'Things',
    icons: [
      'heart',
      'star',
      'camera',
      'calendar',
      'house',
      'gift',
      'trophy',
      'lightbulb',
      'coffee',
      'eighth-notes',
      'folder',
      'file-text',
      'shopping-cart',
      'sparkles',
      'zap',
      'feather',
      'box',
      'download',
      'refresh-cw',
      'keyboard',
      'command',
      'search',
    ],
  },
];

export interface NamedIcon {
  name: string;
  iconNode: IconNode;
}

function getIcon(name: string): NamedIcon {
  const iconNode = (iconNodes as Record<string, IconNode>)[name];

  if (!iconNode) {
    throw new Error(`Icon "${name}" on the Figma page doesn't exist. Please update figma.data.ts.`);
  }

  return { name, iconNode };
}

const loader = {
  async load() {
    return {
      iconsCount: getReleasedIconCount(),
      canvasIcons: Object.values(iconDetails)
        .filter(isVisibleIcon)
        .map(({ name }) => name)
        .sort()
        .slice(0, CANVAS_ICON_COUNT)
        .map(getIcon),
      pluginCategories: pluginCategories.map(({ title, icons }) => ({
        title,
        icons: icons.map(getIcon),
      })),
    };
  },
};

declare const data: Awaited<ReturnType<typeof loader.load>>;

export { data };
export default loader;
