/**
 * Search results, e.g. /compare?from=uk&to=bank&amount=500.
 *
 * The page reads its query string and ranks the quotes in the browser
 * (components/compare-results-page.tsx). Indexed as /compare: the canonical
 * drops the query string, so every combination folds into this one page.
 *
 * The built HTML is what a crawler reads first, so it carries the page's H1
 * (in the skeleton, until the results replace it) and a short static guide
 * below the results that links to every corridor and way to receive.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { CompareResultsPage } from '@/components/compare-results-page'
import { ResultsPageSkeleton } from '@/components/compare-skeletons'
import { DEFAULT_LOCALE } from '@/i18n/routing'
import { refreshCadence } from '@/lib/cadence'
import { METHOD_CONTENT } from '@/lib/content/methods'
import { CORRIDORS, defaultAmountFor } from '@/lib/corridors'
import { corridorPath, methodPath, staticPath } from '@/lib/routes'
import { publicPageMetadata } from '@/lib/seo'

const TITLE = 'Compare money transfers to Pakistan'

export const metadata: Metadata = {
  ...publicPageMetadata({
    title: `${TITLE} | PakRemits`,
    description:
      'Every major service sending to Pakistan, ranked by the exact rupees that land in the account.',
    path: '/compare',
  }),
}

export default async function ComparePage() {
  const locale = DEFAULT_LOCALE
  setRequestLocale(locale)
  const tn = await getTranslations({ locale, namespace: 'nav' })

  const corridorOptions = CORRIDORS.map((c) => ({
    slug: c.slug,
    countryCode: c.fromCountry,
    countryName: c.fromCountryName,
    currency: c.fromCurrency,
    defaultAmount: defaultAmountFor(c.fromCurrency),
  }))

  return (
    <>
      {/* The query string exists only in the browser: the built page is this
          skeleton, with the page's heading, until the results render. */}
      <Suspense fallback={<ResultsPageSkeleton title={TITLE} />}>
        <CompareResultsPage corridors={corridorOptions} howWeRankLabel={tn('howWeRank')} />
      </Suspense>

      <section className="mx-auto mt-20 max-w-[1120px] px-6" aria-labelledby="compare-guide">
        <h2 id="compare-guide" className="text-[22px] font-bold">
          How this comparison works
        </h2>
        <div className="mt-4 max-w-[70ch] space-y-3 text-[15.5px] leading-relaxed text-muted">
          <p>
            Choose where you are sending from, how the money should arrive and how much you are sending.
            Every service is ranked by the exact amount in Pakistani rupees that reaches the recipient,
            after its fee and its exchange rate, not by the headline rate or the fee alone.
          </p>
          <p>
            Quotes are collected directly from each provider {refreshCadence(locale)}, and each one
            shows when it was captured. Some providers pay us a commission when you sign up through our
            links; that never changes the order.{' '}
            <Link href={staticPath('how-we-rank', locale)} className="font-medium text-ink underline underline-offset-4">
              {tn('howWeRank')}
            </Link>
          </p>
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <h3 className="text-[16px] font-semibold">Compare by country</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-[15px] min-[420px]:grid-cols-2">
              {CORRIDORS.map((corridor) => (
                <li key={corridor.slug}>
                  <Link href={corridorPath(corridor.slug, locale)} className="text-ink underline underline-offset-4">
                    {corridor.fromCountryName} to Pakistan
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[16px] font-semibold">Compare by way to receive</h3>
            <ul className="mt-3 space-y-2 text-[15px]">
              {METHOD_CONTENT.map((method) => (
                <li key={method.slug}>
                  <Link href={methodPath(method.slug, locale)} className="text-ink underline underline-offset-4">
                    {method.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
