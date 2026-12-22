import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getDrawerIconName, toHref } from './iconDrawerUrl.ts';

const url = (path: string) => new URL(path, 'https://lucide.dev');

test('keeps open-drawer a bare flag when other params change', () => {
  const drawerUrl = url('/icons/activity?open-drawer');
  drawerUrl.searchParams.set('search', 'a b');
  assert.equal(toHref(drawerUrl), '/icons/activity?open-drawer&search=a+b');

  drawerUrl.searchParams.delete('search');
  assert.equal(toHref(drawerUrl), '/icons/activity?open-drawer');
});

test('leaves other URLs alone', () => {
  assert.equal(toHref(url('/icons/?search=x#hash')), '/icons/?search=x#hash');
});

test('reads the icon from drawer URLs only', () => {
  assert.equal(getDrawerIconName(url('/icons/activity?open-drawer')), 'activity');
  assert.equal(getDrawerIconName(url('/icons/lab/bee?library=lab&open-drawer=')), 'lab:bee');
  assert.equal(getDrawerIconName(url('/icons/activity')), null);
  assert.equal(getDrawerIconName(url('/icons/?open-drawer')), null);
  assert.equal(getDrawerIconName(url('/icons/categories?open-drawer')), null);
  assert.equal(getDrawerIconName(url('/guide/lucide?open-drawer')), null);
});
