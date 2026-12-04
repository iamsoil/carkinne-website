import { useState, useEffect } from 'react'
import SEO from '@/components/SEO'

const EditorialPolicy = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const sections = [
    {
      title: 'What we publish',
      body: 'CarKinne.com publishes new car prices, specifications, EMI estimates, showroom directory information, EV charging station data, and buying guides for cars available in Nepal through official distributors.',
    },
    {
      title: 'Where our prices come from',
      body: 'Ex-showroom prices are compiled from official distributor announcements, authorised dealer price lists, and published Nepali automotive sources. On-road prices additionally include estimated first-year provincial road tax and compulsory third-party insurance. We do not republish unverified prices from classifieds or individual sellers.',
    },
    {
      title: 'How often we update',
      body: 'Prices are reviewed and updated monthly, and whenever a distributor announces a price change, budget revision, or new model launch. Each car page displays its last-updated date so you always know how fresh the figure is.',
    },
    {
      title: 'How we verify',
      body: 'Prices are cross-checked against at least one published source — distributor announcements, dealer price lists, or established Nepali automotive publications — before publication. Where sources conflict, we note the discrepancy rather than guess. Images and specifications are matched to the variant actually sold in Nepal, not international variants.',
    },
    {
      title: 'EMI estimates',
      body: 'EMI figures are estimates calculated from current Nepal Rastra Bank-linked lending rates and standard bank terms. They are indicative only — your bank or finance company will apply its own rate, margin, and down-payment requirements. Always confirm final terms with your lender.',
    },
    {
      title: 'Independence and advertising',
      body: 'CarKinne accepts banner advertising, featured listings, and showroom sponsorships. Paid placement never changes the prices, rankings, or editorial content we publish — a paying showroom gets visibility, not favourable pricing data. Cars are listed at their real prices whether or not the selling showroom advertises with us. Sponsored content, if ever published, will be clearly labelled.',
    },
    {
      title: 'Corrections',
      body: 'If you spot an incorrect price, specification, or showroom detail, contact us via the Advertise page and we will verify and correct it, usually within 48 hours.',
    },
    {
      title: 'Why we do this',
      body: 'Nepali car buyers deserve accurate, transparent, on-road pricing without visiting five showrooms to compare. Every figure on CarKinne exists to make that decision easier.',
    },
  ]

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif',
      background: 'white', minHeight: '100vh',
    }}>
      <SEO
        title="Editorial Policy — How We Verify Car Prices in Nepal"
        description="CarKinne's editorial policy: where our Nepal car prices come from, how we verify them against distributor price lists, how often we update, and how advertising never affects our data."
        canonicalPath="/editorial-policy"
      />

      <div style={{
        maxWidth: '800px', margin: '0 auto', padding: isMobile ? '60px 20px' : '80px 32px',
      }}>
        <nav style={{ fontSize: '14px', color: '#888', marginBottom: '12px' }}>
          <a href="/" style={{ color: '#e8531a', textDecoration: 'none' }}>Home</a> /{' '}
          <span style={{ color: '#555' }}>Editorial Policy</span>
        </nav>

        <h1 style={{
          fontSize: isMobile ? '28px' : '36px', fontWeight: 800,
          margin: '0 0 12px', letterSpacing: '-0.02em',
        }}>
          Editorial Policy
        </h1>
        <p style={{ color: '#6e6e73', fontSize: '15px', lineHeight: 1.6, margin: '0 0 40px' }}>
          How CarKinne sources, verifies, and maintains car prices in Nepal.
          Last reviewed: December 2026.
        </p>

        {sections.map((s, i) => (
          <div key={i} style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: isMobile ? '18px' : '20px', fontWeight: 700,
              margin: '0 0 10px', letterSpacing: '-0.01em',
            }}>
              {s.title}
            </h2>
            <p style={{ color: '#424245', fontSize: '15px', lineHeight: 1.65, margin: 0 }}>
              {s.body}
            </p>
          </div>
        ))}

        <div style={{
          background: '#f5f5f7', borderRadius: '14px',
          padding: '20px 24px', marginTop: '16px',
        }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#424245', lineHeight: 1.6 }}>
            <strong>Trust principle:</strong> we would rather publish no price than an
            unverified one. If a figure can't be traced to an official Nepali source, it
            doesn't go on CarKinne.
          </p>
        </div>
      </div>
    </div>
  )
}

export default EditorialPolicy