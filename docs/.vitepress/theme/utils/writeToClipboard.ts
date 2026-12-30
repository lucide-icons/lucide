import { toast } from 'vue-sonner';

/**
 * Copies text and returns whether it worked. Browsers can deny clipboard access, for example in
 * embedded browsers or when the page isn't focused, so tell the user instead of failing silently.
 */
export default async function writeToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    toast.error('Could not copy, your browser blocked clipboard access');
    return false;
  }
}
