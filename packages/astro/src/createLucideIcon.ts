import type { AstroComponentFactory } from '@astrojs/runtime';
import type { LucideIconData, LucideIconNode } from './types';
import {
  createComponent,
  render,
  renderComponent,
  renderSlot,
} from '@astrojs/runtime/compiler-runtime';
import Icon from './Icon.astro';

// The Astro TS plugin types this import as `(props) => any`, which has no `moduleId`.
// The compiled module still has it, and `renderToString()` looks component assets up by it.
function compiledModuleId(component: object): string {
  if ('moduleId' in component && typeof component.moduleId === 'string' && component.moduleId) {
    return component.moduleId;
  }

  throw new Error(
    'Icon.astro has no moduleId. Compile @lucide/astro with Astro or @astrojs/vite-plugin-astro before rendering icons.',
  );
}

/**
 * Creates a Lucide icon component from icon data.
 *
 * @param icon Icon data object.
 * @returns Lucide icon component.
 */
function createLucideIcon(icon: LucideIconData): AstroComponentFactory;

/**
 * Creates a Lucide icon component from the legacy icon arguments.
 *
 * @param iconName Icon name.
 * @param iconNode Icon node.
 * @param aliases Optional icon aliases.
 * @returns Lucide icon component.
 */
function createLucideIcon(
  iconName: string,
  iconNode: LucideIconNode[],
  aliases?: string[],
): AstroComponentFactory;

function createLucideIcon(
  iconOrIconName: string | LucideIconData,
  iconNode: LucideIconNode[] = [],
  aliases: string[] = [],
): AstroComponentFactory {
  const icon =
    typeof iconOrIconName === 'string'
      ? {
          name: iconOrIconName,
          node: iconNode,
          aliases,
        }
      : iconOrIconName;
  const moduleId = compiledModuleId(Icon);
  const factory: AstroComponentFactory = ($$result, $$props, $$slots) => {
    const { class: className, ...restProps } = $$props;
    return render`${renderComponent(
      $$result,
      'Icon',
      Icon,
      {
        class: className,
        icon,
        ...restProps,
      },
      { default: () => render`${renderSlot($$result, $$slots['default'])}` },
    )}`;
  };
  const Component = createComponent(factory, moduleId, 'none');
  return Component;
}

export default createLucideIcon;
