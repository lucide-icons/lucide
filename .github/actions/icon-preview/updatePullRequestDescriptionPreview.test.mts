import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  endMarker,
  MAX_ICONS,
  renderIconPreview,
  replaceBetweenMarkers,
  startMarker,
} from './updatePullRequestDescriptionPreview.mts';

const SHA = 'abc1234def5678';

describe('renderIconPreview', () => {
  it('renders a linked picture per icon', () => {
    assert.equal(
      renderIconPreview({ pr: 42, sha: SHA, icons: [{ name: 'heart', status: 'added' }] }),
      [
        '<a href="https://review.lucide.dev/pr/42?icon=heart" target="_blank">',
        '<picture>',
        '  <source media="(min-width: 1280px)" srcset="https://review.lucide.dev/api/pr/42/heart/preview.svg?view=full&amp;v=abc1234" />',
        '  <source media="(min-width: 768px)" srcset="https://review.lucide.dev/api/pr/42/heart/preview.svg?view=medium&amp;v=abc1234" />',
        '  <img alt="heart (added)" src="https://review.lucide.dev/api/pr/42/heart/preview.svg?v=abc1234" />',
        '</picture>',
        '</a>',
      ].join('\n'),
    );
  });

  it('uses the status in the alt text', () => {
    const markup = renderIconPreview({
      pr: 1,
      sha: SHA,
      icons: [
        { name: 'heart', status: 'changed' },
        { name: 'star', status: 'added' },
      ],
    });
    assert.match(markup, /alt="heart \(changed\)"/);
    assert.match(markup, /alt="star \(added\)"/);
  });

  it('sorts by name and separates icons with a blank line', () => {
    const markup = renderIconPreview({
      pr: 1,
      sha: SHA,
      icons: [
        { name: 'zap', status: 'added' },
        { name: 'anchor', status: 'changed' },
      ],
    });
    const blocks = markup.split('\n\n');
    assert.equal(blocks.length, 2);
    assert.match(blocks[0], /icon=anchor"/);
    assert.match(blocks[1], /icon=zap"/);
  });

  it('drops invalid icon names', () => {
    const markup = renderIconPreview({
      pr: 1,
      sha: SHA,
      icons: [
        { name: 'heart', status: 'added' },
        { name: 'Heart', status: 'added' },
        { name: '"><script>', status: 'added' },
        { name: '../secret', status: 'changed' },
        { name: '', status: 'changed' },
      ],
    });
    assert.equal(markup.split('\n\n').length, 1);
    assert.match(markup, /icon=heart"/);
    assert.doesNotMatch(markup, /script|secret|Heart/);
  });

  it('returns an empty string without icons', () => {
    assert.equal(renderIconPreview({ pr: 1, sha: SHA, icons: [] }), '');
    assert.equal(
      renderIconPreview({ pr: 1, sha: SHA, icons: [{ name: 'Not Valid', status: 'added' }] }),
      '',
    );
  });

  it(`caps the preview at ${MAX_ICONS} icons and links to the rest`, () => {
    const icons = Array.from({ length: MAX_ICONS + 3 }, (_, index) => ({
      name: `icon-${String(index).padStart(2, '0')}`,
      status: 'added' as const,
    }));
    const markup = renderIconPreview({ pr: 7, sha: SHA, icons });
    const blocks = markup.split('\n\n');

    assert.equal(blocks.length, MAX_ICONS + 1);
    assert.equal(blocks.filter((block) => block.startsWith('<a ')).length, MAX_ICONS);
    assert.doesNotMatch(markup, /icon=icon-40"/);
    assert.match(blocks.at(-1)!, /3 more icons/);
    assert.match(blocks.at(-1)!, /\(https:\/\/review\.lucide\.dev\/pr\/7\)/);
  });

  it('does not add the overflow line at exactly the cap', () => {
    const icons = Array.from({ length: MAX_ICONS }, (_, index) => ({
      name: `icon-${index}`,
      status: 'added' as const,
    }));
    const blocks = renderIconPreview({ pr: 7, sha: SHA, icons }).split('\n\n');
    assert.equal(blocks.length, MAX_ICONS);
  });
});

describe('replaceBetweenMarkers', () => {
  const markup = 'MARKUP\nLINE 2';

  it('replaces the content between the markers', () => {
    const body = `Intro\n\n${startMarker}\n\nold preview\n\n${endMarker}\n\nOutro`;
    assert.equal(
      replaceBetweenMarkers(body, markup),
      `Intro\n\n${startMarker}\n\n${markup}\n\n${endMarker}\n\nOutro`,
    );
  });

  it('keeps the text around the markers byte for byte', () => {
    const before = '## Description\n  trailing spaces  \n\t<!-- comment -->\n\n\n## Icon preview\n';
    const after = '\n\n## Icon use cases   \n- one\n\n\n';
    const body = `${before}${startMarker}${endMarker}${after}`;
    const result = replaceBetweenMarkers(body, markup);

    assert.ok(result.startsWith(`${before}${startMarker}`));
    assert.ok(result.endsWith(`${endMarker}${after}`));
  });

  it('keeps the markers with nothing between them for empty markup', () => {
    const body = `Intro\n\n${startMarker}\n\nold preview\n\n${endMarker}\n\nOutro`;
    assert.equal(
      replaceBetweenMarkers(body, ''),
      `Intro\n\n${startMarker}\n\n${endMarker}\n\nOutro`,
    );
  });

  it('adds the markers at the start when they are missing', () => {
    assert.equal(
      replaceBetweenMarkers('Some description', markup),
      `${startMarker}\n\n${markup}\n\n${endMarker}\n\nSome description`,
    );
  });

  it('adds the markers to an empty body', () => {
    assert.equal(replaceBetweenMarkers('', markup), `${startMarker}\n\n${markup}\n\n${endMarker}`);
  });

  it('throws when the end marker comes before the start marker', () => {
    const body = `${endMarker}\n\n${startMarker}`;
    assert.throws(() => replaceBetweenMarkers(body, markup), /comes before/);
  });

  const count = (text: string, search: string) => text.split(search).length - 1;

  for (const [name, orphan] of [
    ['start', startMarker],
    ['end', endMarker],
  ]) {
    it(`replaces a lone ${name} marker with a fresh pair`, () => {
      const body = `Intro\n\n${orphan}\nOutro`;
      const result = replaceBetweenMarkers(body, markup);

      assert.equal(result, `${startMarker}\n\n${markup}\n\n${endMarker}\n\nIntro\n\nOutro`);
      assert.equal(count(result, startMarker), 1);
      assert.equal(count(result, endMarker), 1);
      assert.equal(replaceBetweenMarkers(result, markup), result);
    });

    it(`removes a lone ${name} marker from a CRLF body`, () => {
      const body = `Intro\r\n\r\n${orphan}\r\nOutro\r\n`;
      const result = replaceBetweenMarkers(body, '');

      assert.equal(result, `${startMarker}\r\n\r\n${endMarker}\r\n\r\nIntro\r\n\r\nOutro\r\n`);
      assert.equal(count(result, startMarker), 1);
      assert.equal(count(result, endMarker), 1);
      assert.equal(replaceBetweenMarkers(result, ''), result);
    });

    it(`removes a lone ${name} marker on the last line`, () => {
      const result = replaceBetweenMarkers(`Intro\n${orphan}`, markup);

      assert.equal(result, `${startMarker}\n\n${markup}\n\n${endMarker}\n\nIntro`);
      assert.equal(replaceBetweenMarkers(result, markup), result);
    });
  }

  it('keeps CRLF line endings', () => {
    const body = `Intro\r\n\r\n${startMarker}\r\n${endMarker}\r\n\r\nOutro\r\n`;
    assert.equal(
      replaceBetweenMarkers(body, markup),
      `Intro\r\n\r\n${startMarker}\r\n\r\nMARKUP\r\nLINE 2\r\n\r\n${endMarker}\r\n\r\nOutro\r\n`,
    );
  });

  it('is idempotent', () => {
    const bodies = [
      `Intro\n\n${startMarker}\n${endMarker}\nOutro`,
      `Intro\r\n${startMarker}\r\n${endMarker}\r\nOutro`,
      'No markers yet',
      '',
    ];
    for (const body of bodies) {
      for (const content of [markup, '']) {
        const once = replaceBetweenMarkers(body, content);
        assert.equal(replaceBetweenMarkers(once, content), once);
      }
    }
  });

  it('is idempotent with real preview markup', () => {
    const preview = renderIconPreview({
      pr: 1,
      sha: SHA,
      icons: [
        { name: 'heart', status: 'added' },
        { name: 'star', status: 'changed' },
      ],
    });
    const once = replaceBetweenMarkers('## Description\n\nText', preview);
    assert.equal(replaceBetweenMarkers(once, preview), once);
  });
});
