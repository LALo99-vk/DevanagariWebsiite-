import { useState, useEffect } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
  CheckCircle,
  AlertCircle,
  Check,
  Copy,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { Thorana, RiceLine, FloorKolam } from "../components/doorway/Thorana";
import { PACKS, PACK_ORDER, PRODUCT_LINES, packKeyFor, formatWeight, formatRupees, nameWithoutWeight, backImageOf, largeBackImageOf } from "../data/packs";
import { PackReader } from "../components/doorway/PackReader";
import { NewRibbon } from "../components/doorway/NewRibbon";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { supabase } from "../lib/supabaseClient";
import { checkDatabaseSetup } from "../utils/databaseCheck";
import {
  checkDatabaseStatus,
  getDatabaseSetupInstructions,
  DatabaseStatus,
} from "../utils/databaseSetupHelper";
import "../utils/verifyDatabase"; // Import verification utility
import firstPageFlipkart from "../assets/shop/First page Flipkart.png";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  weight: number;
  created_at: string;
  images?: { url?: string; side?: string; size?: string }[] | null;
}

const Shop = () => {
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [databaseStatus, setDatabaseStatus] = useState<DatabaseStatus | null>(
    null
  );
  const { addItem } = useCart();
  const { user, loginWithGoogle } = useAuth();
  const { showError, showWarning, showNotification } = useNotification();
  const location = useLocation();

  // Home links straight to a pack (/shop#health-500): scroll to it once the cards exist.
  useEffect(() => {
    if (loading || !location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    el?.scrollIntoView({ block: "start" });
  }, [loading, location.hash]);

  useEffect(() => {
    const initializeShop = async () => {
      try {
        // Check database setup (with timeout to prevent hanging)
        const setupPromise = checkDatabaseSetup();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Database check timeout")), 10000)
        );

        await Promise.race([setupPromise, timeoutPromise]);

        // Check database status for better error handling
        const status = await checkDatabaseStatus();
        setDatabaseStatus(status);

        // Fetch products from database
        await fetchProducts();

        console.log("Shop initialized with database status:", status);
      } catch (error) {
        console.error("Error initializing shop:", error);
        setDatabaseStatus({
          isConnected: false,
          tablesExist: false,
          missingTables: [],
          error: error instanceof Error ? error.message : "Unknown error",
        });
      } finally {
        setLoading(false);
      }
    };

    initializeShop();
  }, []);

  const fetchProducts = async () => {
    try {
      console.log("🛍️ Fetching products from database...");
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching products:", error);
        throw error;
      }

      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    }
  };

  const handleAddToCart = async (product: Product, quantity: number = 1) => {
    if (!user) {
      showNotification({
        type: "info",
        title: "Sign in to add items to your cart",
        message: "Sign in with your Google account to keep your cart and check out.",
        duration: 9000,
        action: {
          label: "Sign in with Google",
          onClick: () => {
            loginWithGoogle().catch(() =>
              showError("Sign-in failed", "Please try again in a moment.")
            );
          },
        },
      });
      return;
    }

    const productKey = `product-${product.id}`;
    setAddingToCart(productKey);

    try {
      console.log("🛒 Shop: Adding to cart:", {
        product,
        quantity,
        userId: user.id,
      });

      // Add the product to cart
      await addItem(product, quantity);

      // Show success feedback
      setShowSuccess(productKey);
      setTimeout(() => setShowSuccess(null), 3000);
    } catch (error) {
      console.error("❌ Shop: Error adding to cart:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Show more specific error messages
      if (errorMessage.includes("Database tables not found")) {
        showError(
          "Database Setup Required",
          `${errorMessage}\n\nPlease follow the setup instructions to create the required database tables.`
        );
      } else if (errorMessage.includes("User must be logged in")) {
        showWarning(
          "Sign In Required",
          "Please sign in to add items to your cart"
        );
      } else {
        showError(
          "Add to Cart Failed",
          `Failed to add item to cart: ${errorMessage}\n\nPlease check the console for more details.`
        );
      }
    } finally {
      setAddingToCart(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-door-wall pt-16 md:pt-24 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-door-sand/25 border-t-door-sand"></div>
          <p className="font-lora text-[16px] text-door-paper">Loading products…</p>
        </div>
      </div>
    );
  }

  // Show database setup error if needed
  if (
    databaseStatus &&
    (!databaseStatus.isConnected || !databaseStatus.tablesExist)
  ) {
    return (
      <div className="bg-emerald-950 pt-16 md:pt-24 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="panel p-8">
            <div className="flex items-center mb-4">
              <AlertCircle className="text-rose-300 mr-3" size={24} />
              <h2 className="font-display text-2xl text-cream">
                Database Setup Required
              </h2>
            </div>
            <div className="text-mist whitespace-pre-line text-sm leading-relaxed">
              {getDatabaseSetupInstructions(databaseStatus)}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://supabase.com/dashboard/project/yclgaxigalixrimuixgo/sql"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                🚀 Setup Database Now
              </a>
              <button
                onClick={() => window.location.reload()}
                className="btn-outline-gold"
              >
                Refresh Page
              </button>
              <button
                onClick={() => {
                  console.log("Verifying database setup...");
                  (window as any).verifyDatabaseSetup?.();
                }}
                className="btn-outline-gold"
              >
                Verify Setup
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sortedProducts = [...products].sort((a, b) => {
    const ka = packKeyFor(a);
    const kb = packKeyFor(b);
    const ia = ka ? PACK_ORDER.indexOf(ka) : PACK_ORDER.length;
    const ib = kb ? PACK_ORDER.indexOf(kb) : PACK_ORDER.length;
    return ia - ib || (a.weight || 0) - (b.weight || 0);
  });

  return (
    <div className="bg-door-wall font-lora text-door-paper">
      {/* ───────── The range, each pack on its own threshold ───────── */}
      <section className="relative pt-16 md:pt-24">
        <Thorana size="short" className="absolute inset-x-0 top-16 md:top-24" />
        <div className="mx-auto max-w-[90rem] px-5 pb-20 pt-32 sm:px-8 sm:pt-36 lg:px-14">
          <h1 className="sr-only">Shop Devanagari products</h1>
          {sortedProducts.length > 0 ? (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  isAdding={addingToCart === `product-${product.id}`}
                  showSuccess={showSuccess === `product-${product.id}`}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-md border border-door-paper/20 px-6 py-16 text-center">
              <p className="text-2xl text-door-paper">No products available at the moment.</p>
              <p className="mt-3 font-sans text-door-paper/80">
                Products will appear here once they are added through the admin panel.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ───────── Free delivery, set on the courtyard floor ───────── */}
      <section className="bg-door-sand text-door-ink" aria-labelledby="delivery-heading">
        <RiceLine />
        <div className="mx-auto max-w-[90rem] px-5 pb-20 pt-14 sm:px-8 lg:px-14 lg:pb-24">
          <h2 id="delivery-heading" className="mx-auto w-fit">
            <span className="block text-[26px] sm:text-[34px]">Avail your</span>
            <span className="block pl-[0.6em] font-italiana text-[64px] leading-[0.95] sm:text-[112px] lg:text-[136px]">
              Free Delivery<span className="ml-1 align-top text-[0.4em] leading-none">*</span>
            </span>
            <span className="mt-3 block text-right text-[30px] sm:mt-5 sm:text-[42px]">Now</span>
          </h2>
        </div>
      </section>

      {/* ───────── Offers and Coupons ───────── */}
      <section className="bg-door-wall" aria-labelledby="offers-heading">
        <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
          <h2
            id="offers-heading"
            className="text-center font-italiana text-[48px] leading-none text-door-sand sm:text-[68px]"
          >
            Offers and Coupons
          </h2>
          <ul className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3 lg:mt-14">
            <Coupon code="HEALTHY">
              Use “HEALTHY” at checkout for instant 10 percent off on a minimum bill of ₹799
            </Coupon>
            <Coupon code="ENNEGAYI">
              Use “ENNEGAYI” at checkout to get a free Ennegayi Premix on purchasing worth ₹499
            </Coupon>
            <Coupon>Avail Free Delivery across India on an order value above ₹999</Coupon>
          </ul>
          <div className="mt-10 flex flex-col gap-4 font-sans text-[14px] text-door-paper/85 md:flex-row md:items-start md:justify-between">
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {["No refunds!", "Questions? Reach out to us", "Made from 100% natural ingredients"].map((text) => (
                <li key={text} className="flex items-center gap-2">
                  <CheckCircle className="shrink-0 text-door-marigold" size={16} strokeWidth={1.8} />
                  {text}
                </li>
              ))}
            </ul>
            <p>*Only applicable to limited pin codes</p>
          </div>
        </div>
      </section>
    </div>
  );
};

/** A coupon stub: notched ticket, perforation, and a button that copies the code. */
const Coupon = ({ code, children }: { code?: string; children: React.ReactNode }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the code stays visible to type */
    }
  };
  return (
    <li className="coupon flex flex-col bg-door-sage text-door-ink [--stub:56px] sm:[--stub:76px]">
      <div className="flex-1 px-5 pb-4 pt-5 sm:px-7 sm:pb-6 sm:pt-7">
        <p className="text-[16px] leading-[1.5] sm:text-[19px]">{children}</p>
      </div>
      <div className="flex h-[var(--stub)] items-center justify-between gap-3 border-t-2 border-dashed border-door-ink/35 px-5 sm:gap-4 sm:px-7">
        {code ? (
          <>
            <span className="rounded border border-dashed border-door-ink/60 px-2.5 py-1 text-[14px] font-semibold tracking-[0.14em] sm:px-3 sm:py-1.5 sm:text-[17px]">
              {code}
            </span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-full bg-door-ink px-3.5 py-1.5 font-sans text-[13px] font-semibold text-door-rice sm:gap-2 sm:px-4 sm:py-2 sm:text-[14px] transition-colors hover:bg-door-wall-2 focus-visible:outline-door-ink"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Copied" : "Copy code"}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? `${code} copied` : ""}</span>
          </>
        ) : (
          <span className="font-sans text-[13px] font-semibold sm:text-[14px]">No code needed</span>
        )}
      </div>
    </li>
  );
};

// Product Card Component
interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity?: number) => void;
  isAdding: boolean;
  showSuccess: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  isAdding,
  showSuccess,
}) => {
  const [quantity, setQuantity] = useState(1);
  const key = packKeyFor(product);
  const pack = key ? PACKS[key] : null;
  // The admin-managed image (products.image_url) leads; the bundled pack cutout covers a missing one.
  const dbImage = /^https?:\/\//i.test(product.image_url || "") ? product.image_url : null;
  const image = dbImage || pack?.image || firstPageFlipkart;
  const back = backImageOf(product.images) || pack?.back || null;
  const backLarge = largeBackImageOf(product.images) || back;
  const [showBack, setShowBack] = useState(false);
  const [reading, setReading] = useState(false);
  const label = `${product.name} ${formatWeight(product.weight)}`;
  const outOfStock = product.stock === 0;

  const incrementQuantity = () => setQuantity((prev) => Math.min(prev + 1, Math.max(1, product.stock || 1)));
  const decrementQuantity = () => setQuantity((prev) => Math.max(1, prev - 1));

  const accent = pack?.accent || "#D4B27C";
  const shortName = nameWithoutWeight(product.name).replace(/^Devanagari\s+/i, "");
  const line = pack ? PRODUCT_LINES[pack.line] : null;

  return (
    <li
      id={key || undefined}
      className="group flex scroll-mt-28 flex-col overflow-hidden rounded-lg border border-door-paper/15 bg-door-wall-2 transition-[border-color,box-shadow] duration-300 hover:border-door-paper/35 hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,0.7)]"
    >
      {/* the pack on its kolam, lit by its own colour against the wall */}
      <div className="relative aspect-[4/4.2] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-80 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(62% 56% at 50% 56%, ${accent}80 0%, ${accent}2e 44%, transparent 74%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[24%] border-t border-white/30"
          style={{ background: "linear-gradient(180deg, #DEC590 0%, #D4B27C 38%, #C29A60 100%)" }}
        />
        {/* the kolam the pack stands on, and its contact shadow */}
        <FloorKolam className="absolute bottom-[3%] left-1/2 w-[82%] -translate-x-1/2 opacity-90" />
        <span
          aria-hidden="true"
          className="absolute bottom-[11.5%] left-1/2 h-[5%] w-[40%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(60,38,10,0.45),transparent)]"
        />
        <button
          type="button"
          onClick={() => setReading(true)}
          aria-label={`Enlarge ${label}, ${showBack ? "back" : "front"} of pack`}
          className="absolute bottom-[13%] left-1/2 h-[64%] w-[56%] -translate-x-1/2 cursor-zoom-in rounded-sm focus-visible:outline-door-rice"
        >
          <img
            src={image}
            alt=""
            className={`absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_10px_8px_rgba(40,25,5,0.45)] transition-[opacity,transform] duration-300 ease-out motion-safe:group-hover:-translate-y-1.5 ${
              showBack ? "opacity-0" : "opacity-100"
            }`}
            onError={(e) => {
              const fallback = pack?.image || firstPageFlipkart;
              if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
            }}
          />
          {back && (
            <img
              src={back}
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_10px_8px_rgba(40,25,5,0.45)] transition-[opacity,transform] duration-300 ease-out motion-safe:group-hover:-translate-y-1.5 ${
                showBack ? "opacity-100" : "opacity-0"
              }`}
              onError={(e) => {
                if (pack?.back && e.currentTarget.src !== pack.back) e.currentTarget.src = pack.back;
              }}
            />
          )}
        </button>
        {back && (
          <div role="group" aria-label="Pack view" className="absolute right-3.5 top-3.5 flex flex-col gap-2">
            {[
              { side: "Front", src: image, active: !showBack },
              { side: "Back", src: back, active: showBack },
            ].map((t) => (
              <button
                key={t.side}
                type="button"
                aria-pressed={t.active}
                aria-label={`Show the ${t.side.toLowerCase()} of the pack`}
                onClick={() => setShowBack(t.side === "Back")}
                className={`h-12 w-10 rounded-[5px] bg-door-rice/95 p-1 transition-[box-shadow,opacity] duration-200 focus-visible:outline-door-rice ${
                  t.active ? "opacity-100 ring-2 ring-door-rice ring-offset-2 ring-offset-door-wall-2" : "opacity-60 hover:opacity-100"
                }`}
              >
                <img src={t.src} alt="" loading="lazy" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        )}
        <PackReader
          open={reading}
          onClose={() => setReading(false)}
          title={`${nameWithoutWeight(product.name)} ${formatWeight(product.weight)}`}
          sides={[
            { label: "Front", src: image },
            ...(backLarge ? [{ label: "Back", src: backLarge }] : []),
          ]}
          index={showBack && backLarge ? 1 : 0}
          onIndexChange={(i) => setShowBack(i === 1)}
          details={
            <div className="font-lora">
              <p className="text-[22px]">{shortName}</p>
              <p className="mt-1 font-sans text-[14px] text-door-paper/70">
                {product.weight ? `${formatWeight(product.weight)} pack · ` : ""}MRP {formatRupees(product.price)}
              </p>
              {line && (
                <>
                  <ul className="mt-6 space-y-2.5">
                    {line.promises.map((promise) => (
                      <li key={promise} className="flex items-center gap-2.5 font-sans text-[15px]">
                        <Check size={16} strokeWidth={2.4} className="shrink-0 text-door-marigold" />
                        {promise}
                      </li>
                    ))}
                  </ul>
                  <h4 className="mt-7 font-sans text-[13px] font-semibold text-door-sand">Ingredients</h4>
                  <p className="mt-2 text-[17px] leading-[1.7] text-door-paper/90">{line.ingredients.join(" · ")}</p>
                </>
              )}
              {pack && (
                <figure className="mt-8 flex items-center gap-4">
                  <img
                    src={pack.qr}
                    alt={`QR code for ${shortName} ${formatWeight(product.weight)}`}
                    width={164}
                    height={164}
                    className="h-[116px] w-[116px] rounded-[6px] bg-white p-2 [image-rendering:pixelated]"
                  />
                  <figcaption className="font-sans text-[14px] leading-snug text-door-paper/80">Scan to know about product</figcaption>
                </figure>
              )}
            </div>
          }
        />
        {pack?.isNew && <NewRibbon className="absolute left-5 top-5 text-[12px]" />}
      </div>

      {/* the label */}
      <div className="flex flex-1 flex-col bg-door-rice px-5 pb-5 pt-5 text-door-ink">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[23px] font-semibold leading-tight">{shortName}</h3>
            <p className="mt-1 font-sans text-[14px] text-door-ink/70">
              {product.weight ? `${formatWeight(product.weight)} pack` : "Devanagari"}
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="block font-sans text-[11px] font-semibold tracking-[0.08em] text-door-ink/60">MRP</span>
            <span className="text-[26px] font-semibold leading-none tabular-nums">{formatRupees(product.price)}</span>
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
        <p className={`flex items-center gap-1.5 font-sans text-[13px] ${outOfStock ? "font-semibold text-[#9B2C1F]" : "text-door-leaf"}`}>
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${outOfStock ? "bg-[#9B2C1F]" : "bg-door-leaf"}`} />
          {outOfStock ? "Out of stock" : product.stock <= 10 ? `Only ${product.stock} left` : "In stock"}
        </p>
        <button
          type="button"
          onClick={() => setReading(true)}
          className="font-sans text-[13px] font-semibold text-door-ink underline decoration-door-ink/30 underline-offset-4 hover:decoration-door-ink"
        >
          Ingredients &amp; details
        </button>
        </div>

        <div className="mt-auto flex items-center gap-3 pt-5">
          <div className="flex items-center rounded-full border border-door-ink/25">
            <button
              onClick={decrementQuantity}
              aria-label="Decrease quantity"
              disabled={outOfStock || quantity <= 1}
              className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-door-ink/[0.07] disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="w-7 text-center font-sans text-[15px] font-semibold tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              onClick={incrementQuantity}
              aria-label="Increase quantity"
              disabled={outOfStock}
              className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-door-ink/[0.07] disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={() => onAddToCart(product, quantity)}
            disabled={isAdding || outOfStock}
            className={`inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 font-sans text-[14px] font-semibold transition-colors ${
              showSuccess
                ? "bg-door-leaf text-door-rice"
                : isAdding || outOfStock
                ? "cursor-not-allowed border border-door-ink/15 text-door-ink/55"
                : "bg-door-ink text-door-rice hover:bg-door-wall-2"
            }`}
          >
            {showSuccess ? (
              <>
                <CheckCircle size={16} />
                <span>Added to cart</span>
              </>
            ) : isAdding ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-door-ink/25 border-t-door-ink" />
                <span>Adding…</span>
              </>
            ) : outOfStock ? (
              <span>Out of stock</span>
            ) : (
              <>
                <ShoppingCart size={16} strokeWidth={1.8} />
                <span className="truncate">{quantity > 1 ? `Add ${quantity} · ${formatRupees(product.price * quantity)}` : "Add to cart"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </li>
  );
};

export default Shop;
