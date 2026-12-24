# SEO Roast Roadmap: carkinne.com (24 Dec 2026)

**Verdict: Google can see you, but every page is a price card with invented specs and no words — competitors publish honest, dated prose and are buying the ads you're not.**

## Where the "sponsored banners" come from

The banners competitors (nepalautomart, carkathmandu, gadidokan, etc.) show are **Google Ads (Search & Display), bought with a card in ~30 minutes** — not a rank signal and not earned. They can be bought at any budget (Nepal car keywords are cheap in USD). Nothing about our site prevents us from buying them too; that's a separate spend decision, not an SEO deficiency. Separately, some competitors sell banner slots on their own sites to dealers — we already have the AdSlot house-ad infrastructure + /advertise for that; what we lack is traffic to sell.

## Why we don't rank (checked against the live SERP, 24 Dec 2026)

CarKinne appears in **zero of the top-10 results** for all 5 money queries: "car price in nepal 2026", "best suv in nepal under 50 lakh", "on road price calculator nepal", "electric car price in nepal", "new car price nepal". Newer rivals (carkathmandu, gadibike) already rank. Findings, fatal-first:

| # | Tier | Issue | Revenue impact | Fix | Status |
|---|------|-------|----------------|-----|--------|
| 1 | FATAL | **Fabricated specs on all 201 car pages**: identical fake "Turbocharged / 150 bhp / 250 Nm / 4795 mm / 80 L tank" shown for every car — including EVs (a Dolphin rendered as a turbo petrol). EVs showed "0 cc Engine". Google's helpful content systems treat this as unreliable doorways; users see lies. | Destroys trust + any chance of ranking model-level queries; blocks dealer deals on first meeting | Replaced with real-DB spec table, EV-aware engine/range card, features/colors from DB (tab hidden when empty) | **fixed in this PR** |
| 2 | FATAL | **No description text on car pages** — pages were ~2.5K chars of labels; DB has no `description` column at all. Competitors have multi-paragraph honest prose per model. | Car pages can't rank for "[model] price in nepal" — no content to rank | Added Overview section (2 data-grounded paragraphs, real price/on-road/EMI/powertrain + internal links to brand/body collections) + 4-question FAQ with FAQPage + Car JSON-LD (Offer, NPR price) | **fixed in this PR** |
| 3 | FATAL | **Fake variant price table** — hardcoded Base/Mid/Top prices (Rs 45/48.5/55 lakh) on every car page. | Publishes wrong prices on a price site | Replaced with "More from {brand}" — real rows from DB with real prices, links to slugs | **fixed in this PR** |
| 4 | REVENUE | Indexing is young (GSC added ~Dec 8, sitemap submitted). Rivals have months/years of crawl history. | Zero impressions → zero clicks → no monetisation | GSC: URL-Inspect + Request Indexing on homepage, /cars, top brand pages, and the best-SUV post. Do 10/day. | user action |
| 5 | REVENUE | Brand pages: `/brand/:param` exists but car pages link via `?brand=` query, not the collection URL. | Splits link equity, wastes crawlable collection pages | Car pages now link `/brand/{slug}` + `/body/{category}` | **fixed in this PR** |
| 6 | REVENUE | Content freshness flywheel not running: rivals (gaadinepal, wheelsofnepal, meroauto) ship weekly buying guides; we have 1 blog post. | Money queries are all content queries now | Weekly post cadence per the blog & keyword plan (Tier 1 queries first); each post links 3–5 collection/car pages | next |
| 7 | REVENUE | Competitors publish in **Nepali** (meroauto, gadibike); no English site covers both. | Misses the majority-language searchers | 2–4 Nepali posts/mo cross-linking English collections | next |
| 8 | COMPOUNDING | ~0 backlinks vs rivals with news-site editorial links. | Domain authority gap keeps us off page 1 even with good pages | Distributor press mentions, EV-news comments, Nepali auto forums; "price updated" badge as citation magnet | next |
| 9 | COMPOUNDING | 27 cars still show placehold.co placeholders. | "AI slop" tell; lower CTR in SERP cards | Manufacturer press-kit photos → WebP pipeline (already built) | backlog |
| 10 | REVENUE | /advertise claims "50K+ monthly visitors" — untrue at current traffic. | Burns dealer trust in first meeting | Fix the number before pitching | backlog |

## UI vs SEO — the answer

It's **~80% content/SEO, 20% UI**, and the UI penalty was mostly *truthfulness*, not aesthetics: fabricated specs/prices and placeholder images (now partly fixed). The visual design itself is competitive; nobody ranks because of a prettier card grid. The ranking gap is: (a) pages had almost no crawlable text, (b) fake data, (c) no freshness, (d) no links, (e) young index. (a)–(c) are addressed or queued above.

## Fluff (ignore until rows above ship)
- Minor meta-description length tweaks on collection pages.
- Heading-order warnings on /offers.
