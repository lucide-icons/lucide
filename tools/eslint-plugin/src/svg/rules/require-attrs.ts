import type { SvgRule } from '../types.ts';

/** Element name → attribute name → the required value, or `true` when any value will do. */
type Options = [Record<string, Record<string, string | number | true>>];

const rule: SvgRule<Options> = {
  meta: {
    type: 'problem',
    fixable: 'code',
    docs: { description: 'Require attributes on an element, optionally with an exact value' },
    schema: [
      {
        type: 'object',
        additionalProperties: {
          type: 'object',
          additionalProperties: { anyOf: [{ type: ['string', 'number'] }, { const: true }] },
        },
      },
    ],
    messages: {
      missing: '<{{element}}> is missing the attribute {{expected}}.',
      wrongValue: 'Expected {{expected}}, but found {{name}}="{{value}}".',
    },
  },
  create(context) {
    const [requiredByElement] = context.options;

    return {
      Element(node) {
        if (!Object.hasOwn(requiredByElement, node.name)) return;

        for (const [name, required] of Object.entries(requiredByElement[node.name])) {
          const value = required === true ? null : String(required);
          const expected = value === null ? `"${name}"` : `${name}="${value}"`;
          const attribute = node.attributes.find((attr) => attr.name === name);

          if (!attribute) {
            // After the last attribute, or the element name. Where it goes is up to the formatter.
            const after = node.attributes.at(-1) ?? node.openStart;
            context.report({
              loc: node.openStart.loc,
              messageId: 'missing',
              data: { element: node.name, expected },
              // Without a required value there is nothing to add.
              fix:
                value === null
                  ? undefined
                  : (fixer) => fixer.insertTextAfterRange(after.range, ` ${expected}`),
            });
          } else if (value !== null && attribute.value !== value) {
            context.report({
              loc: attribute.literal.loc,
              messageId: 'wrongValue',
              data: { expected, name, value: attribute.value },
              fix: (fixer) =>
                fixer.replaceTextRange(
                  attribute.literal.range,
                  `${attribute.quote}${value}${attribute.quote}`,
                ),
            });
          }
        }
      },
    };
  },
};

export default rule;
