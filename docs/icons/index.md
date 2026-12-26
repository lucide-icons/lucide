---
title: Icons
description: Browse all Lucide icons.
layout: page
outline: 2
outlineTitle: Categories
sidebar: true
head:
  - - link
    - rel: canonical
      content: https://lucide.dev/icons/
---

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { data } from './icons.data.ts'
import IconsOverview from '~/.vitepress/theme/components/icons/IconsOverview.vue'
import PageContainer from '~/.vitepress/theme/components/PageContainer.vue'
import useIconsWithExternalLibs from '~/.vitepress/theme/composables/useIconsWithExternalLibs'

const icons = useIconsWithExternalLibs(data.icons)
const route = useRoute()
</script>

<div class="VPDoc content">
  <PageContainer class="nav-padding">
    <!-- remount on router navigation to a new ?search=, e.g. from a keyword link -->
    <IconsOverview :key="route.query" :icons="icons" />
  </PageContainer>
</div>
