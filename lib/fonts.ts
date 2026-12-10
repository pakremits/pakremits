import localFont from 'next/font/local'

/**
 * The site's fonts, from files in lib/font-data/. No runtime requests to
 * Google, no layout shift, and nothing that would need a cookie banner.
 *
 * They used to come from next/font/google, which downloads them during every
 * build; when Google was slow or unreachable from GitHub Actions the build
 * failed, and with it the deploy or a scheduled refresh. The files are the
 * ones Google serves, fetched once by scripts/fetch-fonts.ts (rerun it to
 * update them), which also prints the unicode ranges below.
 *
 * Each family is a variable font split the way Google splits it: a `latin`
 * file, preloaded because every page uses it, and a `latin-ext` file that
 * the browser only fetches for characters such as ₨ or ā. They are two
 * faces, so the CSS lists the extension family first (its unicode-range
 * keeps it to those characters) and the main family, with its size-adjusted
 * fallback, after it; see the --font-* stacks in app/globals.css.
 *
 * Shared between the site, admin and alert layouts so every document gets
 * identical font variables from one definition.
 */

// Weights 400 to 700: checked against every font-weight utility and numeric
// weight in app/ and components/. The files are variable, so one covers them
// all. next/font only accepts literal options, hence the repetition below.

/** All text except the home hero headline, which keeps Bricolage. */
const inter = localFont({
  src: './font-data/inter-latin.woff2',
  weight: '400 700',
  variable: '--font-inter',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const interExt = localFont({
  src: './font-data/inter-latin-ext.woff2',
  weight: '400 700',
  variable: '--font-inter-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

const bricolage = localFont({
  src: './font-data/bricolage-latin.woff2',
  weight: '400 700',
  variable: '--font-bricolage',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const bricolageExt = localFont({
  src: './font-data/bricolage-latin-ext.woff2',
  weight: '400 700',
  variable: '--font-bricolage-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

/**
 * Noto Nastaliq Urdu is 234kB, by far the largest asset on the site, so it is
 * not preloaded: it no longer competes with the CSS and the hero for early
 * bandwidth, and `display: swap` means nothing blocks on it.
 *
 * English pages do not fetch this face at all: the fixed Urdu strings there use
 * `.urdu-fixed` and the subset below. Urdu pages use it throughout.
 */
const nastaliq = localFont({
  src: './font-data/nastaliq-arabic.woff2',
  weight: '400 700',
  variable: '--font-nastaliq',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
  declarations: [{ prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC' }],
})

/**
 * Nastaliq, subset to the fixed Urdu strings that appear on English pages: the
 * hero tagline from the design and the "اردو" switcher label.
 *
 * The full face is 234kB — after compression the single largest asset on the
 * site, larger than all the JavaScript combined, and woff2 cannot be squeezed
 * further by a CDN. English pages were paying all of it to render a couple of
 * fixed phrases. This subset is 92kB and covers exactly those.
 *
 * The shipped .woff2 still carries the glyphs for the old "بھیجو" wordmark,
 * which the PakRemits logo replaced. Harmless — a superset renders correctly —
 * but the next regeneration drops them, which is why they are not in the
 * --text string below.
 *
 * Regenerate with (fonttools in a venv):
 *   pyftsubset lib/font-data/nastaliq-arabic.woff2 --text="پیسے بھیجنے سے پہلے ریٹ چیک کریں اردو" \
 *     --output-file=lib/font-data/nastaliq-latin-pages.woff2 \
 *     --flavor=woff2 --layout-features='*' --no-hinting
 *
 * `--layout-features='*'` is not optional: drop it and Nastaliq's joining and
 * ligature rules go with it, rendering the words as disconnected letters.
 */
const nastaliqSubset = localFont({
  src: './font-data/nastaliq-latin-pages.woff2',
  variable: '--font-nastaliq-subset',
  display: 'swap',
  // Only three short phrases use it, and never above the fold on mobile.
  preload: false,
})

export const fonts = [inter, interExt, bricolage, bricolageExt, nastaliq, nastaliqSubset]
  .map((font) => font.variable)
  .join(' ')
