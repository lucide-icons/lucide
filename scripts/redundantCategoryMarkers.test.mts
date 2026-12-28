import assert from 'node:assert/strict';
import { test } from 'node:test';
import { redundantCategoryMarkers } from './redundantCategoryMarkers.mts';

const categories: Record<string, string[]> = {
  '$extends:file': ['files'],
  '$extends:folder': ['files'],
  '$extends:clock': ['time'],
  '$extends:folder-clock': ['files', 'time'],
};

const check = (...markers: string[]) =>
  redundantCategoryMarkers(markers, (marker) => categories[marker]);

test('keeps the first marker when two parents supply the same categories', () => {
  assert.deepEqual(check('$extends:folder', '$extends:file'), ['$extends:file']);
});

test('allows partial overlap when a marker adds another category', () => {
  assert.deepEqual(check('$extends:folder', '$extends:folder-clock'), []);
});

test('checks the combined categories of all earlier markers', () => {
  assert.deepEqual(check('$extends:file', '$extends:clock', '$extends:folder-clock'), [
    '$extends:folder-clock',
  ]);
});
