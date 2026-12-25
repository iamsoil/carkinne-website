-- Post #2: "On-Road Price Calculator Nepal" (Tier 1 keyword, our differentiator)
-- Idempotent: run in Supabase SQL editor. Safe to re-run.
-- Publishes immediately (site fetches client-side); rebuild+commit dist afterwards to prerender.

INSERT INTO blog_posts (title, slug, content, excerpt, category, cover_image, author, is_published, published_at, seo_title, seo_description)
SELECT
  'On-Road Price in Nepal 2026: What You Actually Pay at the Counter',
  'on-road-price-calculator-nepal',
  '<p>The sticker number is never the real number. Every "car price in Nepal" list you will find online, including ours, quotes the ex-showroom price. What you pay at the dealership counter is higher, sometimes by a wide margin, and most first-time buyers in Nepal find this out a week after they have already shortlisted a car.</p>

<p>Here is what actually sits between the ex-showroom price and the on-road price in Nepal, with real numbers from cars on sale right now.</p>

<h2>The four costs on top of ex-showroom</h2>

<p>When you buy a new car in Nepal, the final invoice usually includes these on top of the ex-showroom price:</p>

<ul>
<li><strong>Registration and excise duties.</strong> A large chunk of what makes cars expensive in Nepal. Import duties and excise are mostly baked into the ex-showroom price for CBU and CKD units, but the Department of Transport Management registration charge and the associated processing fees are not.</li>
<li><strong>Road tax.</strong> Levied at registration, and it scales with the value of the vehicle, not a flat rate. On a Rs 35 lakh car it is a meaningful line item.</li>
<li><strong>Insurance, first year.</strong> Comprehensive cover for the first year is usually bundled into the on-road quote. If a dealer quotes you "on-road" without insurance, ask which year of cover they mean.</li>
<li><strong>Handling, number plate and misc fees.</strong> Small individually, but together they are real money. Dealers rarely itemise these unless you ask.</li>
</ul>

<p>There is no single national formula. The mix varies by province, engine displacement, fuel type and whether the car is electric. EVs get preferential excise treatment in Nepal, which is why electric models are priced far closer to their petrol rivals here than in India. The exact percentage, though, is exactly what a price tracker should be honest about: our per-car on-road figures are estimates, built from the standard stack of registration, road tax and first-year insurance, and we mark them as estimates on every car page.</p>

<h2>Worked examples from real 2026 prices</h2>

<p>Skip the theory. Here is what the gap between ex-showroom and estimated on-road looks like on three cars currently listed on CarKinne, using our current estimates:</p>

<table>
<thead><tr><th>Car</th><th>Ex-showroom</th><th>Est. on-road</th><th>Gap</th></tr></thead>
<tbody>
<tr><td><a href="/cars/byd-dolphin-premium">BYD Dolphin Premium</a></td><td>Rs 34,99,000</td><td>~Rs 38,00,000</td><td>~8.6%</td></tr>
<tr><td><a href="/cars/tata-nexon-xza-plus">Tata Nexon XZA Plus</a></td><td>Rs 31,50,000</td><td>~Rs 35,00,000</td><td>~11%</td></tr>
<tr><td><a href="/cars/toyota-corolla-cross-hybrid">Toyota Corolla Cross Hybrid</a></td><td>Rs 68,00,000</td><td>~Rs 73,00,000</td><td>~7.4%</td></tr>
</tbody>
</table>

<p>Notice the gap is not a flat percentage. The cheaper the car, the larger the fixed portions of registration and processing feel against the price. On the cars we track, the on-road premium lands roughly between 7% and 12% of ex-showroom, with EVs sitting at the lower end thanks to their tax treatment.</p>

<p>Every car page on CarKinne shows both numbers side by side, so you never have to do this arithmetic at the showroom with a salesperson watching you.</p>

<h2>What the on-road number does to your EMI</h2>

<p>Here is the part people miss. Banks in Nepal generally finance against the on-road price, not the ex-showroom price, but they also usually finance a percentage rather than the full amount. Say you put 10% down on a Nexon XZA Plus and borrow the rest at around 10.5% over five years. The monthly instalment works out to roughly Rs 60,000. Stretch the tenure to seven years and it drops, but you hand the bank a lot more interest over the life of the loan.</p>

<p>We built a calculator that lets you drag the down payment, tenure and interest rate instead of trusting a single quote. It sits on the <a href="/emi-calculator">EMI calculator page</a>, and every car page has its own inline version pre-filled with that car''s price, so the number you see is for the car you are actually looking at.</p>

<h2>How to use on-road prices when you shortlist</h2>

<p>Two habits will save you from the usual budget surprises:</p>

<p>First, compare on-road figures, not ex-showroom figures, when you are deciding between cars. A Rs 30 lakh petrol SUV and a Rs 33 lakh EV can end up closer than they look once tax treatment is applied. Our <a href="/cars">full Nepal price list</a> shows both columns for all 200+ cars we track.</p>

<p>Second, when you visit a showroom, ask for the on-road price in writing, with each component itemised: registration, road tax, insurance year one, and handling. Dealers who itemise without being pushed twice are also, in our experience, the ones who quote the number they actually charge. If a quote arrives with a single lump sum and no breakdown, that lump is doing some work for someone.</p>

<p>Shortlisting by budget? The <a href="/budget/30-50-lakh">Rs 30 to 50 lakh collection</a> is where most of Nepal''s mid-size SUV action is right now, every car with its estimated on-road price on the card.</p>

<h2>The honest caveat</h2>

<p>On-road prices move. Registration fee slabs, insurance rates and dealer handling charges shift through the year, and distributor price revisions land without much warning. Our estimates are reviewed whenever a distributor publishes a new price list, and every car page shows the month of the last price update next to the price. Before you sign anything, confirm the on-road figure with the authorised dealer, since the final number depends on your province and your insurance choice.</p>

<p>That is the whole point of tracking on-road prices at all: it is the only number that tells you whether the car you want fits the money you actually have.</p>',
  'Ex-showroom is not what you pay. How registration, road tax and insurance stack onto a new car in Nepal, with worked examples from real 2026 prices and the tools to check any car.',
  'Buying Guide',
  NULL,
  'CarKinne Team',
  true,
  now(),
  'On-Road Price Calculator Nepal 2026 — Registration, Tax & Insurance Explained | CarKinne',
  'Ex-showroom is not what you pay. How registration, road tax and insurance stack onto a new car in Nepal 2026, with worked examples, real prices and a per-car on-road estimate.'
WHERE NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug = 'on-road-price-calculator-nepal');