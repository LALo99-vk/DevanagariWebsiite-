---
version: 1
slug: "src-pages-cart-tsx"
primary_target: "src/pages/Cart.tsx"
related_targets: []
---

Scope: /cart (src/pages/Cart.tsx, whole page: filled, empty and signed-out states). Visitor mode: Operate (review the basket, adjust, go to checkout). Checkout itself stays in src/components/CheckoutModal.tsx.

Audience: Davangere families who just added packs on Shop. The user's feedback (2026-11-29): the old dark emerald cart "looks not full and dull"; move it into the Festival Doorway look of Home and Shop. Fill it with free-delivery progress, offers you can unlock, and the other packs to add. Must not feel busy or salesy: Checkout stays the obvious next step.
Proof/content: real cart rows from CartContext (optimistic quantities); pack cutouts from src/data/packs; prices from the products table; the three offers as set in server/app.js (free delivery from ₹999 judged before discounts, ENNEGAYI free premix from ₹499, HEALTHY 10% from ₹799). No new claims.
Constraints: keep the CheckoutModal hand-off and the signed-out and empty states; no ambient motion; Shop's add-to-cart behaviour.
History: decision round cart (2026-11-29): Basket and Shelf chosen over Marigold Milestones (the roll) and The Threshold; then steered onto the green wall instead of the sketch's rice-white ground. Sketch: .impeccable/mocks/decision/cart-shelf.html.

## Direction contract

THESIS: The cart is a shop counter: your basket, the shelf behind it, and the bill in the shopkeeper's green. It refuses the empty dark page with a lone row and a floating summary box.

OWN-WORLD: The Shop's deep green wall (#0C2611) as the page ground (user steer 2026-11-29: no white page), raised wall (#12331A) with a 15% paper hairline for the bill panel and pack wells (each pack lit by its own colour, as on Shop), paper (#F5EFE2) text, sand (#D4B27C) shelf with a darker ledge and sand for the heading's italic word, marigold (#E39B2D) for the one Checkout action, the progress bar and unlocked offers. Lora for headings, names and money; Figtree for labels and controls. Pill steppers and buttons, 10-14px panels, coupon codes in dashed-outline letter-spaced caps like the Shop stubs.

STORY: The shopper sees what is in the basket and what it costs, sees how far they are from free delivery and each offer in plain words, can add another pack from the shelf without leaving, then checks out.

FIRST VIEWPORT: White nav. Left 1fr column: "Your basket" (Lora 46px, "basket" sand italic) and pack count; basket rows (96px pack well, Lora name, size and each-price, pill stepper, Lora line total, remove); free-delivery line plus leaf bar; sand "From the shelf" strip of packs not in the basket, each with + Add. Right 420px sticky green bill: items, delivery, Lora total, the two offers each "unlocked" or "add ₹X", marigold "Go to checkout · ₹total". Mobile: basket, delivery, bill, shelf, with a sticky bottom checkout bar.
Signature interaction: the progress bar and offer rows move the instant a quantity changes or a shelf pack is added (optimistic); an offer crossing its line flips to marigold "Unlocked" with its tick. Motion: bar width and state colour ease 300ms, nothing else moves.

FORM: Basket and Shelf, position 7 of 7 on the ordered list, seed:e4ae5c18e8c46271

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
