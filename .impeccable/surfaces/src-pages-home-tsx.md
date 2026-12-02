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
Constraints: static hero (no ambient animation). Honest Reviews now carries the client's 10 real reviews (2026-12-03): name, profession, photo; no stars (none supplied); Kannada and Telugu shown in the original; Dr. Darshan Kumar's zero-sugar sentence kept word for word (user's call: a customer's words, not a Home claim). Timeless Taste uses our own photos until he sends originals. Remove ISO certified and FAQ (client). Offers must work at checkout: free delivery on ₹999+ India-wide, ENNEGAYI free premix on ₹499+, HEALTHY created in admin. Fonts: Lora and a signature script (client-pinned by his mockup; Lora overrides the overused-font warning for that reason).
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


### Honest Reviews section: Letters on a Rail (decision round reviews-all, 2026-12-03)

THESIS: Ten real customers' words as rice-paper letters laid side by side on the green wall, one tidy row the visitor slides through. Chosen by the user over the faces, wall, garland, rangoli and guest-register hands; the client found the guest register "a little bit too much", so this one stays plain and neat.
OWN-WORLD: Deep wall #0C2611; rice-paper cards #FBF8F1 at 14px radius with a soft offset shadow; marigold opening quote; review in Lora italic (Noto Serif Kannada/Telugu upright for those languages); a hairline over the foot where the round photo, name (Lora semibold) and profession (Figtree, muted ink) sit. Marigold round arrows; progress pills in marigold on the wall.
STORY: The visitor sees real named people (doctors, a professor, a CEO, students, a homemaker) and slides through their words, opening a long one with Read more, then shops.
FIRST VIEWPORT: Heading "Honest Reviews / by our beloved customers" left, two marigold arrows right on the same line; below, a row of equal cards from the content edge bleeding off the right edge, the fourth cut to show more; pills under the row. Phones: one card about 85% wide, swipe, arrows and pills under the row.
Signature interaction: scroll-snap rail driven by arrows, pills, swipe and keys; Read more opens the full letter in place. No autoplay.
FORM: Letters on a Rail, position 3 of 6 in round reviews-all, seed: none (unavailable)
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
