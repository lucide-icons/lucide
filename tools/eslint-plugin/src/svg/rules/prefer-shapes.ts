import { pathToShape } from '../pathToShape.ts';
import type { SvgRule } from '../types.ts';

const rule: SvgRule = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description:
        'Require a <path> that draws a circle or a rectangle to be a <circle> or <rect> instead',
    },
    schema: [],
    messages: {
      shape: 'This <path> draws a {{shape}}. Use {{element}} instead.',
    },
  },
  create(context) {
    return {
      Element(node) {
        if (node.name !== 'path') return;
        const d = node.attributes.find((attribute) => attribute.name === 'd');
        const shape = d && pathToShape(d.value);
        if (!shape) return;

        // Its other attributes go along, unless the shape sets them. Whether they are allowed is
        // up to other rules.
        const attributes = [
          ...Object.entries(shape.attributes),
          ...node.attributes
            .filter((attr) => attr !== d && !(attr.name in shape.attributes))
            .map((attr) => [attr.name, attr.value]),
        ];
        const element = `<${[shape.name, ...attributes.map(([name, value]) => `${name}="${value}"`)].join(' ')} />`;

        context.report({
          loc: node.openStart.loc,
          messageId: 'shape',
          data: { shape: shape.name === 'circle' ? 'circle' : 'rectangle', element },
          // A path has no content, but if it had, it could not be written as one tag.
          fix:
            node.children.length > 0
              ? undefined
              : (fixer) => fixer.replaceTextRange(node.range, element),
        });
      },
    };
  },
};

export default rule;
