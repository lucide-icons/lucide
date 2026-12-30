import * as iconDetails from '../data/iconDetails/index.ts';

/**
 * Icons that are not released yet are hidden, except on preview environments
 * where `VITE_SHOW_AWAITING_RELEASE` is set.
 */
export const isVisibleIcon = ({ awaitingRelease }: { awaitingRelease?: boolean }) =>
  !awaitingRelease || process.env.VITE_SHOW_AWAITING_RELEASE === 'true';

/**
 * Number of icons shown on the site, matching the latest release.
 */
export const getReleasedIconCount = () => Object.values(iconDetails).filter(isVisibleIcon).length;
