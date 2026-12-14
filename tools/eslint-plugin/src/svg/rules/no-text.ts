import type { SvgRule } from '../types.ts';

/** Make invisible and non-ASCII characters readable in a message. */
const visible = (text: string) =>
  text.replace(
    /[^\x20-\x7E]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()}`,
  );

const isXmlWhitespace = (char: string) =>
  char === ' ' || char === '\t' || char === '\r' || char === '\n';

const rule: SvgRule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow text and CDATA sections' },
    schema: [],
    messages: {
      text: 'Unexpected text "{{text}}"; only elements are allowed.',
      cdata: 'Unexpected CDATA section; only elements are allowed.',
    },
  },
  create(context) {
    const { sourceCode } = context;

    return {
      Text(node) {
        // XML whitespace only: a no-break or zero-width space is text, even if it can't be seen.
        // Scanned by hand: a trailing `[ \t\r\n]+$` regex backtracks quadratically on long whitespace runs.
        const { value } = node;
        let from = 0;
        let to = value.length;
        while (from < to && isXmlWhitespace(value[from])) from += 1;
        while (to > from && isXmlWhitespace(value[to - 1])) to -= 1;
        if (from === to) return;

        // Report just the text, not the line breaks and indentation around it.
        const content = value.slice(from, to);
        const start = node.range[0] + from;
        const preview = content.replace(/[ \t\r\n]+/g, ' ');
        context.report({
          loc: {
            start: sourceCode.getLocFromIndex(start),
            end: sourceCode.getLocFromIndex(start + content.length),
          },
          messageId: 'text',
          data: { text: `${visible(preview.slice(0, 40))}${preview.length > 40 ? '...' : ''}` },
        });
      },
      CData(node) {
        context.report({ node, messageId: 'cdata' });
      },
    };
  },
};

export default rule;
