import { optimize, type Config } from 'svgo';
import { parseForESLint, type ChildNode, type Element } from '../parser.ts';
import type { SvgRule } from '../types.ts';

/** The SVGO config to optimize with. Without one, SVGO uses its default preset. */
type Options = [Config?];

const elementsIn = (nodes: ChildNode[]) =>
  nodes.filter((node): node is Element => node.type === 'Element');

const rule: SvgRule<Options> = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: 'Require the elements inside the root to be as SVGO would optimize them',
    },
    schema: [
      {
        type: 'object',
        properties: {
          plugins: { type: 'array' },
          multipass: { type: 'boolean' },
          floatPrecision: { type: 'number' },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      value: '"{{name}}" is not optimized. Expected {{name}}="{{expected}}".',
      redundant: '"{{name}}" is redundant, SVGO removes it.',
      element: 'SVGO turns this <{{name}}> into <{{expected}}>. Optimize the file with SVGO.',
      count:
        'SVGO leaves {{expected}} element(s) of the {{found}} in here. Optimize the file with SVGO.',
    },
  },
  create(context) {
    const [config] = context.options;
    const { text } = context.sourceCode;

    return {
      Program(node) {
        let optimized;
        try {
          optimized = parseForESLint(optimize(text, config).data).ast;
        } catch {
          // Markup SVGO can't read is not this rule's problem, the parser reports it.
          return;
        }

        const [root] = elementsIn(node.body);
        const [optimizedRoot] = elementsIn(optimized.body);
        if (!root || !optimizedRoot) return;

        const children = elementsIn(root.children);
        const expected = elementsIn(optimizedRoot.children);

        // Elements are compared by position. If SVGO removed or merged some, that no longer says
        // which belongs to which, and a fix would move values to the wrong element.
        if (children.length !== expected.length) {
          context.report({
            loc: root.openStart.loc,
            messageId: 'count',
            data: { expected: String(expected.length), found: String(children.length) },
          });
          return;
        }

        children.forEach((child, index) => {
          const target = expected[index];

          if (child.name !== target.name) {
            context.report({
              loc: child.openStart.loc,
              messageId: 'element',
              data: { name: child.name, expected: target.name },
            });
            return;
          }

          // By name, so the order of the attributes is free. That is formatting.
          for (const attribute of child.attributes) {
            const { name, quote, literal } = attribute;
            const optimizedValue = target.attributes.find((attr) => attr.name === name)?.value;

            if (optimizedValue === undefined) {
              // Take the whitespace in front along, so no gap is left behind.
              let start = attribute.range[0];
              while (/\s/.test(text[start - 1])) start--;

              context.report({
                loc: attribute.loc,
                messageId: 'redundant',
                data: { name },
                fix: (fixer) => fixer.removeRange([start, attribute.range[1]]),
              });
            } else if (optimizedValue !== attribute.value) {
              context.report({
                loc: literal.loc,
                messageId: 'value',
                data: { name, expected: optimizedValue },
                fix: (fixer) =>
                  fixer.replaceTextRange(literal.range, `${quote}${optimizedValue}${quote}`),
              });
            }
          }
        });
      },
    };
  },
};

export default rule;
