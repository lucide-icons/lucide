import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shallowRef } from 'vue';
import useSearch from '../theme/composables/useSearch.ts';
import { getSearchAliases } from './searchAliases.ts';

test('common actions rank above related names, aliases and tags', () => {
  const icons = shallowRef(
    [
      { name: 'printer-3d', aliases: ['printer-3-d'] },
      { name: 'file-exclamation-point', aliases: ['file-warning'] },
      { name: 'app-window-minus', tags: ['close'] },
      { name: 'printer' },
      { name: 'triangle-exclamation-point', aliases: ['triangle-alert'] },
      { name: 'x' },
    ].map((icon) => ({ ...icon, aliases: getSearchAliases(icon.name, icon.aliases ?? []) })),
  );
  const query = shallowRef('print');
  const results = useSearch(query, icons, [
    { name: 'name', weight: 3 },
    { name: 'aliases', weight: 8 },
    { name: 'tags', weight: 2 },
    { name: 'categories', weight: 1 },
  ]);

  assert.equal(results.value[0].name, 'printer');
  query.value = 'warning';
  assert.equal(results.value[0].name, 'triangle-exclamation-point');
  query.value = 'close';
  assert.equal(results.value[0].name, 'x');
});

test('keeps existing aliases without repeating a search term', () => {
  assert.deepEqual(getSearchAliases('x', ['close']), ['close']);
  assert.deepEqual(getSearchAliases('triangle-exclamation-point', [{ name: 'triangle-alert' }]), [
    'triangle-alert',
    'warning',
  ]);
});
