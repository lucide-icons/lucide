<script setup lang="ts">
import { ref } from 'vue';
import ButtonMenu from '../base/ButtonMenu.vue';
import { useIconStyleContext } from '../../composables/useIconStyle';
import useConfetti from '../../composables/useConfetti';
import { track } from '../../utils/openpanel';
import getSVGIcon from '../../utils/getSVGIcon';
import downloadData from '../../utils/downloadData';
import writeToClipboard from '../../utils/writeToClipboard';

const downloadText = 'Download!';
const copiedText = 'Copied!';
const confettiText = ref(copiedText);
const props = defineProps<{
  name: string;
  popoverPosition?: 'top' | 'bottom';
  trackingSource?: 'drawer' | 'page';
}>();

function trackCopy(action: string) {
  track('icon_copy', { icon: props.name, action, source: props.trackingSource });
}

const { size } = useIconStyleContext();

const { animate, confetti } = useConfetti();

async function copySVG() {
  trackCopy('copy_svg');
  confettiText.value = copiedText;
  const svgString = getSVGIcon();

  if (await writeToClipboard(svgString)) confetti();
}

async function copyDataUrl() {
  trackCopy('copy_data_url');
  confettiText.value = copiedText;
  const svgString = getSVGIcon();

  // Create SVG data url
  const dataUrl = `data:image/svg+xml;base64,${btoa(svgString)}`;

  if (await writeToClipboard(dataUrl)) confetti();
}

function downloadSVG() {
  trackCopy('download_svg');
  confettiText.value = downloadText;
  const svgString = getSVGIcon();

  downloadData(`${props.name}.svg`, `data:image/svg+xml;base64,${btoa(svgString)}`);
  confetti();
}

function downloadPNG() {
  trackCopy('download_png');
  confettiText.value = downloadText;
  const svgString = getSVGIcon();

  const canvas = document.createElement('canvas');
  canvas.width = size.value;
  canvas.height = size.value;
  const ctx = canvas.getContext('2d');

  const image = new Image();
  image.src = `data:image/svg+xml;base64,${btoa(svgString)}`;
  image.onload = function () {
    ctx.drawImage(image, 0, 0);
    downloadData(`${props.name}.png`, canvas.toDataURL('image/png'));
    confetti();
  };
}
</script>

<template>
  <ButtonMenu
    :buttonClass="`confetti-button ${animate ? 'animate' : ''}`"
    callOptionOnClick
    id="copy-svg-button"
    :data-confetti-text="confettiText"
    :popoverPosition="popoverPosition"
    :options="[
      { text: 'Copy SVG', onClick: copySVG },
      { text: 'Copy Data URL', onClick: copyDataUrl },
      { text: 'Download SVG', onClick: downloadSVG },
      { text: 'Download PNG', onClick: downloadPNG },
    ]"
  />
</template>

<style src="./confetti.css" />
