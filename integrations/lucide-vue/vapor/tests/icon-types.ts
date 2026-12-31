// Checked by vue-tsc against the published declarations, not run in the browser.
import {
  createLucideIcon,
  type Icon,
  type LucideIconData,
  type LucideIconNode,
} from '@lucide/vue/experimental/vapor';
import type { LucideIconNode as VDomNode } from '@lucide/vue';

type IconProps = InstanceType<typeof Icon>['$props'];
const path: LucideIconNode = ['path', { d: 'M0 0h10' }];
const data: LucideIconData = { node: [path] };
const group: VDomNode = ['g', {}, [path]];

({ icon: data }) satisfies IconProps;
createLucideIcon(data);
createLucideIcon('Line', [path]);

// @ts-expect-error Only the seven supported SVG shape tags are valid.
['g', {}] satisfies LucideIconNode;
// @ts-expect-error Supported shapes must also be flat.
({ node: [['path', {}, [path]]] }) satisfies LucideIconData;
// @ts-expect-error The component cannot render groups.
({ icon: { node: [group] } }) satisfies IconProps;
// @ts-expect-error The legacy prop uses the same node type.
({ name: 'Group', iconNode: [group] }) satisfies IconProps;
// @ts-expect-error Both factory signatures must reject nested shapes.
createLucideIcon({ node: [group] });
// @ts-expect-error The legacy factory also requires flat nodes.
createLucideIcon('Group', [group]);
