import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import svg from './index.ts';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: svg.parser } });

/** An icon in the canonical format, with the given lines inside its `<svg>`. */
const icon = (...lines: string[]) =>
  [
    '<svg',
    '  xmlns="http://www.w3.org/2000/svg"',
    '  width="24"',
    '  height="24"',
    '  viewBox="0 0 24 24"',
    '>',
    ...lines.map((line) => `  ${line}`),
    '</svg>',
    '',
  ].join('\n');

const heart = icon('<path d="M12 8v8" />', '<circle cx="12" cy="12" r="10" />');

ruleTester.run('no-text', svg.rules['no-text'], {
  valid: [heart, '<svg>\n\t \r\n</svg>'],
  invalid: [
    {
      // https://github.com/lucide-icons/lucide/blob/c2dd25753da3f25d9ddc351ddb0ee72332189692/icons/square-letter-d.svg#L13
      code: icon('<path d="M12 8v8" />', ']', '<rect width="18" height="18" x="3" y="3" rx="2" />'),
      errors: [
        {
          message: 'Unexpected text "]"; only elements are allowed.',
          line: 8,
          column: 3,
          endLine: 8,
          endColumn: 4,
        },
      ],
    },
    {
      code: icon('<title>Heart</title>'),
      errors: [{ messageId: 'text', data: { text: 'Heart' }, line: 7, column: 10 }],
    },
    {
      // Reported as one problem, without the whitespace around it.
      code: '<svg>\n  stray\n  text   here\n</svg>\n',
      errors: [
        {
          messageId: 'text',
          data: { text: 'stray text here' },
          line: 2,
          column: 3,
          endLine: 3,
          endColumn: 14,
        },
      ],
    },
    {
      // A no-break space is invisible, but it is not whitespace in XML.
      code: '<svg>\u00A0</svg>',
      errors: [{ messageId: 'text', data: { text: '\\u00A0' } }],
    },
    {
      code: `<svg>${'a'.repeat(50)}</svg>`,
      errors: [{ messageId: 'text', data: { text: `${'a'.repeat(40)}...` } }],
    },
    {
      code: '<svg><![CDATA[text]]></svg>',
      errors: [{ messageId: 'cdata', column: 6, endColumn: 22 }],
    },
  ],
});

{
  const options = [{ root: 'svg', children: ['path', 'circle'] }];

  ruleTester.run('allowed-elements', svg.rules['allowed-elements'], {
    valid: [{ code: heart, options }],
    invalid: [
      {
        code: icon('<title>Heart</title>', '<path d="M12 8v8" />'),
        options,
        errors: [
          {
            message: '<title> is not allowed. Allowed elements: <path>, <circle>.',
            line: 7,
            column: 3,
            endColumn: 9,
          },
        ],
      },
      {
        code: '<html />',
        options,
        errors: [{ message: 'Root element must be <svg>, not <html>.' }],
      },
      {
        // Element names are case-sensitive, and the root may not be nested.
        code: icon('<Path />', '<svg />'),
        options,
        errors: [
          { messageId: 'notAllowed', data: { name: 'Path', allowed: '<path>, <circle>' } },
          { messageId: 'notAllowed', data: { name: 'svg', allowed: '<path>, <circle>' } },
        ],
      },
      {
        code: icon('<g>', '  <path d="M12 8v8">', '    <circle />', '  </path>', '</g>'),
        options,
        errors: [
          { messageId: 'notAllowed', data: { name: 'g', allowed: '<path>, <circle>' }, line: 7 },
          { message: '<path> must be a direct child of <svg>, not of <g>.', line: 8 },
          { message: '<circle> must be a direct child of <svg>, not of <path>.', line: 9 },
        ],
      },
    ],
  });
}

{
  const options = [{ svg: ['xmlns', 'width', 'height', 'viewBox'], path: ['d'], circle: [] }];

  ruleTester.run('allowed-attrs', svg.rules['allowed-attrs'], {
    valid: [
      { code: icon('<path d="M12 8v8" />', '<circle />'), options },
      // Elements that are not configured are not checked.
      { code: icon('<rect transform="rotate(45)" />'), options },
    ],
    invalid: [
      {
        code: icon('<path d="M12 8v8" style="color: red" transform="rotate(45)" />'),
        options,
        errors: [
          {
            message: 'Attribute "style" is not allowed on <path>. Allowed attributes: "d".',
            line: 7,
            column: 21,
            endColumn: 39,
          },
          { messageId: 'notAllowed', data: { name: 'transform', element: 'path', allowed: '"d"' } },
        ],
      },
      {
        code: '<svg class="lucide" />',
        options,
        errors: [
          {
            messageId: 'notAllowed',
            data: {
              name: 'class',
              element: 'svg',
              allowed: '"xmlns", "width", "height", "viewBox"',
            },
          },
        ],
      },
      {
        code: icon('<circle r="1" />'),
        options,
        errors: [
          { message: 'Attribute "r" is not allowed on <circle>, which takes no attributes.' },
        ],
      },
    ],
  });
}

{
  const colors = { attrs: ['fill', 'stroke'], values: ['none', 'currentColor'] };

  ruleTester.run('allowed-attr-values', svg.rules['allowed-attr-values'], {
    valid: [
      { code: '<svg fill="none" stroke="currentColor"><path fill="currentColor" /></svg>' },
      { code: '<svg fill="none"><path fill="currentColor" d="red" /></svg>', options: [colors] },
    ],
    invalid: [
      {
        code: '<svg fill="none"><path fill="red" /></svg>',
        options: [colors],
        errors: [
          {
            message: 'fill="red" is not allowed. Allowed values: "none", "currentColor".',
            column: 29,
            endColumn: 34,
          },
        ],
      },
      {
        code: '<svg stroke="#000" width="24" />',
        options: [
          { ...colors, message: 'Icons must inherit their colors.' },
          { attrs: ['width'], values: [] },
        ],
        errors: [
          { message: 'Icons must inherit their colors.', column: 13 },
          { message: 'width="24" is not allowed. Allowed values: .', column: 26 },
        ],
      },
    ],
  });
}

{
  const options = [{ svg: { xmlns: 'http://www.w3.org/2000/svg', width: 24, viewBox: true } }];

  ruleTester.run('require-attrs', svg.rules['require-attrs'], {
    valid: [
      { code: heart, options },
      {
        code: '<svg xmlns="http://www.w3.org/2000/svg" width="24" viewBox="0 0 16 16" />',
        options,
      },
      // Only the configured elements are checked.
      { code: '<g />', options },
    ],
    invalid: [
      {
        code: '<svg\n  width="24"\n/>',
        options,
        errors: [
          {
            message: '<svg> is missing the attribute xmlns="http://www.w3.org/2000/svg".',
            line: 1,
            column: 1,
            endColumn: 5,
          },
          { message: '<svg> is missing the attribute "viewBox".' },
        ],
      },
      {
        code: `<svg xmlns="http://www.w3.org/2000/svg" width='16' viewBox="" />`,
        output: `<svg xmlns="http://www.w3.org/2000/svg" width='24' viewBox="" />`,
        options,
        errors: [
          {
            message: 'Expected width="24", but found width="16".',
            column: 47,
            endColumn: 51,
          },
        ],
      },
    ],
  });
}

{
  // The settings of `pnpm optimize`, see scripts/render/svgoConfig.mts.
  const options = [
    {
      plugins: [
        {
          name: 'preset-default',
          params: { overrides: { convertShapeToPath: false, mergePaths: false } },
        },
      ],
    },
  ];

  /** A path that is not optimized, with what the fix makes of it. */
  const path = (from: string, to: string) => ({
    code: icon(`<path d="${from}" />`),
    output: icon(`<path d="${to}" />`),
    options,
    errors: [{ message: `"d" is not optimized. Expected d="${to}".` }],
  });

  ruleTester.run('optimized', svg.rules.optimized, {
    valid: [
      { code: heart, options },
      // The order of the attributes is up to the formatter.
      { code: icon('<rect x="2" y="5" width="20" height="14" rx="2" />'), options },
      { code: icon('<circle cx="12" cy="12" r=".5" fill="currentColor" />'), options },
      // The root element is not compared.
      { code: '<svg viewBox="0 0 24 24" stroke-width="2.0"><path d="M12 8v8"/></svg>', options },
      // A file SVGO can't make sense of is left to the other rules.
      { code: '<html />', options },
    ],
    invalid: [
      // A closing `Z` on a path that already ends where it started.
      path(
        'M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z',
        'M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5',
      ),
      // A last line back to the start, which closing the path draws as well.
      path(
        'M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z',
        'M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z',
      ),
      // A command that does not move.
      path('M12 6.528V3a1 1 0 0 1 1-1h0', 'M12 6.528V3a1 1 0 0 1 1-1'),
      // Absolute commands and spaces that take more characters than needed.
      path('M 22 14 L 22 10', 'M22 14v-4'),
      path('M7 15h4M15 15h2M7 11h2M13 11h4', 'M7 15h4m4 0h2M7 11h2m4 0h4'),
      // Arc flags without spaces between them.
      path('M18 20v-8a6 6 0 00-12 0v8', 'M18 20v-8a6 6 0 0 0-12 0v8'),
      // More decimals than the precision of 3.
      path('M16.8607 4.4824A6 6 0 0 0 6 8', 'M16.86 4.482A6 6 0 0 0 6 8'),
      {
        // Every attribute is reported and fixed on its own, in the quotes it has.
        code: icon(`<circle cx='16.0' cy="13" r="0.5" fill="currentColor" />`),
        output: icon(`<circle cx='16' cy="13" r=".5" fill="currentColor" />`),
        options,
        errors: [
          {
            message: '"cx" is not optimized. Expected cx="16".',
            line: 7,
            column: 14,
            endColumn: 20,
          },
          { messageId: 'value', data: { name: 'r', expected: '.5' } },
        ],
      },
      {
        code: icon('<path d="M12 8v8" id="line" />'),
        output: icon('<path d="M12 8v8" />'),
        options,
        errors: [{ message: '"id" is redundant, SVGO removes it.', column: 21, endColumn: 30 }],
      },
      {
        code: icon('<ellipse cx="12" cy="12" rx="10" ry="10" />'),
        output: null,
        options,
        errors: [
          {
            message: 'SVGO turns this <ellipse> into <circle>. Optimize the file with SVGO.',
            line: 7,
            column: 3,
            endColumn: 11,
          },
        ],
      },
      {
        // Without knowing which element is gone, nothing can be compared or fixed.
        code: icon('<path d="" />', '<path d="M 22 14 L 22 10" />'),
        output: null,
        options,
        errors: [
          {
            message: 'SVGO leaves 1 element(s) of the 2 in here. Optimize the file with SVGO.',
            line: 1,
          },
        ],
      },
    ],
  });
}
