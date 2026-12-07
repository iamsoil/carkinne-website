import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import SEO from '@/components/SEO';
import CarCard, { type CarCardProps } from '@/components/CarCard';
import AdSlot from '@/components/AdSlot';

type Mode = 'brand' | 'budget' | 'body' | 'fuel';

const BUDGET_BANDS: Record<string, { label: string; min: number; max: number }> = {
  'under-20-lakh': { label: 'Under Rs 20 Lakh', min: 0, max: 2000000 },
  '20-30-lakh': { label: 'Rs 20–30 Lakh', min: 2000000, max: 3000000 },
  '30-50-lakh': { label: 'Rs 30–50 Lakh', min: 3000000, max: 5000000 },
  '50-75-lakh': { label: 'Rs 50–75 Lakh', min: 5000000, max: 7500000 },
  '75-lakh-1-crore': { label: 'Rs 75 Lakh – 1 Crore', min: 7500000, max: 10000000 },
  'above-1-crore': { label: 'Above Rs 1 Crore', min: 10000000, max: Infinity },
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const titleize = (s: string) =>
  s.replace(/(^|-)([a-z])/g, (_m, _d, c) => ' ' + c.toUpperCase()).trim();

interface Car {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category?: string;
  fuel_type: string;
  ex_showroom_price: number;
  on_road_price: number;
  [k: string]: unknown;
}

const Collection = ({ mode }: { mode: Mode }) => {
  const { param } = useParams<{ param: string }>();
  const [cars, setCars] = useState<Car[]>([]);
  const [allBrands, setAllBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('cars')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        const rows: Car[] = (data || []) as Car[];
        setCars(rows);
        setAllBrands(Array.from(new Set(rows.map((c) => c.brand).filter(Boolean))).sort());
      } catch (err) {
        console.error('Error fetching cars:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (!param) return null;

  let heading = '';
  let description = '';
  let canonicalPath = '';
  let filtered: Car[] = [];

  if (mode === 'brand') {
    const brandRaw = param.replace(/-/g, ' ').toLowerCase();
    filtered = cars.filter((c) => c.brand && c.brand.toLowerCase() === brandRaw);
    heading = `${titleize(param)} Car Prices in Nepal (2026)`;
    description = `All ${titleize(param)} car prices in Nepal for 2026 — ex-showroom and on-road prices, EMI estimates, specs and showrooms selling ${titleize(param)} vehicles. Updated monthly.`;
    canonicalPath = `/brand/${param}`;
  } else if (mode === 'budget') {
    const band = BUDGET_BANDS[param];
    if (band) {
      filtered = cars.filter((c) => c.ex_showroom_price >= band.min && c.ex_showroom_price < band.max);
      heading = `Cars ${band.label} in Nepal (2026)`;
      description = `Every new car priced ${band.label.toLowerCase()} in Nepal for 2026, with on-road prices and monthly EMI estimates. Sorted and verified against distributor price lists.`;
      canonicalPath = `/budget/${param}`;
    }
  } else if (mode === 'body') {
    const bodyRaw = param.replace(/-/g, ' ').toLowerCase();
    filtered = cars.filter(
      (c) => (c.category || 'SUV').toLowerCase() === bodyRaw
    );
    heading = `Best ${titleize(param)}s in Nepal (2026) — Prices & Specs`;
    description = `All ${titleize(param)} cars in Nepal for 2026 with ex-showroom and on-road prices, EMI estimates and specs — compare every ${titleize(param)} on sale from Nepali distributors.`;
    canonicalPath = `/body/${param}`;
  } else {
    const fuelRaw = param.replace(/-/g, ' ').toLowerCase();
    filtered = cars.filter((c) => c.fuel_type && c.fuel_type.toLowerCase() === fuelRaw);
    heading = `${titleize(param)} Cars in Nepal (2026)`;
    description = `Every ${titleize(param)} car available in Nepal for 2026 — prices, on-road costs, range/mileage and EMI estimates, all in one place.`;
    canonicalPath = `/fuel/${param}`;
  }

  const faq = [
    {
      q: mode === 'brand'
        ? `How much does a ${titleize(param)} car cost in Nepal?`
        : mode === 'budget' && BUDGET_BANDS[param]
          ? `Which new cars in Nepal are priced ${BUDGET_BANDS[param].label.toLowerCase()}?`
          : mode === 'body'
            ? `How much does a ${titleize(param)} car cost in Nepal?`
            : `How much do ${titleize(param)} cars cost in Nepal?`,
      a: filtered.length
        ? `Prices currently range from Rs ${Math.min(...filtered.map((c) => c.ex_showroom_price)).toLocaleString('en-IN')} to Rs ${Math.max(...filtered.map((c) => c.ex_showroom_price)).toLocaleString('en-IN')} ex-showroom. On-road prices (with road tax and insurance) are shown on each car page.`
        : 'Prices are listed on each car page and updated monthly against official distributor price lists.',
    },
    {
      q: 'What is the difference between ex-showroom and on-road price in Nepal?',
      a: 'Ex-showroom is the distributor\'s base price. On-road price adds the first year\'s provincial road tax and compulsory third-party insurance — it is what you actually pay to register and drive the car. CarKinne shows both.',
    },
    {
      q: 'How accurate are these prices?',
      a: 'Prices are compiled from official distributor price lists and updated monthly. Always confirm the final price with your dealer, as offers and taxes can change.',
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.carkinne.com/' },
      { '@type': 'ListItem', position: 2, name: 'Cars', item: 'https://www.carkinne.com/cars' },
      { '@type': 'ListItem', position: 3, name: heading },
    ],
  };

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa' }}>
      <SEO title={heading} description={description} canonicalPath={canonicalPath} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbs)}</script>
      </Helmet>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 20px' }}>
        <nav style={{ fontSize: '14px', color: '#888', marginBottom: '12px' }}>
          <Link to="/" style={{ color: '#e8531a' }}>Home</Link> /{' '}
          <Link to="/cars" style={{ color: '#e8531a' }}>Cars</Link> /{' '}
          <span>{heading}</span>
        </nav>

        <h1 style={{ fontSize: '34px', fontWeight: 800, margin: '0 0 8px' }}>{heading}</h1>
        <p style={{ color: '#555', fontSize: '16px', lineHeight: 1.6, margin: '0 0 32px' }}>
          {description} On-road price is our specialty — no one else in Nepal shows both.
        </p>

        {loading ? (
          <p style={{ padding: '40px 0', color: '#888' }}>Loading…</p>
        ) : filtered.length === 0 ? (
          <div style={{ background: 'white', border: '1px solid #e5e5e5', borderRadius: '16px', padding: '40px', textAlign: 'center' }}>
            <p style={{ color: '#555' }}>No cars found for this collection yet.</p>
            <Link to="/cars" style={{ color: '#e8531a', fontWeight: 600 }}>Browse all cars →</Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {[...filtered]
              .sort((a, b) => a.ex_showroom_price - b.ex_showroom_price)
              .map((car: Car, i: number) => (
                <div key={car.id} style={{ display: 'contents' }}>
                  <CarCard {...(car as unknown as CarCardProps)} />
                  {(i + 1) % 12 === 0 && <AdSlot placement={`collection-${mode}-${param}`} size="leaderboard" />}
                </div>
              ))}
          </div>
        )}

        <section style={{ marginTop: '56px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '16px' }}>
            Frequently asked questions
          </h2>
          {faq.map((f) => (
            <details
              key={f.q}
              style={{
                background: 'white',
                border: '1px solid #e5e5e5',
                borderRadius: '12px',
                padding: '16px 20px',
                marginBottom: '10px',
              }}
            >
              <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{f.q}</summary>
              <p style={{ color: '#555', lineHeight: 1.6, marginTop: '10px' }}>{f.a}</p>
            </details>
          ))}
        </section>

        <section style={{ marginTop: '48px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>Browse other collections</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {allBrands.slice(0, 30).map((b) => (
              <Link
                key={b}
                to={`/brand/${slugify(b)}`}
                style={{
                  padding: '6px 14px',
                  background: 'white',
                  border: '1px solid #e5e5e5',
                  borderRadius: '999px',
                  fontSize: '13px',
                  color: '#333',
                }}
              >
                {b}
              </Link>
            ))}
            {Object.entries(BUDGET_BANDS).map(([slug, b]) => (
              <Link
                key={slug}
                to={`/budget/${slug}`}
                style={{
                  padding: '6px 14px',
                  background: 'white',
                  border: '1px solid #e5e5e5',
                  borderRadius: '999px',
                  fontSize: '13px',
                  color: '#333',
                }}
              >
                {b.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Collection;