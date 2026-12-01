<script lang="ts">
  import FaceSlightlySmiling from '../src/icons/face-slightly-smiling.svelte';
  import type { LucideProps } from '../src/types.js';

  const props: LucideProps = $props();
</script>

<FaceSlightlySmiling {...props}>
  <title id="warn-title">Warning: Action cannot be undone</title>
</FaceSlightlySmiling>
