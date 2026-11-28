---
version: 1
slug: "src-pages-home-tsx"
primary_target: "src/pages/Home.tsx"
related_targets: ["src/pages/Shop.tsx","src/components/Navbar.tsx","src/components/Footer.tsx"]
---

Scope: / (src/pages/Home.tsx, whole page) and /shop (src/pages/Shop.tsx), plus the shared Navbar (white bar, per the client's mockup) and the Footer (sand top rule, FAQ removed). Visitor mode: Persuade (Home), Persuade with a working add-to-cart (Shop).

Audience: Davangere families. The client (Sree Shivani Foods) rejected the previous home and sent his own mockups (Downloads/Web.pdf, 2026-11-28). The user's instruction: follow his mockup, keep his sections and copy, but fix the placements so it reads premium and professional.
Action: Shop now (Home) and Add to cart (Shop).
Proof/content: his copy (Celebrating Flavours that bring us Together; A Journey Built on Trust; New Arrival Ennegayi Premix; A Timeless Taste for Every Generation; Honest Reviews; Free Delivery; Offers and Coupons HEALTHY / ENNEGAYI / free delivery above ₹999). Real pack cutouts (src/assets/packs), his stone podium photo (cut out), logo badge.
Constraints: static hero (no ambient animation). Reviews section built but hidden until the client sends real reviews (src/data/reviews.ts). Timeless Taste uses our own photos until he sends originals. Remove ISO certified and FAQ (client). Offers must work at checkout: free delivery on ₹999+ India-wide, ENNEGAYI free premix on ₹499+, HEALTHY created in admin. Fonts: Lora and a signature script (client-pinned by his mockup; Lora overrides the overused-font warning for that reason).
History: decision round home5 (2026-11-28): Festival Doorway chosen over Mysore Silk Border (pick), Pack Drawer (competitive), canon. Sketch: .impeccable/mocks/decision/home5-doorway.html. Earlier hero briefs (Made of grain) are superseded.

## Direction contract

THESIS: The home page is the family doorway on a festival morning: a mango-leaf thorana overhead, the four packs standing on stone steps at the threshold, the courtyard floor below. It refuses the split hero with a pack shot and the banner carousel his category ships.

OWN-WORLD: Deep green lime-washed wall (#0C2611) over a sand courtyard floor (#D4B27C) meeting on one hard horizon; sage (#8A9862) and marigold (#E39B2D) as the festival colours; rice-white (#FBF8F1) nav and paper; a drawn mango-leaf and marigold garland on a gold cord; a rice-flour scallop line on the floor; his sandstone podiums. Lora caps and italic, one signature script for "Sree Shivani Foods". Pill buttons in marigold.

STORY: The visitor sees the brand at its doorway, every pack with its size and MRP, learns the maker's promise and the new Ennegayi Premix, sees heritage and family, then shops. On Shop, each pack stands on its own threshold with a working Add to cart, then the free-delivery promise and coupon stubs they can copy.

FIRST VIEWPORT: White nav (links left, cart and Google sign-in right). Thorana across the full width under it. Left column: logo badge, CELEBRATING FLAVOURS (Lora caps ~58px, sand), "that bring us Together" italic, the script signature, marigold Shop now. Right: his stones straddling the wall/floor horizon at ~y700 (1440x900), 500g / 1kg / 200g / Ennegayi standing on them, each with a fine leader-line callout to name, size and MRP (NEW ARRIVAL tag on Ennegayi). The floor starts with the rice-flour line. Mobile: thorana with fewer swags, the column, then the scene scaled as one unit.
Signature interaction: a pack lifts off its stone on hover/focus while its callout brightens; each pack and callout links to Shop. Shop: copy-the-code coupon stubs. No ambient motion.
Raises: one horizon every section hangs off; leader-line callouts; one idea per full-width band; one held scene, no carousel; one fixed reading measure (~36ch).

FORM: Festival Doorway (Ugadi thorana and threshold), position 4 of 7 on the ordered list, seed:64139b712a4ac699

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
