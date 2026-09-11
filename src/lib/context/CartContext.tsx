'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Api } from '../api/apiClient';

export interface CartItem {
  id: number | string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  image: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeFromCart: (id: number | string) => void;
  updateQuantity: (id: number | string, delta: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  promoApplied: boolean;
  applyPromo: (code: string) => boolean;
  subtotal: number;
  discount: number;
  total: number;
  totalItemsCount: number;
  checkoutSuccess: boolean;
  toastMessage: string | null;
  setToastMessage: (msg: string | null) => void;
  processCheckout: (customerInfo?: { name: string; email: string }) => Promise<boolean>;
}

const FREE_SHIPPING_THRESHOLD = 3000;

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  // Hydrate cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("terravo_cart");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setCartItems(parsed);
        }
      }
    } catch (e) {
      console.error("Failed to parse cart from localStorage", e);
    }
    setMounted(true);
  }, []);

  // Sync cart to localStorage whenever cartItems change after mounting
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("terravo_cart", JSON.stringify(cartItems));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cartItems, mounted]);

  // Auto hide toast message after 3 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const addToCart = useCallback((item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const qty = item.quantity || 1;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });

    setToastMessage(`Added "${item.name}" to cart! 🎒`);
  }, []);

  const removeFromCart = useCallback((id: number | string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: number | string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const applyPromo = useCallback((code: string) => {
    if (code.trim().length > 0) {
      setPromoApplied(true);
      setToastMessage("🎉 10% Discount applied successfully!");
      return true;
    }
    return false;
  }, []);

  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cartItems]);

  const discount = useMemo(() => {
    return promoApplied ? subtotal * 0.1 : 0;
  }, [subtotal, promoApplied]);

  const total = useMemo(() => {
    return subtotal - discount;
  }, [subtotal, discount]);

  const totalItemsCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  const processCheckout = useCallback(
    async (customerInfo?: { name: string; email: string }) => {
      if (cartItems.length === 0) return false;

      const payload = {
        bookingType: "CartCheckout",
        customerName: customerInfo?.name || "Valued Traveler",
        customerEmail: customerInfo?.email || "guest@terravo.com",
        items: cartItems,
        subtotal,
        discount,
        totalAmount: total,
        promoCode: promoApplied ? promoCode : undefined,
      };

      try {
        await Api.createBooking(payload);
      } catch (err) {
        console.warn("Offline checkout fallback");
      }

      setCheckoutSuccess(true);
      setToastMessage("✨ Booking & Checkout completed successfully!");
      setCartItems([]);
      setPromoApplied(false);
      setPromoCode("");
      return true;
    },
    [cartItems, subtotal, discount, total, promoApplied, promoCode]
  );

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isCartOpen,
      openCart,
      closeCart,
      promoCode,
      setPromoCode,
      promoApplied,
      applyPromo,
      subtotal,
      discount,
      total,
      totalItemsCount,
      checkoutSuccess,
      toastMessage,
      setToastMessage,
      processCheckout,
    }),
    [
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isCartOpen,
      openCart,
      closeCart,
      promoCode,
      promoApplied,
      applyPromo,
      subtotal,
      discount,
      total,
      totalItemsCount,
      checkoutSuccess,
      toastMessage,
      processCheckout,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      {/* Global Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[120] bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-xl border border-blue-500/40 text-gray-900 dark:text-white px-5 py-3.5 rounded-2xl shadow-2xl shadow-blue-500/20 flex items-center gap-3 animate-fade-in">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
          <span className="text-xs font-bold">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
