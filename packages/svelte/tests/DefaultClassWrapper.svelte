<script lang="ts">
  import House from '../src/icons/house.svelte';
  import { setLucideProps } from '../src/lucide-svelte.js';

  setLucideProps({ defaultClass: 'global-icon' });
</script>

<House />
<House defaultClass="icon" />
