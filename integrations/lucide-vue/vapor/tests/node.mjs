import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Search } from '@lucide/vue';
import { Search as ServerSearch } from '@lucide/vue/experimental/vapor';
import DeepSearch from '@lucide/vue/dist/esm/icons/search.mjs';

// Node's Vue entry has no Vapor renderer. Both imports must use the same server component.
assert.equal(ServerSearch, Search);
assert.equal(createRequire(import.meta.url)('@lucide/vue').Search, Search);
assert.equal(typeof DeepSearch, 'function');
