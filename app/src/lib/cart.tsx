import * as WebBrowser from 'expo-web-browser';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { api } from './api';
import { isDemo } from './config';
import { storage } from './storage';
import type { Cart } from './types';

const CART_ID_KEY = 'shopify.cartId';

type CartContextValue = {
  cart: Cart | null;
  /** True while a cart request is running; buttons should be disabled. */
  busy: boolean;
  addToCart(variantId: string, quantity?: number): Promise<boolean>;
  setQuantity(lineId: string, quantity: number): Promise<void>;
  removeLine(lineId: string): Promise<void>;
  refresh(): Promise<void>;
  checkout(): Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

function showError(e: unknown) {
  Alert.alert('No se pudo actualizar el carrito', e instanceof Error ? e.message : String(e));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState(false);
  const cartRef = useRef<Cart | null>(null);
  cartRef.current = cart;

  const saveCart = useCallback(async (next: Cart | null) => {
    setCart(next);
    if (isDemo) return;
    if (next) await storage.setItem(CART_ID_KEY, next.id);
    else await storage.removeItem(CART_ID_KEY);
  }, []);

  const refresh = useCallback(async () => {
    const id = isDemo ? cartRef.current?.id : await storage.getItem(CART_ID_KEY);
    if (!id) return;
    try {
      // Shopify returns null for carts that expired or were already paid.
      await saveCart(await api.getCart(id));
    } catch {
      // Offline or Shopify unavailable: keep what we have and try again later.
    }
  }, [saveCart]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = useCallback(async (action: () => Promise<Cart>) => {
    setBusy(true);
    try {
      await saveCart(await action());
      return true;
    } catch (e) {
      showError(e);
      return false;
    } finally {
      setBusy(false);
    }
  }, [saveCart]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      busy,
      addToCart: (variantId, quantity = 1) => {
        const lines = [{ merchandiseId: variantId, quantity }];
        const current = cartRef.current;
        return run(() => (current ? api.addLines(current.id, lines) : api.createCart(lines)));
      },
      setQuantity: async (lineId, quantity) => {
        const current = cartRef.current;
        if (!current) return;
        await run(() =>
          quantity > 0 ? api.updateLines(current.id, [{ id: lineId, quantity }]) : api.removeLines(current.id, [lineId]),
        );
      },
      removeLine: async (lineId) => {
        const current = cartRef.current;
        if (!current) return;
        await run(() => api.removeLines(current.id, [lineId]));
      },
      refresh,
      checkout: async () => {
        const current = cartRef.current;
        if (!current || current.totalQuantity === 0) return;
        if (isDemo || !current.checkoutUrl) {
          Alert.alert(
            'Modo demo',
            'Conecta tu tienda de Shopify (archivo .env) para pagar con el checkout real de Shopify.',
          );
          return;
        }
        // Shopify's own checkout handles payment, shipping and taxes.
        await WebBrowser.openBrowserAsync(current.checkoutUrl);
        await refresh();
      },
    }),
    [cart, busy, run, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
