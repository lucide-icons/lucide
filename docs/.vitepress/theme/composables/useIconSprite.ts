import { onMounted } from 'vue';
import spriteUrl from 'lucide-static/sprite.svg?url';

// Some icons share their name with a category, and `#files` has to keep pointing to the category.
const ID_PREFIX = 'lucide-sprite-';

let sprite: Promise<void> | undefined;

async function insertSprite() {
  const response = await fetch(spriteUrl);
  if (!response.ok) throw new Error(`Could not load the icon sprite: ${response.status}`);

  const { documentElement: svg } = new DOMParser().parseFromString(
    await response.text(),
    'image/svg+xml',
  );

  svg.querySelectorAll('symbol').forEach((symbol) => {
    symbol.id = `${ID_PREFIX}${symbol.id}`;
  });
  // Aliases point to the symbol of the original icon
  svg.querySelectorAll('use').forEach((use) => {
    use.setAttribute('href', `#${ID_PREFIX}${use.getAttribute('href').slice(1)}`);
  });

  svg.setAttribute('aria-hidden', 'true');
  svg.style.display = 'none';
  document.body.append(document.adoptNode(svg));
}

export const getSpriteHref = (iconName: string) => `#${ID_PREFIX}${iconName}`;

/** Places the lucide-static sprite in the page, once, for the icons without an icon node. */
export default function useIconSprite() {
  onMounted(() => {
    sprite ??= insertSprite().catch((error) => {
      // Try again on the next visit to the grid
      sprite = undefined;
      console.error(error);
    });
  });
}
