import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import placeholderImg from "../assets/shop/ingredients.png";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { supabase } from "../lib/supabaseClient";
import {
  PACKS,
  PACK_ORDER,
  formatRupees,
  formatWeight,
  nameWithoutWeight,
  packKeyFor,
} from "../data/packs";
import CheckoutModal from "../components/CheckoutModal";
import { Thorana } from "../components/doorway/Thorana";
import { NewRibbon } from "../components/doorway/NewRibbon";

// Same rules as the server and the checkout: free delivery on ₹999 of items
// (judged before discounts), and always free to Davangere pin codes.
const FREE_DELIVERY_MINIMUM = 999;
const DELIVERY_CHARGE = 99;

type ShelfProduct = {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  stock: number;
  weight: number;
};

type Offer = { code: string; description: string; minOrder: number };

/** The pack cutout for a product: the admin's image first, then the bundled pack. */
const packImage = (product?: { name?: string; weight?: number; image_url?: string }) => {
  if (product?.image_url && /^https?:\/\//i.test(product.image_url)) return product.image_url;
  const key = product ? packKeyFor(product) : null;
  return key ? PACKS[key].image : placeholderImg;
};

const shortName = (name = "Product") => nameWithoutWeight(name).replace(/^Devanagari\s+/i, "");

/** Products not in the basket yet, in the client's pack order, in stock only. */
function useShelf(inBasket: Set<string>) {
  const [products, setProducts] = useState<ShelfProduct[]>([]);
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select("id, name, description, price, image_url, stock, weight")
      .then(({ data, error }) => {
        if (cancelled || error) return;
        setProducts((data as ShelfProduct[]) || []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo(() => {
    const rank = (p: ShelfProduct) => {
      const key = packKeyFor(p);
      return key ? PACK_ORDER.indexOf(key) : PACK_ORDER.length;
    };
    return products
      .filter((p) => !inBasket.has(p.id) && p.stock !== 0)
      .sort((a, b) => rank(a) - rank(b) || (a.weight || 0) - (b.weight || 0));
  }, [products, inBasket]);
}

/** Active coupons that unlock at an order value (HEALTHY, ENNEGAYI), lowest first. */
function useUnlockableOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("promo_codes")
      .select("code, description, min_order_amount")
      .eq("is_active", true)
      .then(({ data, error }) => {
        if (cancelled || error) return;
        setOffers(
          (data || [])
            .map((p: any) => ({
              code: String(p.code).toUpperCase(),
              description: p.description || "",
              minOrder: Number(p.min_order_amount) || 0,
            }))
            .filter((o) => o.minOrder > 0)
            .sort((a, b) => a.minOrder - b.minOrder)
            .slice(0, 3)
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return offers;
}

// ───────────────────────── pieces ─────────────────────────

const Stepper = ({
  name,
  quantity,
  onChange,
}: {
  name: string;
  quantity: number;
  onChange: (q: number) => void;
}) => (
  <div className="flex w-max items-center rounded-full border border-door-paper/30">
    <button
      type="button"
      onClick={() => onChange(quantity - 1)}
      aria-label={quantity <= 1 ? `Remove ${name}` : `Decrease quantity of ${name}`}
      className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-door-paper/10 focus-visible:outline-door-rice"
    >
      <Minus size={14} />
    </button>
    <span className="w-7 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
      {quantity}
    </span>
    <button
      type="button"
      onClick={() => onChange(quantity + 1)}
      aria-label={`Increase quantity of ${name}`}
      className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-door-paper/10 focus-visible:outline-door-rice"
    >
      <Plus size={14} />
    </button>
  </div>
);

/** How far the basket is from free delivery, as a line of copy and a leaf-green bar. */
const DeliveryProgress = ({ subtotal }: { subtotal: number }) => {
  const remaining = Math.max(0, FREE_DELIVERY_MINIMUM - subtotal);
  const pct = Math.min(100, (subtotal / FREE_DELIVERY_MINIMUM) * 100);
  return (
    <div className="mt-6">
      <p className="flex items-center gap-2 text-[15px] font-semibold" aria-live="polite">
        {remaining > 0 ? (
          <span>
            Add <span className="tabular-nums">{formatRupees(remaining)}</span> more for free delivery anywhere in India
          </span>
        ) : (
          <>
            <Check size={17} strokeWidth={2.6} className="text-door-marigold" />
            <span>Free delivery anywhere in India</span>
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_MINIMUM}
        aria-valuenow={Math.min(subtotal, FREE_DELIVERY_MINIMUM)}
        className="mt-3 h-2 overflow-hidden rounded-full bg-door-paper/15"
      >
        <div
          className="h-full rounded-full bg-door-marigold transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

/** The sand shelf: packs not in the basket, each with + Add. */
const Shelf = ({ products, wide = false }: { products: ShelfProduct[]; wide?: boolean }) => {
  const { addItem } = useCart();
  const { showError } = useNotification();
  const [adding, setAdding] = useState<string | null>(null);

  if (products.length === 0) return null;

  const add = async (p: ShelfProduct) => {
    setAdding(p.id);
    try {
      await addItem(p, 1);
    } catch {
      showError("Couldn't add this pack", "Please try again.");
    } finally {
      setAdding(null);
    }
  };

  return (
    <section aria-labelledby="shelf-heading" className="rounded-[14px] bg-door-sand px-5 pb-5 pt-5 text-door-ink sm:px-6">
      <h2 id="shelf-heading" className="font-lora text-[21px]">
        From the shelf
      </h2>
      <ul
        className={`mt-3 grid gap-x-5 sm:grid-cols-2 ${
          wide && products.length === 4 ? "lg:grid-cols-4" : "xl:grid-cols-3"
        }`}
      >
        {products.map((p) => {
          const size = formatWeight(p.weight);
          const label = `${shortName(p.name)}${size ? ` ${size}` : ""}`;
          const key = packKeyFor(p);
          return (
            <li key={p.id} className="flex items-end gap-6 border-b-[6px] border-[#A88B5F] pb-4 pt-6">
              <div className="relative shrink-0">
                <img
                  src={packImage(p)}
                  alt=""
                  className="h-24 w-[4.5rem] object-contain object-bottom drop-shadow-[0_8px_6px_rgba(60,38,10,0.35)]"
                  onError={(e) => {
                    const fallback = key ? PACKS[key].image : placeholderImg;
                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                  }}
                />
                {key && PACKS[key].isNew && (
                  <span className="absolute -top-4 left-2 z-10 whitespace-nowrap">
                    <NewRibbon className="text-[8px]" />
                  </span>
                )}
              </div>
              <div className="min-w-0 pb-0.5">
                <p className="truncate font-lora text-[17px] font-semibold leading-tight">{shortName(p.name)}</p>
                <p className="mt-0.5 text-[14px] tabular-nums text-door-sand-ink">
                  {size ? `${size} · ` : ""}
                  {formatRupees(p.price)}
                </p>
                <button
                  type="button"
                  onClick={() => add(p)}
                  disabled={adding !== null}
                  aria-label={`Add ${label} to your basket`}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-door-ink px-3.5 py-1.5 text-[13px] font-semibold text-door-rice transition-colors hover:bg-door-wall-2 focus-visible:outline-door-ink disabled:opacity-60"
                >
                  {adding === p.id ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-door-rice/30 border-t-door-rice" />
                      Adding…
                    </>
                  ) : (
                    <>
                      <Plus size={14} strokeWidth={2.4} />
                      Add
                    </>
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/** The page shell: the Shop's short garland across the top of the green wall. */
const CartPage = ({ children }: { children: React.ReactNode }) => (
  <div className="relative bg-door-wall pt-20 md:pt-24 font-sans text-door-paper">
    <Thorana size="short" className="absolute inset-x-0 top-20 md:top-24" />
    {children}
  </div>
);

// Signed-out and empty states: the same heading voice as the full basket
const CartMessage = ({
  title,
  text,
  children,
  below,
}: {
  title: React.ReactNode;
  text: string;
  children: React.ReactNode;
  below?: React.ReactNode;
}) => (
  <CartPage>
    <div className="mx-auto max-w-[90rem] px-5 pb-24 pt-24 sm:px-8 sm:pt-28 lg:px-14">
      <h1 className="font-lora text-[40px] leading-[1.05] sm:text-[46px]">{title}</h1>
      <p className="mt-3 max-w-xl text-[17px] leading-[1.7] text-door-paper/80">{text}</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">{children}</div>
      {below && <div className="mt-12">{below}</div>}
    </div>
  </CartPage>
);

const inkButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-door-marigold px-7 py-3.5 text-[15px] font-bold text-door-ink transition-colors hover:bg-door-marigold-2 focus-visible:outline-door-rice";
const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-door-paper/40 px-7 py-3.5 text-[15px] font-semibold text-door-paper transition-colors hover:border-door-paper hover:bg-door-paper/[0.06] focus-visible:outline-door-rice";

// ───────────────────────── page ─────────────────────────

const Cart = () => {
  const { items: cartItems, updateQty, removeItem, totalItems, totalPrice, loading } = useCart();
  const { user, loginWithGoogle } = useAuth();
  const { showError } = useNotification();
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const inBasket = useMemo(() => new Set(cartItems.map((i) => i.product_id)), [cartItems]);
  const shelf = useShelf(inBasket);
  const offers = useUnlockableOffers();

  // On phones a checkout bar sits at the bottom until the bill's own button scrolls into view.
  const billButton = useRef<HTMLButtonElement>(null);
  const [billButtonBelow, setBillButtonBelow] = useState(true);
  useEffect(() => {
    const el = billButton.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setBillButtonBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [cartItems.length > 0, loading]);

  const changeQty = async (itemId: string, quantity: number) => {
    try {
      await updateQty(itemId, quantity);
    } catch (error) {
      console.error("Error updating quantity:", error);
      showError("Couldn't update quantity", "Please try again.");
    }
  };

  const remove = async (itemId: string) => {
    try {
      await removeItem(itemId);
    } catch {
      showError("Couldn't remove item", "Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-door-wall pt-20 md:pt-24">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-door-sand/25 border-t-door-sand" />
          <p className="font-lora text-[16px] text-door-paper">Loading your basket…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <CartMessage
        title={
          <>
            Sign in to see your <em className="text-door-sand">basket</em>
          </>
        }
        text="Sign in with your Google account to keep your basket and check out.">
        <button
          onClick={() => loginWithGoogle().catch(() => showError("Sign-in failed", "Please try again in a moment."))}
          className={inkButton}
        >
          Sign in with Google
        </button>
        <Link to="/shop" className={outlineButton}>
          <ArrowLeft size={17} />
          Continue shopping
        </Link>
      </CartMessage>
    );
  }

  if (cartItems.length === 0) {
    return (
      <CartMessage
        title={
          <>
            Your <em className="text-door-sand">basket</em> is empty
          </>
        }
        text="Add a pack from the shelf below, or browse the shop."
        below={<Shelf products={shelf} wide />}
      >
        <Link to="/shop" className={inkButton}>
          Go to the shop
          <ArrowRight size={17} />
        </Link>
      </CartMessage>
    );
  }

  const delivery = totalPrice >= FREE_DELIVERY_MINIMUM ? 0 : DELIVERY_CHARGE;
  const unlockedCount = offers.filter((o) => totalPrice >= o.minOrder).length;
  const total = totalPrice + delivery;
  const openCheckout = () => setShowCheckoutModal(true);

  return (
    <CartPage>
      <div className="mx-auto grid max-w-[90rem] items-start gap-10 px-5 pb-24 pt-24 sm:px-8 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_26.25rem] lg:gap-12 lg:px-14">
        {/* The basket */}
        <div className="lg:col-start-1">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-lora text-[40px] leading-[1.05] sm:text-[46px]">
                Your <em className="text-door-sand">basket</em>
              </h1>
              <p className="mt-2 text-[15px] tabular-nums text-door-paper/70">
                {totalItems} {totalItems === 1 ? "pack" : "packs"}
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-[15px] font-semibold underline decoration-door-paper/35 underline-offset-[6px] hover:decoration-door-paper focus-visible:outline-door-rice"
            >
              <ArrowLeft size={16} />
              Continue shopping
            </Link>
          </div>

          <ul className="mt-7 border-t border-door-paper/15">
            {cartItems.map((item) => {
              const price = item.product?.price || 0;
              const name = shortName(item.product?.name);
              const size = formatWeight(item.product?.weight);
              const label = `${name}${size ? ` ${size}` : ""}`;
              const key = item.product ? packKeyFor(item.product) : null;
              const accent = key ? PACKS[key].accent : "#D4B27C";
              return (
                <li
                  key={item.id}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-4 border-b border-door-paper/15 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto_auto_auto] sm:gap-x-6"
                >
                  <div className="relative aspect-square overflow-hidden rounded-[10px] border border-door-paper/10 bg-door-wall-2">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(62% 56% at 50% 56%, ${accent}80 0%, ${accent}2e 44%, transparent 74%)`,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[22%] border-t border-white/25"
                      style={{ background: "linear-gradient(180deg, #DEC590 0%, #D4B27C 38%, #C29A60 100%)" }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[14%] left-1/2 h-[7%] w-[52%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(60,38,10,0.5),transparent)]"
                    />
                    <img
                      src={packImage(item.product)}
                      alt=""
                      className="absolute bottom-[16%] left-1/2 h-[72%] w-[70%] -translate-x-1/2 object-contain object-bottom drop-shadow-[0_6px_5px_rgba(40,25,5,0.45)]"
                      onError={(e) => {
                        const fallback = key ? PACKS[key].image : placeholderImg;
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-lora text-[20px] font-semibold leading-tight sm:text-[24px]">{name}</h2>
                    <p className="mt-1 text-[15px] tabular-nums text-door-paper/70">
                      {size ? `${size} pack · ` : ""}
                      {formatRupees(price)} each
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-3 sm:justify-end sm:gap-6">
                    <Stepper name={label} quantity={item.quantity} onChange={(q) => changeQty(item.id, q)} />
                    <p className="ml-auto min-w-[5rem] text-right font-lora text-[24px] font-semibold tabular-nums sm:ml-0 sm:text-[26px]">
                      {formatRupees(price * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label={`Remove ${label} from your basket`}
                      title="Remove"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-door-paper/60 transition-colors hover:bg-[#F0A08C]/10 hover:text-[#F0A08C] focus-visible:outline-door-rice"
                    >
                      <Trash2 size={18} strokeWidth={1.7} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <DeliveryProgress subtotal={totalPrice} />
        </div>

        {/* The bill (beside the basket on large screens, under it on phones) */}
        <aside
          aria-labelledby="bill-heading"
          className="rounded-[14px] border border-door-paper/15 bg-door-wall-2 p-7 text-door-rice sm:p-8 lg:sticky lg:top-32 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <h2 id="bill-heading" className="font-lora text-[28px]">
            Your bill
          </h2>
          <dl className="mt-5 text-[16px] tabular-nums">
            <div className="flex justify-between py-2">
              <dt className="text-door-paper/85">Items ({totalItems})</dt>
              <dd>{formatRupees(totalPrice)}</dd>
            </div>
            <div className="py-2">
              <div className="flex justify-between">
                <dt className="text-door-paper/85">Delivery</dt>
                <dd>{delivery === 0 ? "Free" : formatRupees(delivery)}</dd>
              </div>
              {delivery > 0 && (
                <p className="mt-1 text-[13px] text-door-paper/65">Free for Davangere pin codes, checked at checkout</p>
              )}
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t border-door-paper/20 pt-4">
              <dt className="font-lora text-[22px]">Total</dt>
              <dd className="font-lora text-[32px] font-semibold">{formatRupees(total)}</dd>
            </div>
          </dl>

          {offers.length > 0 && (
            <>
              <ul className="mt-6 border-t border-door-paper/15" aria-label="Offers for this basket">
                {offers.map((offer) => {
                  const unlocked = totalPrice >= offer.minOrder;
                  return (
                    <li key={offer.code} className="border-b border-door-paper/15 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`rounded border border-dashed px-2 py-0.5 text-[13px] font-bold tracking-[0.12em] transition-colors duration-300 motion-reduce:transition-none ${
                            unlocked ? "border-door-marigold text-door-marigold-2" : "border-door-sand/60 text-door-sand"
                          }`}
                        >
                          {offer.code}
                        </span>
                        <span className="flex items-center gap-1.5 text-[13px] font-semibold tabular-nums">
                          {unlocked ? (
                            <span className="flex items-center gap-1.5 text-door-marigold-2">
                              <Check size={15} strokeWidth={2.6} />
                              Unlocked
                            </span>
                          ) : (
                            <span className="text-door-paper/80">Add {formatRupees(offer.minOrder - totalPrice)}</span>
                          )}
                        </span>
                      </div>
                      {offer.description && (
                        <p className="mt-1.5 text-[13px] leading-snug text-door-paper/75">{offer.description}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
              {unlockedCount > 0 && (
                <p className="mt-3 text-[13px] text-door-paper/80">
                  {unlockedCount > 1 ? "One coupon per order: choose one at checkout." : "Apply it at checkout."}
                </p>
              )}
            </>
          )}

          <button
            ref={billButton}
            type="button"
            onClick={openCheckout}
            className="group mt-7 flex w-full items-center justify-center gap-2.5 rounded-full bg-door-marigold px-6 py-4 text-[16px] font-bold text-door-ink transition-colors hover:bg-door-marigold-2 focus-visible:outline-door-rice"
          >
            Go to checkout · <span className="tabular-nums">{formatRupees(total)}</span>
            <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
          </button>
          <p className="mt-3.5 flex items-center justify-center gap-2 text-[13px] text-door-paper/70">
            <ShieldCheck size={15} strokeWidth={1.8} className="text-door-sand" />
            Secure payment · coupons are applied at checkout
          </p>
        </aside>

        {/* The shelf */}
        {shelf.length > 0 && (
          <div className="lg:col-start-1">
            <Shelf products={shelf} />
          </div>
        )}
      </div>

      {/* Phones: a checkout bar until the bill's own button is on screen */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-door-paper/15 bg-door-wall-2 px-5 py-3 text-door-paper transition-transform duration-300 lg:hidden ${
          billButtonBelow ? "translate-y-0" : "pointer-events-none translate-y-full"
        }`}
        aria-hidden={!billButtonBelow}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <p className="text-[12px] text-door-paper/70">Total</p>
            <p className="font-lora text-[22px] font-semibold leading-none tabular-nums">{formatRupees(total)}</p>
          </div>
          <button
            type="button"
            onClick={openCheckout}
            tabIndex={billButtonBelow ? 0 : -1}
            className="inline-flex items-center gap-2 rounded-full bg-door-marigold px-5 py-3 text-[15px] font-bold text-door-ink hover:bg-door-marigold-2 focus-visible:outline-door-rice"
          >
            Go to checkout
            <ArrowRight size={17} />
          </button>
        </div>
      </div>

      <CheckoutModal isOpen={showCheckoutModal} onClose={() => setShowCheckoutModal(false)} />
    </CartPage>
  );
};

export default Cart;
