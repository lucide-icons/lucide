<template>
  <div class="container">
    <slot />
  </div>
</template>

<style scoped>
.container {
  padding: 32px;
  padding-top: 33px;
}

/* Below VitePress' 768 px breakpoint its navbar pads 24 px; line the content up with it. */
@media (max-width: 767px) {
  .container.nav-padding {
    padding-left: 24px;
    padding-right: 24px;
  }
}
</style>
