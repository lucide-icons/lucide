import { parseHTML } from 'linkedom';
import { getQueriesForElement } from '@testing-library/dom';
import { renderToString, type AstroComponentFactory } from '@astrojs/runtime';
import type { RenderFn } from './types';

export const render: RenderFn = async (component, options) => {
  const htmlString = await renderToString(component as AstroComponentFactory, {
    ...(options?.props !== undefined ? { props: options.props } : {}),
    ...(options?.slots !== undefined ? { slots: options.slots } : {}),
    partial: true,
  });

  const { document } = parseHTML(injectMissingParentTags(htmlString));
  const container = document.body;

  return { container, html: htmlString, ...getQueriesForElement(container) };
};

// needed so linkedom generates the tree correctly
function injectMissingParentTags(markup: string) {
  return `<html><body>${markup}</body></html>`;
}
