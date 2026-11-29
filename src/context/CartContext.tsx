import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { cartService, CartItem } from "../services/supabase";

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  /** True only while the cart is first loaded for a user, not on every change. */
  loading: boolean;
  addItem: (
    productData: {
      id: string;
      name: string;
      weight: number;
      price: number;
      description?: string;
      image_url?: string;
    },
    quantity?: number
  ) => Promise<void>;
  updateQty: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

/**
 * Cart changes are optimistic: the screen updates the moment the shopper taps,
 * and the database is told in the background. If the save fails, the cart is
 * reloaded from the database so the screen goes back to the truth, and the
 * error is passed on so the page can say so.
 */
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Quantity saves, one queue per cart item. Tapping + five times quickly
  // should not send five racing requests that can land out of order: while a
  // save is running, later taps only update `pendingQty`, and when the save
  // finishes the latest wanted number is sent (once).
  const pendingQty = useRef(new Map<string, number>());
  const saving = useRef(new Set<string>());
  const removed = useRef(new Set<string>());

  /** Load the cart from the database. Only the first load shows the spinner. */
  const loadCart = async (showSpinner: boolean) => {
    if (!user) {
      setItems([]);
      return;
    }

    if (showSpinner) setLoading(true);
    try {
      setItems(await cartService.getCartItems(user.id));
    } catch (error) {
      console.error("Error fetching cart items:", error);
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  const refreshCart = () => loadCart(false);

  useEffect(() => {
    loadCart(true);
  }, [user]);

  const saveQty = async (cartItemId: string) => {
    if (saving.current.has(cartItemId)) return; // the running save will pick it up
    saving.current.add(cartItemId);
    try {
      while (pendingQty.current.has(cartItemId)) {
        const quantity = pendingQty.current.get(cartItemId)!;
        pendingQty.current.delete(cartItemId);
        await cartService.updateCartItemQuantity(cartItemId, quantity);
      }
    } catch (error) {
      pendingQty.current.delete(cartItemId);
      // the item was removed while a save was running: nothing to report
      if (removed.current.has(cartItemId)) return;
      await refreshCart();
      throw error;
    } finally {
      saving.current.delete(cartItemId);
    }
  };

  const updateQty = async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(cartItemId);
      return;
    }

    setItems((prev) =>
      prev.map((i) => (i.id === cartItemId ? { ...i, quantity } : i))
    );
    pendingQty.current.set(cartItemId, quantity);
    await saveQty(cartItemId);
  };

  const removeItem = async (cartItemId: string) => {
    removed.current.add(cartItemId);
    pendingQty.current.delete(cartItemId);
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
    try {
      await cartService.removeFromCart(cartItemId);
    } catch (error) {
      console.error("Error removing cart item:", error);
      removed.current.delete(cartItemId);
      await refreshCart();
      throw error;
    }
  };

  const addItem = async (
    productData: {
      id: string; // product_id
      name: string;
      weight: number;
      price: number;
      description?: string;
      image_url?: string;
    },
    quantity: number = 1
  ) => {
    if (!user) throw new Error("User must be logged in to add items to cart");

    const existing = items.find((i) => i.product_id === productData.id);
    if (existing) {
      await updateQty(existing.id, existing.quantity + quantity);
      return;
    }

    // a new row needs its id from the database, so wait for it, then reload quietly
    await cartService.addToCart(user.id, productData, quantity);
    await refreshCart();
  };

  const clearCart = async () => {
    if (!user) return;

    try {
      await cartService.clearCart(user.id);
      await refreshCart();
    } catch (error) {
      console.error("Error clearing cart:", error);
      throw error;
    }
  };

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.product?.price || 0) * item.quantity,
        0
      ),
    [items]
  );

  const value: CartContextValue = useMemo(
    () => ({
      items,
      totalItems,
      totalPrice,
      loading,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      refreshCart,
    }),
    [items, totalItems, totalPrice, loading]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
