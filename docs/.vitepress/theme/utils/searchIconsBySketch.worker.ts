import type { SketchSearchRequest, SketchSearchResult } from '../types';
import { indexIcons, searchIconsBySketch } from './searchIconsBySketch.ts';

let index: ReturnType<typeof indexIcons> = [];

self.onmessage = ({ data }: MessageEvent<SketchSearchRequest>) => {
  if (data.type === 'index') {
    index = indexIcons(data.icons);
    return;
  }

  const matches = searchIconsBySketch(data.strokes, index);
  self.postMessage({ id: data.id, matches } satisfies SketchSearchResult);
};
