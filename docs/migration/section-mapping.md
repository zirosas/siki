# Siki — Section Mapping

**Phase:** 1 — Mapping proposal
**Source:** `index.html` at commit `19c2299`
**Status:** Proposed only. No `shopify-theme/` files exist yet.
**Rule:** Preserve source markup and class names where practical; replace content with settings; never invent commerce data.

---

## 1. Mapping summary

| Source band | Target section | Target template | Blocks | Data dependency |
| --- | --- | --- | --- | --- |
| Header + nav (inside hero) | `header` in `header-group.json` | All templates | — | Menu, logo |
| Hero | `hero` | `index.json` | — | Hero image, copy |
| The Collection | `collection-gallery` | `index.json` | 5 × `product_card` | Products or editorial fallback |
| Everyday Living | `editorial-living` | `index.json` | 3 × `image`, 3 × `ritual` | Images/copy |
| Our Philosophy | `philosophy-banner` | `index.json` | — | Copy |
| Footer | `footer` in `footer-group.json` | All templates | 2 × `menu` | Menus, logo |
| Product pages (missing) | `main-product` | `product.json` | — | Real products |
| Collection pages (missing) | `main-collection` | `collection.json` | — | Real collections |
| Collections index (missing) | `main-list-collections` | `list-collections.json` | — | Collections |
| Cart (missing) | `main-cart` | `cart.json` | — | Products |
| Search (missing) | `main-search` | `search.json` | — | Products/pages |
| Content pages (missing) | `main-page` | `page.json` | — | Page copy |
| 404 (missing) | `main-404` | `404.json` | — | — |

`templates/index.json` order:

```json
{
  "order": ["hero", "collection", "living", "philosophy"]
}
```

Header and footer render through `sections/header-group.json` and `sections/footer-group.json`, not `index.json`.

---

## 2. Global settings

Proposed `config/settings_schema.json` groups:

### Colors

| ID | Type | Default | Usage |
| --- | --- | --- | --- |
| `color_ink` | color | `#201f1b` | Text, footer |
| `color_kinari` | color | `#f3efe3` | Page background |
| `color_asa` | color | `#e8e0d0` | Secondary surface |
| `color_ai` | color | `#203647` | Philosophy band |
| `color_shu` | color | `#a8392d` | Accent/vermilion |

### Typography

| ID | Type | Default | Options |
| --- | --- | --- | --- |
| `heading_font` | select | `cormorant` | Cormorant Garamond, Shippori Mincho, serif fallback |
| `body_font` | select | `jost` | Jost, Inter, sans fallback |
| `japanese_font` | select | `shippori` | Shippori Mincho, Yuji Syuku |
| `base_font_size` | range | `16` px | 14–20 px, step 1 |

Do not expose line-height, letter-spacing, or clamp values.

### Layout

| ID | Type | Default | Usage |
| --- | --- | --- | --- |
| `page_width` | range | `1200` px | 1000–1400, step 20 |
| `section_spacing` | range | `112` px | 80–140, step 4 |
| `button_style` | select | `underline` | `underline`, `solid` |
| `enable_fixed_background` | checkbox | `true` | Paper texture attachment |

### Media

| ID | Type | Default | Usage |
| --- | --- | --- | --- |
| `page_background` | image_picker | blank → `paper-texture.webp` | Body texture |
| `favicon` | image_picker | blank → `favicon.png` | Browser icon |

Global CSS variables map colors, fonts, width, and spacing. Section styles consume the variables; they do not duplicate hex values.

---

## 3. Header and navigation

**Source:** `index.html` lines 859–869 (header), 864–868 (nav), footer logo lines 1020–1022.
**Target:** `sections/header.liquid` inside `sections/header-group.json`.
**Classification:** Global layout.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `logo` | image_picker | blank → `logo-cream.png` | Cream logo on transparent/dark header |
| `logo_width` | range | `68` px | 40–120; mobile clamps to ~52px |
| `menu` | link_list | `main-menu` | Collection / Everyday Living / Philosophy |
| `enable_cart` | checkbox | `true` | Adds cart link/count; source has none |
| `enable_search` | checkbox | `false` | Decision required; search template exists regardless |
| `transparent_on_home` | checkbox | `true` | Overlay the hero only |
| `mobile_menu_style` | select | `drawer` | `drawer` or `dropdown` |
| `sticky` | checkbox | `false` | Source is not sticky |

### Markup and classes

- Preserve `.hero-header`, `.hero-logo`, `.hero-nav`, `.hero-inner` structure for the homepage overlay.
- For inner pages, use the same header with a solid ink background and a bottom hairline.
- Move the logo/nav out of the hero section, but preserve the visual grid (`1fr auto 1fr` desktop, `1fr auto` mobile).
- Add a mobile menu button only below 768px; the source currently hides nav with no replacement.
- Add an accessible cart link with `routes.cart_url` and `cart.item_count`.
- Add a skip link in the layout, not the header.

### Empty states

- Menu missing: render nothing rather than links to `#`.
- Logo missing: text wordmark `SIKI` using the existing letter-spaced style.
- Cart disabled: no cart link; checkout still reachable from cart template if navigated directly.

### Theme Editor behavior

- Menu changes re-render immediately.
- Logo replacement preserves height and `width: auto`.
- Transparent mode must be verified when the hero is removed/reordered: fall back to solid header if there is no hero first section.

---

## 4. Hero

**Source:** `index.html` lines 857–881.
**Target:** `sections/hero.liquid`.
**Template key:** `hero`.
**Classification:** Shopify section.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `eyebrow` | text | `日本の美、日々の暮らしへ。` | Mincho, letter-spaced |
| `heading` | textarea | `Beauty woven\ninto the\neveryday.` | Rendered with `newline_to_br`; no `<em>` in source |
| `lede` | textarea | `A collection of distinctive objects from Japan, where tradition meets the art of everyday living.` | Jost 300 |
| `cta_label` | text | `Explore the collection` | — |
| `cta_link` | url | `#collection` | Anchor to the gallery |
| `show_cta_arrow` | checkbox | `true` | Renders `↓` |
| `vertical_text` | text | `美を紡ぎ、日々を彩る` | Yuji Syuku, vertical-rl |
| `show_vertical_text` | checkbox | `true` | Hidden on mobile in source |
| `image` | image_picker | blank → `hero-noren.jpg` | Hero background |
| `image_alt` | text | blank | Background is decorative; keep blank unless meaningful |
| `overlay_strength` | range | `100` % | 0–100; scales the existing gradients, 100 = source |
| `full_height` | checkbox | `true` | 100svh |

### Markup and classes

- Preserve `.hero`, `.hero-inner`, `.hero-body`, `.hero-copy`, `.hero-title`, `.hero-lede`, `.hero-cta`, `.hero-vertical`, `japanese`, `vertical-japanese`.
- The header is no longer inside this section; adjust grid/flex so `.hero-body` still fills the viewport under the header.
- Keep the layered background gradients in CSS; only the image URL and optional overlay multiplier are dynamic.
- Keep the preload for the hero image when it is the first section. Use `fetchpriority="high"` only for the fallback/selected hero image.

### Empty states

- Image blank: render the bundled fallback; never render an empty background.
- CTA link blank: render the label as plain text, not a dead link.
- Heading blank: hide the `<h1>`? No — keep an accessible page heading; show a Theme Editor placeholder.

### Theme Editor behavior

- Replacing the image must not change the crop; background is cover/center.
- Heading line breaks persist through `newline_to_br`.
- Section can be duplicated; no literal IDs.

---

## 5. The Collection — curated gallery

**Source:** `index.html` lines 882–963.
**Target:** `sections/collection-gallery.liquid`.
**Template key:** `collection`.
**Classification:** Shopify section + product blocks + commerce component.

This is **not** a generic product grid. It is a curated asymmetric composition: three wide cards in the left column, two narrow cards offset in the right column.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `heading` | text | `The Collection` | Cormorant, 3–4rem |
| `show_heading` | checkbox | `true` | — |
| `anchor_id` | text | `collection` | Used by nav/footer/CTA; must be unique per page |

### Block type `product_card`

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `product` | product | blank | Shopify product; provides image/title/url/type |
| `column` | select | `wide` | `wide` (4:5) or `narrow` (3:4) |
| `index` | text | `01` | Editorial number; Cormorant |
| `type_label` | text | blank | Falls back to `product.type`, then to the source label |
| `title_override` | text | blank | Falls back to `product.title` |
| `image` | image_picker | blank | Editorial fallback when no product image |
| `image_alt` | text | blank | Falls back to product image alt/title |
| `fallback_asset` | select | blank | Migration bridge for bundled images (see below) |
| `link_override` | url | blank | Only for non-product editorial cards |
| `show_price` | checkbox | `false` | Source cards omit price; collection page can show it |

`max_blocks: 10`. Blocks allow multiple instances and reordering. The section does not auto-populate from a collection; curation is the point.

### Rendering precedence

1. If `product` is selected: use `product.featured_image`, `product.title`, `product.url`, and `product.type`.
2. Else if `image` is selected: use it as an editorial card.
3. Else if `fallback_asset` is set: render `asset_url`.
4. Else: neutral placeholder with the card's aspect ratio.

Never show a price, rating, or availability claim for an editorial fallback that is not a product.

### Initial template blocks

| Key | Index | Type label | Title | Column | Fallback asset | Alt |
| --- | --- | --- | --- | --- | --- | --- |
| `card-1` | 01 | Furoshiki | Great Wave | wide | `furoshiki-wave.jpg` | Furoshiki printed with Hokusai's Great Wave, laid out flat |
| `card-2` | 02 | Furoshiki | Midnight Cats | narrow | `furoshiki-cats-wrap.jpg` | Hands tying a dark furoshiki with a cat pattern around a box |
| `card-3` | 03 | Tenugui | Playful Cats | wide | `tenugui-cats.jpg` | Tenugui with a playful cat pattern draped over a wooden rail |
| `card-4` | 04 | Tenugui | Fuji & Waves | narrow | `tenugui-fuji.jpg` | Tenugui with a Mount Fuji and wave print hung as wall art |
| `card-5` | 05 | Tenugui | Modern Shapes | wide | `tenugui-wall-shapes.jpg` | Tenugui with a minimal geometric pattern on a shelf in a modern interior |

Source order in the DOM is wide 01, wide 03, wide 05, then narrow 02, narrow 04. The initial template lists blocks numerically, but the section filters blocks into two containers by `column`; within each container, block order is preserved. The visual reading order remains 01/03/05 left, 02/04 right.

### Migration bridge

JSON templates cannot set an `image_picker` to a theme asset. Until the merchant uploads the five images to Shopify Files and selects them:

- `fallback_asset` renders the bundled source image.
- The card remains an editorial card, not a fake product.
- The field is labeled as an advanced/migration fallback and should be removed or ignored after real product images are selected.
- Preferred final state: real products + `product` pickers, `fallback_asset` blank.

### Empty states

- No product/image/fallback: show a hairline placeholder in the correct aspect ratio with `product_card` label.
- Missing product type/title: hide the empty line, keep spacing.
- No blocks: show the heading and a Theme Editor hint, not a collapsed section.

### Theme Editor behavior

- Adding a sixth block appends to the wide column by default; merchant chooses narrow.
- Reordering blocks reorders within each column; ensure the grid remains balanced.
- Product selection updates image/title/url live.
- Duplicating the section duplicates blocks; anchor ID must be changed or cleared.
- Image hover scale and reveal must reinitialize on `shopify:section:load`.

---

## 6. Everyday Living

**Source:** `index.html` lines 964–1006.
**Target:** `sections/editorial-living.liquid`.
**Template key:** `living`.
**Classification:** Shopify section + image/ritual blocks.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `eyebrow` | text | `The art of everyday living` | Vermilion, uppercase |
| `title` | text | `Small rituals.` | First line |
| `title_emphasis` | text | `Lasting beauty.` | Rendered inside `<em>` after a `<br>` |
| `lede` | textarea | `Simple Japanese traditions, woven into modern everyday life.` | Jost 300 |
| `anchor_id` | text | `living` | Unique anchor |

### Block type `image`

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `image` | image_picker | blank | 3:4 portrait crop |
| `alt` | text | blank | Preserve source alt text |
| `fallback_asset` | select | blank | Migration bridge |

Set `max_blocks: 12`, with `limit: 6` on image and `limit: 6` on ritual. Render images in `.living-grid` and rituals in `.living-rituals`.

### Block type `ritual`

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `glyph` | text | blank | Japanese glyph, Mincho, vermilion |
| `title` | text | blank | Cormorant |
| `text` | textarea | blank | Jost 300 |

### Initial template blocks

| Key | Type | Content |
| --- | --- | --- |
| `image-1` | image | `living-tenugui-navy.jpg`; alt: A navy tenugui with a white geometric pattern hanging on a wooden wall |
| `image-2` | image | `living-furoshiki-gift.jpg`; alt: A furoshiki cloth wrapped and tied around a gift |
| `image-3` | image | `living-carry.jpg`; alt: Hands holding a furoshiki-wrapped bundle with eucalyptus |
| `ritual-1` | ritual | 飾る / Display / Bring a little art into your space. |
| `ritual-2` | ritual | 包む / Wrap / Make the wrapping part of the gift. |
| `ritual-3` | ritual | 持ち歩く / Carry / Take a little beauty wherever you go. |

Preserve source order of images (navy, gift, carry) and rituals (display, wrap, carry).

### Layout behavior

- Images: 3-column grid; 3:4 crop; no radius.
- Rituals: 3-column grid; glyph above title/text on desktop.
- Mobile: one column; each ritual becomes a 3.6rem glyph column + text column.
- More than 3 images wraps to a second row; do not break the grid.
- More than 3 rituals wraps; keep row gap.

### Empty states

- No image blocks: show three placeholder frames? Better: show a neutral empty grid with the section copy, or hide the image grid if empty. Choose hide the empty grid and show a Theme Editor hint; do not render broken `<img>`.
- No ritual blocks: hide the ritual grid.
- Both empty: section still renders eyebrow/title/lede.

### Theme Editor behavior

- Image replacement preserves crop.
- Reordering images/rituals reorders within their respective grids.
- Reveal animation reinitializes on section load.
- Section can be duplicated; anchor must be unique.

---

## 7. Our Philosophy

**Source:** `index.html` lines 1007–1014.
**Target:** `sections/philosophy-banner.liquid`.
**Template key:** `philosophy`.
**Classification:** Shopify section.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | text | `Our Philosophy` | Uppercase, low-opacity light |
| `heading` | textarea | `Seasons change.\nBeauty remains.` | `newline_to_br` |
| `body` | richtext | `<p>Rooted in Japanese aesthetics. Chosen for the way we live, season after season.</p>` | Centered |
| `vertical_mark` | text | `四季` | Yuji Syuku, absolute right |
| `show_mark` | checkbox | `true` | Hidden on mobile |
| `background_color` | color | `#203647` | Indigo band |
| `text_color` | color | `#f3efe3` | Light text |
| `anchor_id` | text | `about` | Unique anchor |

### Markup and classes

- Preserve `#about` visual behavior via `philosophy-banner` class plus section ID scoping.
- Preserve `.philosophy-mark`, `.philosophy-label`, `vertical-japanese`, centered `max-w-2xl`.
- Keep the heading max width (~22ch) and 3–4rem size.
- The vertical mark is decorative: `aria-hidden="true"`.

### Empty states

- Body blank: heading remains.
- Mark blank or hidden: no empty absolutely-positioned span.
- Color changes must keep contrast; document minimum.

### Theme Editor behavior

- Text edits preserve line breaks.
- Color changes update the section only.
- Duplicating the section requires a unique anchor or blank.

---

## 8. Footer

**Source:** `index.html` lines 1016–1047.
**Target:** `sections/footer.liquid` inside `sections/footer-group.json`.
**Classification:** Global layout.

### Settings

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `logo` | image_picker | blank → `logo-cream.png` | Cream logo |
| `logo_width` | range | `64` px | 40–100 |
| `tagline` | textarea | `Japanese craftsmanship for everyday life.` | Cormorant italic |
| `copyright` | text | `© 2026 Siki` | Could use dynamic year after approval |

### Block type `menu`

| ID | Type | Default | Notes |
| --- | --- | --- | --- |
| `heading` | text | blank | `Explore`, `Information` |
| `menu` | link_list | blank | Shopify menu handle |

`max_blocks: 4`.

### Initial blocks

| Key | Heading | Menu |
| --- | --- | --- |
| `explore` | Explore | `footer-explore` |
| `information` | Information | `footer-information` |

Source links:

- Explore: The Collection `#collection`, Everyday Living `#living`, Our Philosophy `#about`, Contact `mailto:hello@siki.nz`.
- Information: Shipping & Returns, FAQs, Privacy & Terms — pages must be created.

### Markup and classes

- Preserve `.footer-inner`, `.footer-grid`, `.footer-brandblock`, `.footer-col`, `.footer-col-title`, `.footer-bottom`, `.footer-tagline`, `.footer-logo`.
- Preserve 1.6fr / 1fr / 1fr desktop; one column mobile.
- `footer a` inherits cream and hover transition.
- Do not render a menu block with an empty menu; avoid an empty heading/column.

### Theme Editor behavior

- Menu blocks can be added/removed/reordered.
- Changing a menu updates links live.
- Logo replacement preserves height.
- Footer group is global; no presets needed.

---

## 9. Inner-page templates

The source has no design for these pages. Build them from the same tokens and document them as brand-derived.

### Product — `templates/product.json` + `sections/main-product.liquid`

Required:

- Breadcrumb or back link (optional).
- Two-column media/info on desktop; stacked on mobile.
- Product title (Cormorant), vendor (optional), price/compare-at (`money`), variant pickers, quantity, availability, add to cart.
- Product media gallery with thumbnails or stacked media.
- Description (`product.description`).
- Sold-out state disables add to cart.
- Native `{% form 'product', product %}`.
- Structured data/meta tags in `snippets/meta-tags.liquid`; do not invent ratings.

No product content exists in source. Do not populate fake descriptions or prices.

### Collection — `templates/collection.json` + `sections/main-collection.liquid`

- Collection title/description/image.
- Product grid with `product-card` snippet.
- Price shown on listing (commerce clarity), even though the homepage editorial cards omit it.
- Sort control and pagination.
- Empty state with link to all products.
- Optional filters only if approved; keep no-JS fallback.

### Collections index — `templates/list-collections.json`

- Grid of collections with images/titles; useful for navigation.
- Empty state.

### Cart — `templates/cart.json` + `sections/main-cart.liquid`

- Line items, image, title, variant, quantity, line price.
- Update quantities, remove line, subtotal, checkout.
- Empty cart with continue shopping.
- Standard server-rendered form first; no AJAX drawer initially.

### Search — `templates/search.json` + `sections/main-search.liquid`

- Search form (`q`), optional `type=product`.
- Results for products/pages/articles.
- No-results state echoing the query.
- Pagination.

### Page — `templates/page.json` + `sections/main-page.liquid`

- Title + `page.content`.
- Used for Shipping & Returns, FAQs, Privacy & Terms once content exists.
- `page.contact.json` only if a contact form is requested.

### 404 — `templates/404.json` + `sections/main-404.liquid`

- Clear message, home/collections/search links.

---

## 10. Global asset mapping

| Source | Theme asset | Usage |
| --- | --- | --- |
| `images/background.jpeg` | `paper-texture.webp` | Body background; convert/rename |
| `images/noren-hero.jpg` | `hero-noren.jpg` | Hero fallback |
| `images/siki-logo-cream.png` | `logo-cream.png` | Header/footer fallback |
| `images/siki-logo-navy.png` | `logo-navy.png` | Light backgrounds / inner pages |
| `images/siki-mark-cream.png` | `mark-cream.png` | Optional decorative |
| `images/siki-mark-navy.png` | `mark-navy.png` | Optional decorative |
| `assets/favicon.png` | `favicon.png` | Favicon |
| `images/furoshiki-wave.jpg` | `collection-great-wave.jpg` | Gallery fallback |
| `images/furoshiki-cats-wrap.jpg` | `collection-midnight-cats.jpg` | Gallery fallback |
| `images/tenugui-cats.jpg` | `collection-playful-cats.jpg` | Gallery fallback |
| `images/tenugui-fuji.jpg` | `collection-fuji-waves.jpg` | Gallery fallback |
| `images/tenugui-wall-shapes.jpg` | `collection-modern-shapes.jpg` | Gallery fallback |
| `images/living-tenugui-navy.jpg` | `living-tenugui-navy.jpg` | Living fallback |
| `images/living-furoshiki-gift.jpg` | `living-furoshiki-gift.jpg` | Living fallback |
| `images/living-carry.jpg` | `living-carry.jpg` | Living fallback |
| `assets/styles.css` | `base.css` (pruned) | Global CSS |
| Inline reveal script | `theme.js` | Reveal + menu + enhancements |
| Google Fonts | `assets/fonts/*.woff2` (preferred) | Typography |
| `assets/lovable.js`, `events.js`, `app.js` | — | Exclude |

Unused source images (product-page candidates) should be preserved in the repo, not deleted, and considered during product setup.

---

## 11. Anchor and URL plan

| Anchor | Used by | Source |
| --- | --- | --- |
| `#top` | Hero logo, footer logo | `<main id="top">` |
| `#collection` | Header, hero CTA, footer | Collection section |
| `#living` | Header, footer | Living section |
| `#about` | Header, footer | Philosophy section |

Shopify theme implementation:

- Put anchor targets on inner spans with `id` from `anchor_id`, not on the Shopify section wrapper.
- Defaults: `collection`, `living`, `about` in `index.json`.
- Validate uniqueness across all rendered sections. If a section is duplicated, the merchant must change or clear the anchor.
- Menu items and URL settings use these anchors for the homepage.
- Inner pages use Shopify routes, not source `.html` paths.

| Source URL | Theme destination |
| --- | --- |
| `products/great-wave.html` | `product.url` for the real product |
| `products/playful-cats.html` | `product.url` |
| `products/modern-shapes.html` | `product.url` |
| `products/midnight-cats.html` | `product.url` |
| `products/fuji-waves.html` | `product.url` |
| `shipping-returns.html` | Shopify page `shipping-returns` |
| `faq.html` | Shopify page `faq` |
| `privacy-terms.html` | Shopify page `privacy-terms` |
| `mailto:hello@siki.nz` | Preserve as mail link or contact page |

---

## 12. Content defaults

| Location | Default copy |
| --- | --- |
| Hero eyebrow | 日本の美、日々の暮らしへ。 |
| Hero heading | Beauty woven / into the / everyday. |
| Hero lede | A collection of distinctive objects from Japan, where tradition meets the art of everyday living. |
| Hero CTA | Explore the collection ↓ |
| Hero vertical | 美を紡ぎ、日々を彩る |
| Collection heading | The Collection |
| Living eyebrow | The art of everyday living |
| Living title | Small rituals. / *Lasting beauty.* |
| Living lede | Simple Japanese traditions, woven into modern everyday life. |
| Philosophy label | Our Philosophy |
| Philosophy heading | Seasons change. / Beauty remains. |
| Philosophy body | Rooted in Japanese aesthetics. Chosen for the way we live, season after season. |
| Philosophy mark | 四季 |
| Footer tagline | Japanese craftsmanship for everyday life. |
| Footer copyright | © 2026 Siki |

All defaults are source content. No prices, variants, inventory, reviews, or claims are included.

---

## 13. Manual configuration requirements

The theme cannot be complete without these store-side tasks:

1. **Products:** create the five products (or the real catalog). Suggested handles: `great-wave`, `playful-cats`, `modern-shapes`, `midnight-cats`, `fuji-waves` — merchant confirms. Add prices, variants, SKUs, inventory, descriptions, media, and shipping data.
2. **Collections:** create collections (e.g. all products, furoshiki, tenugui) and choose which are featured.
3. **Menus:** create `main-menu`, `footer-explore`, `footer-information` with the links listed above.
4. **Pages:** create Shipping & Returns, FAQs, Privacy & Terms, and any contact page.
5. **Images:** upload product and editorial images to Shopify Files; select them in image pickers.
6. **Store settings:** currency (NZD?), taxes, shipping, payments, policies.
7. **Theme settings:** confirm logo, colors, fonts, page width, section spacing.
8. **Navigation:** add cart/search if approved.
9. **SEO:** set homepage title/description; Shopify handles product/collection SEO from resources.
10. **Validation access:** development store + preview URL for Theme Editor and commerce tests.

---

## 14. Out of scope (initial delivery)

- Blog and article templates
- Customer account templates
- Wholesale/B2B
- Multi-currency/multi-language beyond store defaults
- Product reviews or ratings
- AJAX cart drawer (standard cart first)
- Custom checkout styling (Shopify-hosted)
- Custom payment, inventory, or order logic
- Password page unless requested
- Rebuilding the missing product/policy content

---

## 15. Approval checklist

Before Phase 2, confirm:

- [ ] Header model: global transparent header over hero (recommended) or hero-owned header.
- [ ] Product setup: real products/images available, or approve the `fallback_asset` migration bridge.
- [ ] Mobile menu style: drawer (recommended) or dropdown.
- [ ] Add cart and search to the header? If yes, which icons/labels.
- [ ] Product/collection/cart/search/page designs may be brand-derived from the homepage.
- [ ] Fonts: bundle locally (recommended) or keep Google Fonts CDN.
- [ ] CSS: prune Tailwind to a small utility layer (recommended) or keep the compiled file.
- [ ] Policy/FAQ copy owner.
- [ ] Anchor IDs: use editable `anchor_id` settings with `collection`/`living`/`about` defaults.
- [ ] Contrast fixes approved for `product-num` and footer column titles.
- [ ] Currency/locale confirmed.
- [ ] Store access available for Theme Editor/commerce validation, or those gates will be marked Blocked.
- [ ] Image conversion/optimization approved (WebP/AVIF, 1.7 MB texture).
- [ ] Inner-page scope confirmed (product, collection, list-collections, cart, search, page, 404; no blog/account).

Once approved, Phase 2 creates `shopify-theme/` and no source file is modified.
