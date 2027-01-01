# VYLORA PHARMA — build brief for Antigravity

You are building the production website for **VYLORA PHARMA**, an Egyptian pharmaceutical company. Work through this document top to bottom. Where a value, a colour, a string or a field is given here, use it exactly. Where something is marked **[CLIENT INPUT]**, put a visible placeholder and move on.

The attached design boards are the visual source of truth:

- `VYLORA-website-board-desktop.jpg` — home page, every section, labelled
- `VYLORA-website-board-mobile.jpg` — the same page at 390 px
- `VYLORA-screens-board.jpg` — product page, prescription reference page, checkout, admin products, admin orders

Build the site so it matches those boards. When this document and a board disagree about wording, the board wins. When they disagree about behaviour, this document wins.

If the board images are not in your context, build from this document alone: every section, its order, its copy and its proportions are described here, so nothing is blocked by a missing image.

---

## 1. What this site is, and the one rule that shapes everything

VYLORA sells three things, and they are not sold the same way:

| Category | How it is sold | Why |
|---|---|---|
| Cosmetics | Direct, cash on delivery | Cosmetics may be traded freely once each product is notified in the EDA database before trading. Cosmetic advertising is the one category exempt from prior approval, notification only. |
| Food supplements registered with NFSA | Direct, cash on delivery | Tradeable as food supplements. |
| Complementary medical products registered with EDA | Pharmacy only: no price, no cart, "available at pharmacies" | These may only be traded inside pharmacy establishments. |
| Prescription medicines | Reference catalogue only. No price, no cart, no public promotion, behind a healthcare professional gate | Egyptian Pharmacy Law 127/1955 bars selling medicine to the public, the EDA chairman has stated online medicine sales are not allowed, and the authority closed around 180 violating pages in 2026. EVA Pharma's own app selling its supplements was shut within about 48 hours after a Syndicate complaint. |

**The rule:** a prescription medicine can never reach a cart, and this must be enforced in the API, not only in the UI. Any cart or order endpoint must reject a line item whose product `sale_mode` is not `buy`. If a future change makes a medicine buyable in code, the server must still refuse.

The site therefore has four **sale modes** on a product, and a category-level default that products inherit:

```
sale_mode = 'buy'            → price, stock, add to cart, COD checkout
sale_mode = 'pharmacy_only'  → no price, no cart, "متاح في الصيدليات" + pharmacy locator
sale_mode = 'reference'      → prescription medicine, HCP gate only, no promotion
sale_mode = 'hidden'         → not listed
```

The admin can flip a category's default mode and every product in it follows unless the product overrides. This switch exists because the two supplement regulators behave differently and rules can change per product: NFSA food supplements can be sold online, EDA complementary medical products cannot be sold outside a pharmacy. When the client's regulatory position changes, the storefront must change with one toggle, not a rebuild.

---

## 2. Stack and constraints

- **Next.js 15**, App Router, TypeScript strict, React Server Components by default.
- **Tailwind CSS 4** with the tokens in section 3 wired into `@theme`.
- **Drizzle ORM** + **libSQL/Turso**. Schema in `src/db/schema.ts`, migrations via `drizzle-kit`, seed via `npm run db:seed`.
- **No paid services.** No payment gateway, no hosted CMS, no object storage, no paid auth. Images are stored in the database, resized server-side with `sharp` to WebP, max 1600 px on the long edge, max 250 KB each, max 8 images per product.
- **Auth** for the admin: credentials (email + Argon2id password hash) in the `admins` table, signed httpOnly session cookie via `iron-session`. Two roles: `owner`, `editor`.
- **Validation** with `zod` on every form and every route handler.
- **Tests**: `vitest` for units and the sale-mode guards, `playwright` for the checkout and admin smoke paths. `npm run test:all` runs both.
- Language: Arabic is the default locale and the legal language. English is a full mirror at `/en`.
- Deploy: see section 15. Nothing in the code may assume a paid host.

---

## 3. Design tokens (exact)

```css
/* colour */
--cream:      #F6EBD8;  /* page background */
--cream-2:    #FBF4E7;  /* raised surfaces, cards */
--cream-3:    #F1E2C9;  /* banded sections */
--sand:       #E8D3B2;  /* frames, empty image beds */
--gold:       #A97F32;  /* primary accent, rules, small caps */
--gold-2:     #C9A24B;  /* the logo gold */
--gold-3:     #E7CC92;  /* light gold on dark */
--gold-4:     #F4E4BE;  /* faintest gold wash */
--ink:        #1C1B18;  /* text, dark sections, buttons */
--ink-2:      #332F28;  /* secondary text on cream */
--muted:      #7B6E5B;  /* body copy, captions */
--green:      #22352A;  /* botanical accent, prescription section, badges */
--line:       rgba(28,27,24,.13);
--goldline:   rgba(169,127,50,.34);

/* gold gradient, used on primary buttons and the brand line */
--gold-grad: linear-gradient(120deg, #8E6A26 0%, #C9A24B 42%, #E7CC92 62%, #A97F32 100%);
/* gold text gradient */
--gold-text: linear-gradient(100deg, #8E6A26 0%, #C9A24B 30%, #F2DFAC 52%, #B98F3C 74%, #8E6A26 100%);

/* shape */
--r-sm: 2px;  --r-md: 4px;  --r-lg: 8px;
/* luxury surfaces stay nearly square. Only pills and the round icon buttons are round. */

/* elevation, warm, never grey */
--shadow-1: 0 10px 24px -16px rgba(80,56,16,.35);
--shadow-2: 0 24px 60px -28px rgba(80,56,16,.45);

/* motion */
--ease: cubic-bezier(.2,.7,.2,1);
--dur: 240ms;   /* hover, focus, small state */
--dur-lg: 520ms; /* section reveal */
```

Rules: no pure black, no pure white, no blue anywhere. Gold is used as a line, a gradient or small caps, never as a large flat fill except the primary button. Dark sections use `--green`, not `--ink`, except the footer which uses `--ink`.

---

## 4. Typography

Self-host with `next/font/local` so there is no layout shift and no third-party request.

| Role | Arabic | English |
|---|---|---|
| Display | **Almarai** 800 | **Marcellus** 400 |
| Heading | Almarai 700 | Marcellus 400 |
| Body | **IBM Plex Sans Arabic** 400 | **Jost** 300/400 |
| Small caps / labels | Jost 500 | Jost 500 |

Type scale (desktop, fluid down with `clamp()`):

| Token | AR | EN | line-height AR / EN |
|---|---|---|---|
| h1 hero | 62 px | 58 px | 1.32 / 1.12 |
| h2 section | 42 px | 40 px | 1.35 / 1.2 |
| h3 tile / card title | 25 px | 24 px | 1.45 / 1.3 |
| h4 product card | 17 px | 17 px | 1.5 / 1.4 |
| body | 17 px | 16 px | 1.95 / 1.7 |
| small | 13 px | 13 px | 1.8 / 1.6 |
| eyebrow | 11 px, letter-spacing .32em, uppercase | same | 1 |

Arabic never gets a letter-spacing other than 0 (it breaks the joins). English eyebrows get `.32em`. Numerals: use `Intl.NumberFormat('ar-EG')` in Arabic (Arabic-Indic digits) and `Intl.NumberFormat('en-EG')` in English, and always render the currency as `ج.م` after the amount in Arabic and `EGP` before it in English. Wrap any Latin string that sits inside Arabic text (registration numbers, brand names, "GMP") in `<span dir="ltr">` so the bidi algorithm does not reorder it.

---

## 5. Layout, grid, RTL

- Container 1240 px, gutter 40 px desktop, 18 px mobile. 12 column grid, 20 px gap.
- Section rhythm: 96 px top/bottom desktop, 46 px mobile. Alternate `--cream` and `--cream-3` bands, with 1 px `--goldline` rules between them.
- `dir="rtl"` on `<html>` for Arabic, `dir="ltr"` for English. Use CSS logical properties only (`margin-inline-start`, `padding-inline-end`, `inset-inline`). No `left`/`right` in component CSS. Icons that imply direction (arrows, chevrons) flip with `[dir="rtl"] .icon-arrow { transform: scaleX(-1) }`. The logo, checkmarks and the leaf do not flip.
- Breakpoints: 390 (mobile base), 768, 1024, 1280, 1440. The site is designed at 1440 and must not break at 1280, which is the lab and office monitor size the client uses.
- Mobile has a fixed bottom bar: home, search, offers, cart, account, 56 px tall, cream with a gold hairline, safe-area padding.

**Localisation mechanics.** Two JSON dictionaries, `src/i18n/ar.json` and `src/i18n/en.json`, loaded server-side by `getDictionary(locale)`; no runtime translation service, no `next-intl` unless you need its routing helpers. UI chrome (buttons, labels, validation messages) comes from the dictionary. Marketing and policy copy comes from `content_blocks` in the database, because the client edits it. If a block has no English value, fall back to Arabic rather than rendering an empty string, and flag the gap in the admin list.

**SEO.** `hreflang` pairs for ar and en on every page, canonical per locale, `sitemap.xml` generated from published `buy` and `pharmacy_only` products and published posts, `robots.txt` allowing everything except `/admin`, `/cart`, `/checkout` and `/medicines/*`. Product structured data (`Product` + `Offer`) only for `buy` products. No structured data, no Open Graph price, and no meta description that promotes anything on `reference` products: those pages are `noindex`.

---

## 6. Components to build first

Build these as reusable components before any page. Every one must work in both directions and both locales.

1. `Button` — variants `gold` (gradient fill), `ghost` (1 px goldline, ink text), `dark` (ink fill, cream text), `quiet` (text + rule). Sizes sm/md/lg. 44 px minimum touch height.
2. `Eyebrow` — small caps label with a 34 px gold rule before it (rule on the start side).
3. `SectionHead` — eyebrow, h2, optional lead, optional end link.
4. `ProductCard` — image bed, optional corner flag, kicker, title, meta line, price block **or** availability block, one action. Must render all three sale modes from the same component.
5. `SaleModeBadge` — "قابل للبيع" gold, "صيدليات فقط" gold outline, "للمتخصصين فقط" green.
6. `Field`, `Select`, `Textarea`, `Checkbox` — label above, 44 px control, error text below, gold focus ring 2 px offset 2 px.
7. `Drawer` — side sheet, used for cart and for the admin product editor. Slides from the inline-start side.
8. `Toast` — bottom-center on mobile, bottom-inline-start on desktop.
9. `Accordion` — used on product pages and FAQ.
10. `Table` — admin only, 11.5 px, uppercase gold column labels, hairline rows.
11. `EmptyState` — illustration slot (leaf line art), one sentence, one action.
12. `ApprovalBlock` — approval number, valid-until date, QR code image. Section 11 explains when it must appear.
13. `LanguageSwitch` — AR | EN, the active one filled gold. Switching preserves the current path.

---

## 7. Home page, section by section

Copy is given in Arabic first (what ships) with the English mirror under it. Placeholder values are in `[brackets]` and must come from the database, not from code.

### 7.1 Announcement bar
Dark ink bar, 11 px, gold accents.
AR: `الدفع عند الاستلام في كل محافظات مصر` · `شحن مجاني فوق ٧٥٠ ج.م` · `إرجاع خلال ١٤ يومًا`
Right side: currency `EGP` and the language switch.
All three strings are settings keys, editable in admin.

### 7.2 Header
Centered wordmark `VYLORA` in Marcellus with a gold `Y`, `PHARMA` under it at 8.5 px with `.44em` tracking between two 16 px gold rules. Nav: `الرئيسية · المنتجات · من نحن · العلم والجودة · الفريق العلمي · تواصل معنا`, then a distinct item `للمتخصصين الصحيين` with a lock icon in gold. Tools: search, account, cart pill with a gold count badge.

Sticky on scroll after 120 px, with a 1 px goldline bottom border and a slight cream blur. Mobile: hamburger, centered wordmark, cart.

### 7.3 Hero
Two columns, 1fr / 600 px. Copy on the reading side.

- Eyebrow: `شركة أدوية مصرية · منذ ٢٠١٩`
- H1, three lines: `علمٌ دقيق.` / `توازنٌ يومي.` / `تحوّلٌ تراه.`
  Second line in Almarai 300 (light) to create the rhythm the board shows.
- Lead: `نصنع مستحضرات تجميل ومكمّلات غذائية بمعايير صيدلانية في مصر، ونعرض الأدوية كمرجع موثّق للمتخصصين الصحيين، بلا أسعار وبلا سلة، لأن الأدوية لا تُباع عبر الإنترنت.`
- Buttons: `تسوّق المنتجات` (gold) and `تعرّف على VYLORA` (ghost).
- Fine print row with ticks: `دفع عند الاستلام فقط` · `فاتورة ضريبية مع كل طلب` · `إرجاع خلال ١٤ يومًا`
- Visual: a 540 px gold ring on a warm radial gradient, a soft elliptical shadow under it, three products standing on that shadow: a cream jar with a dark green label, a tall amber serum with a dark green label, an amber capsule bottle. Two faint leaf line-art strokes at 40 percent opacity. No stock photography in the hero.
- EN: `Science, precisely.` / `Balance, daily.` / `Transformation, visible.` and lead `Pharmaceutical-grade skincare and food supplements made in Egypt. Our medicines are a reference catalogue for healthcare professionals only, no prices and no cart, because medicines are not sold online.`

### 7.4 Proof strip
Four cells with hairline dividers, 38 px numbers, small caps label under each. Values come from settings.
`٢٤ / منتجًا في ٣ فئات` · `٦٨٠ / صيدلية شريكة` · `٢١ / محافظة نصل إليها` · `١٤ / يومًا حق الإرجاع`

### 7.5 Category tiles
Three 430 px tiles, art in the top half, copy at the bottom, a cream veil between them so the copy always reads.

1. `مستحضرات التجميل` / kicker `BEAUTY` / `عناية بالبشرة والشعر، مُخطَرة في قاعدة بيانات هيئة الدواء قبل التداول.` / link `تسوّق الآن` / badge `قابلة للشراء`
2. `المكمّلات الغذائية` / `SUPPLEMENTS` / `منتجات مسجّلة لدى NFSA، وبعض المنتجات متاحة داخل الصيدليات فقط.` / `تسوّق الآن`
3. `الأدوية` / `MEDICINES` / `كتالوج مرجعي للمتخصصين الصحيين. بدون أسعار وبدون بيع إلكتروني.` / `دخول البوابة` / badge `للمتخصصين فقط`. This tile is a dark green card with a serif `Rx` and a lock, not a product bottle.

The badges and the tile art are driven by the category `sale_mode`, not hardcoded per tile.

### 7.6 Selected products
Heading `منتجات مختارة`, eyebrow `الأكثر طلبًا`, end link `كل المنتجات`. Four cards. This row must demonstrate all three modes:

1. `سيروم الترطيب اليومي` · `٣٠ مل · للبشرة العادية والجافة` · `٤٨٠ ج.م` · flag `الأكثر مبيعًا` · add to cart
2. `كريم ليلي مغذٍّ` · `٥٠ مل · زبدة الشيا والجوجوبا` · `٦٥٠ ج.م` · add to cart
3. `فيتامين د٣ ١٠٠٠ وحدة` · `٦٠ كبسولة · مكمّل غذائي مسجّل` · `٢٢٠ ج.م` · add to cart
4. `أوميجا ٣ بلس` · `٩٠ كبسولة · زيت سمك نقي` · **no price** · flag `في الصيدليات` (green) · action `أين أجده؟` with a pin icon · note under it `منتج مسجّل لدى هيئة الدواء، تداوله داخل الصيدليات فقط`

Under the grid: `الأسعار شاملة ضريبة القيمة المضافة. الدفع عند الاستلام فقط في هذه المرحلة.`

### 7.7 Brand line band
A quiet band, 56 px vertical, `--cream-3`, hairlines top and bottom, diamond separators.
`SCIENCE. BALANCE. TRANSFORMATION.` in Marcellus, 32 px, `.34em` tracking, gold text gradient, `dir="ltr"`.
Under it: `ثلاث كلمات تحكم كل قرار: الدقة في التركيب، التوازن في الجرعة، والأثر الذي تراه.`

### 7.8 Prescription policy band
Full-width `--green`, cream text, two columns.

- Eyebrow `سياسة التداول`, gold.
- H2: `الأدوية لا تُباع أونلاين.` / `وهذا مقصود.`
- Body: `قانون الصيدلة ١٢٧ لسنة ١٩٥٥ وقواعد هيئة الدواء المصرية تمنع بيع الدواء للجمهور خارج الصيدلية. لذلك لا نضع سعرًا ولا زر شراء على أي دواء: نعرض البيانات المرجعية فقط، وندلّك على أقرب صيدلية، ونترك القرار للصيدلي أو الطبيب.`
- Below it, in a smaller muted line with a gold start rule: the legal wording slot. Ship the paragraph above, and put `[CLIENT INPUT: النص القانوني النهائي]` in a settings key that renders here when filled.
- Button: `بوابة المتخصصين الصحيين` with a lock, ghost on green.
- Three steps in a stacked list with 1/2/3 in gold circles:
  1. `ابحث بالاسم العلمي أو التجاري` / `بيانات مرجعية: الشكل الدوائي، التركيز، الشركة المصنّعة، ورقم التسجيل.`
  2. `اعرف أقرب صيدلية يتوفر فيها` / `محدّد الصيدليات يعمل بالموقع والمحافظة، ويظهر حالة التوفر لا السعر.`
  3. `استشر الصيدلي أو الطبيب` / `لا استشارة عن بُعد ولا توصية دوائية على الموقع. القرار لمن يحمل الترخيص.`

### 7.9 About
Two columns, image 560 px. The image is an uploaded lab photo with a warm duotone overlay (`sepia(.34) saturate(.85)`) and a caption bar `مختبر التطوير، القاهرة الجديدة` plus `PLACEHOLDER` on the other side.

- Eyebrow `من نحن`
- H2: `شركة صغيرة،` / `بمعايير ليست صغيرة.`
- Two paragraphs, read from `content_blocks`:
  `بدأت VYLORA عام ٢٠١٩ بثلاث تركيبات للعناية بالبشرة، واليوم تُصنّع وتوزّع ٢٤ منتجًا بين مستحضرات تجميل ومكمّلات غذائية، مع خط أدوية نعرضه للمتخصصين الصحيين كمرجع.`
  `نعمل بمعايير التصنيع الجيد، ونُخطر كل مستحضر تجميل في قاعدة بيانات هيئة الدواء قبل تداوله، ونكتب كل ما ننشره بالعربية أولًا، لأن القراءة الواضحة جزء من السلامة.`
- Signature row: gold monogram circle, `د. [اسم المؤسس]`, `المؤسس والمدير العلمي، بيانات تجريبية`
- Timeline: four items `٢٠١٩ التأسيس وأول ثلاث تركيبات` · `٢٠٢١ أول خط تصنيع معتمد` · `٢٠٢٣ التوزيع في ٦٨٠ صيدلية` · `٢٠٢٦ منصة البيع المباشر`

### 7.10 Quality and compliance
H2 `ما نستطيع إثباته،` / `بأرقامه.` Lead: `كل ادّعاء جودة على الموقع يقابله مرجع قابل للتحقق.`
Four cells, each an icon, a title, one line, and a monospace reference:
1. `تصنيع بمعايير GMP` / `كل دفعة تُنتج في منشأة مرخّصة، مع سجل تتبّع لكل تشغيلة.` / `REF. GMP-XXXX`
2. `إخطار كل مستحضر` / `كل مستحضر تجميل مُخطَر في قاعدة بيانات هيئة الدواء قبل التداول.` / `EDA NOTIFICATION NO.`
3. `مسجّل لدى NFSA` / `المكمّلات الغذائية مسجّلة لدى الهيئة القومية لسلامة الغذاء.` / `NFSA REG. NO.`
4. `فحص ثبات` / `اختبارات ثبات وتوافق لكل تركيبة قبل الطرح وبعد التعديل.` / `STABILITY PROTOCOL`

The reference strings are per-product data, not page copy. On this band they are generic; on a product page they must print the product's own values.

### 7.11 Campaign banner with the approval block
A 1440 wide card, copy side and art side.
- Eyebrow `حملة الموسم`
- H3 `روتين الشتاء:` / `ترطيب أعمق، خطوتان أقل.`
- Body `مجموعة العناية بالبشرة الجافة، سيروم وكريم ليلي بسعر المجموعة. كلمات وصفية للعناية فقط، بلا أي ادّعاء علاجي.`
- Gold button `اكتشف المجموعة`, next to it `خصم ١٥٪ لفترة محدودة`
- Bottom of the copy side: the `ApprovalBlock`, visible, not in a tooltip. It shows `مادة دعائية معتمدة` + approval number + valid-until date + a QR that resolves to the approval record on the site. Any page whose content is approved promotional material must render this block, so the block is a component bound to `promo_approvals` and a page flag, never hand-placed.

### 7.12 Scientific advisory team
H2 `من يوقّع على التركيبة`. Lead: `أسماء ومؤهلات، بيانات تجريبية بالكامل، تُستبدل بفريق الشركة الحقيقي. صفحة الوظائف منفصلة.`
Four cards, round gold monogram, name, role in gold, credentials under a hairline. This block is deliberately separate from careers: advisory credibility is not a hiring page.

### 7.13 Journal
Three article cards, image bed, category in small caps gold, title, one-line summary. Managed in admin as posts. Seed titles: `كيف تختار مرطبًا لبشرة جافة؟` (العناية بالبشرة), `متى تحتاج مكمّل فيتامين د؟` (المكمّلات), `من الفكرة إلى الرف: رحلة التركيبة` (من المختبر).

### 7.14 Contact and policies
H2 `عندنا سؤال؟` / `عندنا إجابة موثّقة.` Left column: address, phone with hours, email, complaints line `كل شكوى تُسجَّل برقم متابعة وتُغلق بردّ مكتوب.` Right column: three panels.

1. `الدفع عند الاستلام` / `الدفع نقدًا للمندوب عند التسليم، لكل محافظات مصر. لا بطاقات ولا دفع إلكتروني في هذه المرحلة. الفاتورة الضريبية تُسلَّم مع الطلب.`
2. `الإرجاع خلال ١٤ يومًا` / `حق الانسحاب خلال ١٤ يومًا من الاستلام للمنتجات غير المفتوحة، وفق قانون حماية المستهلك ١٨١ لسنة ٢٠١٨.`
3. `الإبلاغ عن أثر جانبي` (green tinted panel) / `للإبلاغ عن أثر جانبي أو شكوى جودة، استخدم النموذج المخصّص، يصل مباشرة لمسؤول السلامة الدوائية.` + link `افتح النموذج`

### 7.15 Footer
Dark ink. Wordmark, tagline, `الدفع عند الاستلام فقط` badge. Four link columns: المتجر, الشركة (including الوظائف), المساعدة (including الإبلاغ عن أثر جانبي and بوابة المتخصصين), and legal. Bottom row: `© ٢٠٢٧ VYLORA PHARMA` and `س.ت: [000-000-000] · ض.ر: [000-000-000]`, both editable in settings. The tax registration number must appear here and on every printed invoice.

---

## 8. Product card behaviour (all modes)

One component, `sale_mode` drives it:

- `buy`: image, optional flag, kicker (category, English small caps), title, meta, price (`٤٨٠` in Jost 21 px, `ج.م` in 10.5 px muted), compare-at price struck through when present, gold-on-ink button `أضف إلى السلة`.
- `pharmacy_only`: no price. The price row becomes `متاح في الصيدليات` in green at 13 px. Button is a dashed outline `أين أجده؟` with a pin, linking to the product page's pharmacy section. A note line under it carries the registration wording.
- `reference`: no price, no button. A single line `مرجع للمتخصصين الصحيين` and a link to the gated page.

Card hover: image bed lifts 2 px, shadow goes from `--shadow-1` to `--shadow-2`, gold hairline turns fully opaque. No scale on text.

---

## 9. Product page

Layout: breadcrumb, then a 560 px gallery column and a flexible info column, 58 px gap.

Gallery: 500 px main bed on a warm radial gradient, a soft elliptical shadow under the product, four 104 px thumbnails under it, the active one with a gold border. Images are the uploaded WebP set from admin.

Info column, in order:
1. Kicker: `BEAUTY · سيروم` (category in Latin small caps, then the Arabic form).
2. H1, 36 px.
3. Sub: `٣٠ مل · للبشرة العادية والجافة · خالٍ من العطر`
4. Price row: `٤٨٠` + `ج.م`, compare-at `٥٦٠ ج.م` struck, then the tax line `السعر شامل ضريبة القيمة المضافة · يُحسب الشحن في صفحة الطلب`.
5. Description, 13.5 px, max 560 px measure.
6. Buy row: quantity stepper (44 px controls) and the gold button `أضف إلى السلة، ٤٨٠ ج.م` that updates its total live.
7. Stock line with a green dot: `متوفر · يُشحن خلال ٢٤ ساعة عمل · الدفع عند الاستلام`. Out of stock shows a red-brown dot and disables the button.
8. Accordion: الوصف الكامل, طريقة الاستخدام, المكوّنات (INCI), الشحن والإرجاع (١٤ يومًا).
9. Trust box, three cells, each with the **product's own** reference values: `إخطار هيئة الدواء / EDA NOTIFICATION [number]`, `تصنيع GMP / REF. [number]`, `إرجاع ١٤ يومًا / LAW 181/2018`. If a value is missing, hide that cell rather than printing a placeholder on a live page.

**Prescription variant** (`sale_mode = 'reference'`): the same shell, with these changes, and none of them optional.
- Price row is replaced by `متاح في الصيدليات` and `لا يوجد سعر معروض · لا توجد سلة · لا يمكن إتمام أي طلب لهذا المنتج`.
- A green gate panel above it: `صفحة مرجعية للمتخصصين الصحيين فقط`, the reason, and a `تحقّق من الترخيص` button.
- A data table replaces the buy row: الشكل الدوائي, التركيز, الشركة المصنّعة, رقم التسجيل, التصنيف (جدول الصرف).
- One full-width ghost button `أين أجده؟ محدد الصيدليات`.
- A single trust row: `للإبلاغ عن أثر جانبي`, linking to the reporting form.
- The page is `noindex`, is not listed in sitemap, and never appears in search results or the "selected products" grid unless a `buy` or `pharmacy_only` product is requested.

**Pharmacy locator**: a list of pharmacies (name, governorate, area, address, phone, working hours, map link) seeded from admin, plus a `product_pharmacies` join. The locator filters by governorate and shows `متوفر` or `اطلب من الصيدلية` per branch. It never shows a price for `pharmacy_only` or `reference` products.

---

## 10. Cart and cash-on-delivery checkout

**Cart**: a drawer from the inline-start side, 420 px. Line items with a 56 x 66 image bed, name, variant, quantity stepper, line total, remove. Footer: subtotal, shipping estimate, `الإجمالي`, gold `إتمام الطلب`. Empty state: leaf art, `سلتك فارغة`, button to the shop.

The cart is server-backed for guests too: a signed cart cookie holding a cart id, and a `carts` table. Recalculate totals on every read; never trust client prices. Adding a product whose `sale_mode != 'buy'` returns 422 with `هذا المنتج غير متاح للشراء عبر الموقع`. Removing a product that later became `pharmacy_only` silently drops the line and shows a toast.

**Checkout** (`/checkout`), three steps in one page, a stepper across the top: السلة · بيانات التوصيل · التأكيد.

Fields, all required unless marked:
- الاسم بالكامل
- رقم الموبايل, validated as an Egyptian mobile (`01[0125][0-9]{8}`)
- المحافظة, a select of the 27 governorates, drives the shipping fee
- المدينة / المركز
- العنوان بالتفصيل, textarea
- ملاحظات للمندوب, optional
- Checkbox: `أوافق على الشروط وسياسة الإرجاع`

Payment block, the only method: `الدفع عند الاستلام`, with the line `الطريقة الوحيدة المتاحة حاليًا. تدفع نقدًا للمندوب عند التسليم، وتستلم فاتورة ضريبية تحمل رقم التسجيل. لا بطاقات ولا محافظ إلكترونية.` Render no card fields at all. Do not scaffold a payment provider.

Summary panel, sticky: items, subtotal, shipping by governorate, `الإجمالي`, gold `تأكيد الطلب، الدفع عند الاستلام`, then `بالتأكيد أنت توافق على الشروط وسياسة الإرجاع. يُخصّص رقم طلب ويصلك اتصال لتأكيد العنوان قبل الشحن.`

On submit: server action validates, re-prices from the database, creates the order with a sequential human code `VY-1042`, stores an immutable order snapshot (name, price, tax, shipping, address) so later product edits do not rewrite history, decrements stock for `buy` items, and returns a confirmation page with the order code, the amount due in cash, and a `طباعة` button.

**Invoice**: a printable A4 page with the company legal name, address, tax registration number, order code, date, line items with unit price and VAT, shipping, total, `الدفع عند الاستلام`, and the 14-day withdrawal note. Arabic only, since Consumer Protection Law 181/2018 requires Arabic for data, ads and invoices.

**Order statuses**: `new → confirmed → packed → shipped → delivered → returned / cancelled`. Each transition is manual in admin and stamps a timestamp in `order_events`. No customer accounts are needed for v1: order lookup by code plus phone number.

---

## 11. Admin panel

Route `/admin`, RTL, dark sidebar 236 px, cream content. Screens and fields:

**Dashboard** — today's orders, orders awaiting confirmation, low stock, revenue for the month, five most recent orders.

**Products** — table: thumbnail, name AR, category, `sale_mode` chip, price, stock, status (منشور / مسودة / نفد), edit and preview actions. Filters by category, sale mode and status; search by name or SKU.
Product editor (side drawer or full page, same fields):
- name_ar, name_en, slug
- category, brand line
- `sale_mode` radio with the three modes and a one-line explanation of each (the explanations from section 1, so the operator understands the legal reason)
- price, compare_at_price, cost (optional), VAT rate
- stock, low_stock_threshold, sku
- short_description_ar/en, description_ar/en, ingredients_ar/en, usage_ar/en
- registration fields: `eda_notification_no`, `nfsa_reg_no`, `gmp_ref`, `dosage_form`, `strength`, `manufacturer`, `schedule`
- images (upload, reorder, alt text AR/EN, delete)
- flags: featured, new, bestseller
- SEO: title_ar/en, description_ar/en, og image
- publish state, publish date
- On save, run the claims checker (section 12) and block with a warning if a banned term appears in Arabic or English copy.

**Categories** — name AR/EN, slug, description, image, default `sale_mode`, order, visibility. Flipping the default mode shows a confirm dialog: `سيتم تحويل كل منتجات هذه الفئة إلى «صيدليات فقط». هل تريد المتابعة؟` and writes an audit log entry.

**Orders** — table with code, customer, governorate, total, payment `الدفع عند الاستلام`, status pill. Detail: items, address, phone, timeline of `order_events`, status change, print invoice, internal note.

**Team** — name, role AR/EN, credentials AR/EN, photo, order, visibility, plus a separate `advisory` boolean so the scientific advisory block and the careers page never mix.

**Pages and content blocks** — every string on the site that is not an entity lives in `content_blocks` keyed by a documented key (`home.hero.title`, `home.hero.lead`, `home.policy.body`, `footer.legal`, ...). The admin lists blocks grouped by page with AR and EN fields side by side, a character counter, and a preview link.

**Banners and campaign** — title, subtitle, image, CTA label and href, start and end date, placement, `promo_approval_id`.

**Promo approvals** — approval number, issuing body, valid from, valid until, QR target, the pages it covers. Any page flagged as promotional material renders the `ApprovalBlock`. When `valid_until` passes, the block turns amber and the admin dashboard warns `مادة دعائية منتهية على صفحة [x]`.

**Pharmacies** — name, governorate, area, address, phone, hours, lat/lng, active.

**HCP accounts** — request queue: name, license number, syndicate, specialty, workplace, document upload, status (pending / approved / rejected), note. Approved accounts can open the medicines catalogue. Log every access in `hcp_access_log`.

**Settings** — company legal name AR/EN, address, phone, email, WhatsApp, tax registration, commercial registration, announcement bar strings, free shipping threshold, shipping fee per governorate, COD note, social links, the legal paragraph slot, default SEO.

**Admins** — invite, role, disable. Audit log of every mutation with actor, entity, before/after JSON.

---

## 12. Copy rules the admin must enforce

Cosmetic and supplement copy may describe care and sensation. It may not make medical claims. The claims checker runs on save and flags these Arabic and English terms: علاج, يشفي, مضاد للالتهاب, مضاد للبكتيريا, مضاد لحب الشباب, شد الجلد, نحت, إذابة الدهون, مضاد للسيلوليت, يمنع التجاعيد, يعالج, cure, treat, heal, anti-inflammatory, antibacterial, anti-acne, slimming, cellulite, skin tightening, wrinkle removal, fat burning.

A flagged term does not silently block; it opens a dialog quoting the sentence and asking the operator to rewrite, with a link to the policy page. A second attempt with the same term requires the `owner` role and writes an audit entry. This keeps the guard honest without stopping legitimate edits like "يحمي من الجفاف".

Prescription product pages get a second guard: no marketing copy field is editable for `reference` products at all, only the reference data. The editor shows the fields read-only with the note `الأدوية لا تُروَّج للجمهور. البيانات المرجعية فقط.`

---

## 13. Data model (Drizzle)

Create these tables. Every table gets `id` (text ULID), `created_at`, `updated_at`.

```ts
admins(id, email, password_hash, name, role: 'owner'|'editor', active)
sessions(id, admin_id, expires_at)
settings(key, value_json)                        // one row per setting key

categories(id, slug, name_ar, name_en, description_ar, description_en,
           image_id, sale_mode, sort, visible)

products(id, slug, name_ar, name_en, category_id,
         sale_mode: 'buy'|'pharmacy_only'|'reference'|'hidden',
         price, compare_at_price, vat_rate, currency:'EGP',
         stock, low_stock_threshold, sku,
         short_ar, short_en, description_ar, description_en,
         ingredients_ar, ingredients_en, usage_ar, usage_en,
         eda_notification_no, nfsa_reg_no, gmp_ref,
         dosage_form, strength, manufacturer, schedule,
         featured, is_new, bestseller,
         seo_title_ar, seo_title_en, seo_desc_ar, seo_desc_en,
         status: 'draft'|'published'|'archived', published_at, sort)

product_images(id, product_id, file_id, alt_ar, alt_en, sort)
files(id, filename, mime, bytes, width, height, data)   // bytes stored in the DB, WebP, <=250KB

carts(id, token, created_at)
cart_items(id, cart_id, product_id, qty, unit_price_snapshot)

orders(id, code, status, customer_name, phone, governorate, city, address, notes,
       subtotal, shipping, vat, total, payment_method:'cod',
       invoice_number, placed_at, confirmed_at, delivered_at)
order_items(id, order_id, product_id, name_ar, name_en, sku, qty, unit_price, vat, line_total)
order_events(id, order_id, status, note, actor_admin_id, created_at)

content_blocks(id, page, key, type:'text'|'richtext'|'image'|'number', value_ar, value_en, sort)
team_members(id, name_ar, name_en, role_ar, role_en, credentials_ar, credentials_en,
             photo_id, advisory, sort, visible)
posts(id, slug, title_ar, title_en, excerpt_ar, excerpt_en, body_ar, body_en,
      cover_id, category, published_at, status)
banners(id, placement, title_ar, title_en, body_ar, body_en, cta_label_ar, cta_label_en,
        href, image_id, starts_at, ends_at, promo_approval_id, active)
promo_approvals(id, number, issuer, valid_from, valid_until, qr_target, note)
pharmacies(id, name, governorate, area, address, phone, hours, lat, lng, active)
product_pharmacies(product_id, pharmacy_id, availability)
hcp_accounts(id, name, license_no, syndicate, specialty, workplace, document_file_id,
             status, reviewed_by, reviewed_at, note)
hcp_access_log(id, hcp_account_id, path, ip, created_at)
audit_log(id, actor_admin_id, entity, entity_id, action, before_json, after_json)
```

Indexes: `products.slug` unique, `orders.code` unique, `products(category_id, status)`, `orders(status, placed_at)`, `content_blocks(page, key)` unique.

**Server guard, non-negotiable**: a single function `assertBuyable(product)` used by the cart, checkout and any order creation path. It throws unless `sale_mode === 'buy'`. Write unit tests for all four modes and for the case where a product's mode changed between add-to-cart and checkout.

---

## 14. Routes

```
/[locale]                              home
/[locale]/shop                         all buyable products
/[locale]/c/[category]                 category listing
/[locale]/p/[slug]                     product page (buy or pharmacy_only)
/[locale]/medicines                    HCP gate: request access / sign in
/[locale]/medicines/[slug]             reference product page (gated)
/[locale]/pharmacies                   locator
/[locale]/about
/[locale]/quality
/[locale]/team
/[locale]/journal  /[locale]/journal/[slug]
/[locale]/contact
/[locale]/report-adverse-event
/[locale]/legal/terms | /privacy | /returns | /shipping
/[locale]/cart
/[locale]/checkout
/[locale]/order/[code]                 confirmation, needs phone match
/en/...                                mirror
/admin/...                             admin, always LTR-agnostic RTL UI, no locale prefix
```

`ar` is the default and is served at `/` without a prefix; `en` at `/en`.

---

## 15. Hosting and deployment

**Stage 1, now: the demo and the pitch.** Vercel Hobby. It is non-commercial under Vercel's terms, which is acceptable for a pitch but not for trading. Note that Vercel serves `*.vercel.app` pages with `X-Robots-Tag: noindex`, so the demo will not be indexed, which is fine and actually desirable before launch.

**Stage 2, production, free tier.** Firebase Hosting free tier (10 GB storage, 360 MB/day transfer) behind a `.com.eg` domain registered in the client's company name, with data in Turso and images in the database. The `.com.eg` registration needs the client's commercial registry, so treat the domain as a client dependency, not a build task.

Do not use:
- `netlify.app`. It is blocked on Egyptian ISPs (WE, Vodafone, Orange, Etisalat).
- GitHub Pages. Its terms forbid e-commerce.
- Cloudflare Pages. Free for commercial use, but its ranges have been reported blocked in Egypt, so it needs a reachability test from an Egyptian connection before anyone promises it.

Keep the build host-agnostic: no Vercel-only APIs in application code, environment variables in `.env.local` with a documented example file, and `next.config` set to `output: 'standalone'` so the same build can move to a VPS when the first client pays for one.

**[CLIENT INPUT: تأكيد الاستضافة]** Leave this section's final choice open until the client confirms the domain and the host.

---

## 16. Seed data

Seed enough to make the site look finished and obviously fictional:

- 3 categories with the modes from section 1.
- 12 products: 6 `buy` cosmetics and supplements, 3 `pharmacy_only` supplements, 3 `reference` medicines with plausible reference fields and no marketing copy.
- 6 team members, 4 advisory.
- 3 posts.
- 24 pharmacies across 8 governorates.
- 1 campaign banner with an approval record.
- 2 sample orders in different statuses.
- All names, numbers and registration values marked `[تجريبي]` or `[SAMPLE]` where they could be mistaken for real data.

---

## 17. Done means

The build is done when all of these are true.

1. `npm run build` passes with no type errors, and `npm run test:all` is green.
2. The home page matches the desktop board section for section at 1440 px, and the mobile board at 390 px, including the fixed bottom bar.
3. The language switch flips every page to a full English mirror with `dir="ltr"`, no clipped text and no reversed icon that should flip.
4. A prescription product cannot be added to a cart: the button does not exist, and `POST /api/cart` with its id returns 422.
5. A `pharmacy_only` product shows no price anywhere in the UI, the sitemap, the structured data or the order tables.
6. Flipping a category's sale mode in admin changes every product in that category on the storefront within one request, with no rebuild.
7. Checkout completes with cash on delivery, produces order `VY-xxxx`, decrements stock, and prints an Arabic invoice with the tax registration number and the 14-day withdrawal note.
8. An out-of-stock `buy` product disables its button and cannot be ordered by replaying the request.
9. Every string on the home page, about, footer, contact and policy pages is editable in admin and changes on the site without a deploy.
10. The `ApprovalBlock` appears on every page flagged as promotional material and disappears when the flag is off.
11. The claims checker blocks the listed terms in AR and EN and logs an override.
12. The HCP gate rejects an unapproved account, accepts an approved one, and logs the access.
13. The adverse-event form submits, emails or notifies the safety owner, and returns a reference number.
14. Lighthouse mobile: performance 90+, accessibility 95+, best practices 95+, SEO 95+ on the home and product pages.
15. Keyboard: every interactive element is reachable, focus is visible with a 2 px gold ring, the drawer traps focus and closes on Escape.
16. `prefers-reduced-motion` removes all reveal animation.
17. No image over 250 KB is served, and all images have Arabic alt text.
18. Arabic-Indic digits in Arabic, Latin digits in English, and no reversed Latin strings inside Arabic sentences.
19. The site works with JavaScript disabled for reading: home, product, about, contact, policies.
20. `README.md` documents setup, seed, the four sale modes, the legal reasoning in one paragraph, and how to switch hosting.

---

## 18. Out of scope for this build

Customer accounts, wishlists, reviews, coupon codes, online payment, delivery-partner integration, SMS, and a second admin language. Leave clean seams for them, do not build them.

**[CLIENT INPUT]** waiting on the client: legal wording for the prescription policy paragraph, registration and tax numbers, real product and team content, the founder's name, the domain, and the final hosting choice.
