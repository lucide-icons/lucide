# Benchmark results

`next` at b1d3fc7b compared with the Version 2 rendering at a6edea77, measured on 22 December 2026 with [`run.mts`](./run.mts).

- Node 22.24.0, Chromium 159.0.8154.112, React 19.3.1, 4 cores (Intel(R) Xeon(R) Processor @ 2.10GHz).
- Every build is a production build.
- Timings are the median of three runs, and each run reports a median itself. They depend on the machine, so compare the columns and not the absolute numbers.

## Limits

| Limit                                                                  | Result                                         |
| ---------------------------------------------------------------------- | ---------------------------------------------- |
| The markup of every icon is the same                                   | Yes: 2,203 icons with 7 prop combinations each |
| Bundles of 1, 10 and 100 icons are not larger, minified and gzipped    | Yes                                            |
| Server render, first render and rerender of 1,000 icons are not slower | Yes, in all three runs                         |

## Bundle size

The size of the icons without React, in bytes.

| Icons | `next`, minified | Version 2, minified | Change | `next`, gzipped | Version 2, gzipped | Change |
| ----- | ---------------- | ------------------- | ------ | --------------- | ------------------ | ------ |
| 1     | 3,378            | 2,043               | −40%   | 1,700           | 1,111              | −35%   |
| 10    | 6,361            | 4,512               | −29%   | 2,711           | 1,887              | −30%   |
| 100   | 35,554           | 27,975              | −21%   | 12,077          | 8,807              | −27%   |

## Speed

In milliseconds.

| Measurement                                        | `next` | Version 2 | Change |
| -------------------------------------------------- | ------ | --------- | ------ |
| Run the modules of all icons in the browser        | 43.2   | 25.1      | −42%   |
| Load the package in Node                           | 72.0   | 51.6      | −28%   |
| Server render, 1,000 different icons               | 15.6   | 10.4      | −33%   |
| First render of 1,000 icons, 1 icon repeated       | 13.3   | 10.0      | −25%   |
| Rerender of 1,000 icons, 1 icon repeated           | 9.3    | 5.0       | −46%   |
| First render of 1,000 icons, 20 icons repeated     | 14.2   | 11.6      | −18%   |
| Rerender of 1,000 icons, 20 icons repeated         | 9.8    | 5.9       | −40%   |
| First render of 1,000 icons, 1,000 different icons | 19.4   | 15.8      | −19%   |
| Rerender of 1,000 icons, 1,000 different icons     | 11.0   | 6.4       | −42%   |

## `renderShape`

Version 2 only: 1,000 different icons, in milliseconds. `next` has no equivalent. Icons without `renderShape` do none of this work.

| Measurement   | No callback | Returns `undefined` | Replaces the shape | Wraps the shape |
| ------------- | ----------- | ------------------- | ------------------ | --------------- |
| Server render | 8.2         | 12.5                | 12.7               | 14.5            |
| First render  | 16.2        | 17.7                | 20.6               | 23.2            |
| Rerender      | 6.4         | 9.3                 | 10.2               | 13.1            |

The variants take turns within one benchmark, so compare them with each other and not with the table above.

## Next.js

A page with 20 icons, built with Next.js 16.4.5 and measured separately from `run.mts`. The JavaScript is what the browser loads for the icons: the scripts of the page, without those of the same page with no icons. Sizes are in bytes.

| Page             | Measurement                       | `next` | Version 2 | Change |
| ---------------- | --------------------------------- | ------ | --------- | ------ |
| Server Component | JavaScript for the icons          | 2,407  | 0         | −100%  |
| Server Component | JavaScript for the icons, gzipped | 1,202  | 0         | −100%  |
| Server Component | HTML                              | 23,368 | 29,432    | +26%   |
| Server Component | HTML, gzipped                     | 4,537  | 4,215     | −7%    |
| Client component | JavaScript for the icons          | 9,648  | 7,149     | −26%   |
| Client component | JavaScript for the icons, gzipped | 3,736  | 2,644     | −29%   |
| Client component | HTML                              | 13,959 | 13,959    | 0%     |
| Client component | HTML, gzipped                     | 3,149  | 3,148     | 0%     |

The HTML of the Server Component page is larger before compression. React adds the output of Server Components to the page for hydration. That used to be the data of each icon, and is now the rendered `<svg>` with all its attributes, which repeat and compress well.
