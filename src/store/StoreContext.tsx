import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Property } from '../data/properties';

export type EnquiryType = 'callback' | 'visit' | 'enquiry' | 'listing' | 'contact';

export interface Enquiry {
  id: string;
  propertyId?: string;
  propertyName?: string;
  type: EnquiryType;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  createdAt: string;
  status: 'Received';
}

export interface DemoUser {
  name: string;
  email: string;
}

export type EnquiryMode = 'callback' | 'visit' | 'enquiry';

interface StoreState {
  wishlist: string[];
  compare: string[];
  cart: string[];
  recentlyViewed: string[];
  enquiries: Enquiry[];
  user: DemoUser | null;
  quickView: Property | null;
  enquiryTarget: { property: Property; mode: EnquiryMode } | null;
  toasts: { id: number; message: string }[];
  toggleWishlist: (id: string) => void;
  toggleCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  pushRecentlyViewed: (id: string) => void;
  addEnquiry: (e: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => void;
  signIn: (u: DemoUser) => void;
  signOut: () => void;
  openQuickView: (p: Property) => void;
  closeQuickView: () => void;
  openEnquiry: (property: Property, mode: EnquiryMode) => void;
  closeEnquiry: () => void;
  toast: (message: string) => void;
}

const StoreContext = createContext<StoreState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable; features still work in-session */
  }
}

let toastSeq = 0;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(() => load('landora:wishlist', []));
  const [compare, setCompare] = useState<string[]>(() => load('landora:compare', []));
  const [cart, setCart] = useState<string[]>(() => load('landora:cart', []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    load('landora:recent', [])
  );
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => load('landora:enquiries', []));
  const [user, setUser] = useState<DemoUser | null>(() => load('landora:user', null));
  const [quickView, setQuickView] = useState<Property | null>(null);
  const [enquiryTarget, setEnquiryTarget] = useState<{
    property: Property;
    mode: EnquiryMode;
  } | null>(null);
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);

  useEffect(() => persist('landora:wishlist', wishlist), [wishlist]);
  useEffect(() => persist('landora:compare', compare), [compare]);
  useEffect(() => persist('landora:cart', cart), [cart]);
  useEffect(() => persist('landora:recent', recentlyViewed), [recentlyViewed]);
  useEffect(() => persist('landora:enquiries', enquiries), [enquiries]);
  useEffect(() => persist('landora:user', user), [user]);

  const toast = useCallback((message: string) => {
    const id = ++toastSeq;
    setToasts((t) => [...t, { id, message }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 2600);
  }, []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlist((w) => {
        const exists = w.includes(id);
        toast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? w.filter((x) => x !== id) : [id, ...w];
      });
    },
    [toast]
  );

  const toggleCompare = useCallback(
    (id: string) => {
      setCompare((c) => {
        if (c.includes(id)) {
          toast('Removed from compare');
          return c.filter((x) => x !== id);
        }
        if (c.length >= 4) {
          toast('Compare holds up to 4 properties');
          return c;
        }
        toast('Added to compare');
        return [...c, id];
      });
    },
    [toast]
  );

  const removeFromCompare = useCallback((id: string) => {
    setCompare((c) => c.filter((x) => x !== id));
  }, []);

  const clearCompare = useCallback(() => setCompare([]), []);

  const addToCart = useCallback(
    (id: string) => {
      setCart((c) => {
        const exists = c.includes(id);
        toast(exists ? 'Already in enquiry cart' : 'Added to enquiry cart');
        return exists ? c : [id, ...c];
      });
    },
    [toast]
  );

  const removeFromCart = useCallback((id: string) => {
    setCart((c) => c.filter((x) => x !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const pushRecentlyViewed = useCallback((id: string) => {
    setRecentlyViewed((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8));
  }, []);

  const addEnquiry = useCallback((e: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => {
    setEnquiries((list) => [
      {
        ...e,
        id: `ENQ-${String(list.length + 1).padStart(4, '0')}`,
        createdAt: new Date().toISOString(),
        status: 'Received',
      },
      ...list,
    ]);
  }, []);

  const signIn = useCallback((u: DemoUser) => setUser(u), []);
  const signOut = useCallback(() => setUser(null), []);
  const openQuickView = useCallback((p: Property) => setQuickView(p), []);
  const closeQuickView = useCallback(() => setQuickView(null), []);
  const openEnquiry = useCallback(
    (property: Property, mode: EnquiryMode) => setEnquiryTarget({ property, mode }),
    []
  );
  const closeEnquiry = useCallback(() => setEnquiryTarget(null), []);

  const value = useMemo<StoreState>(
    () => ({
      wishlist,
      compare,
      cart,
      recentlyViewed,
      enquiries,
      user,
      quickView,
      enquiryTarget,
      toasts,
      toggleWishlist,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      addToCart,
      removeFromCart,
      clearCart,
      pushRecentlyViewed,
      addEnquiry,
      signIn,
      signOut,
      openQuickView,
      closeQuickView,
      openEnquiry,
      closeEnquiry,
      toast,
    }),
    [
      wishlist,
      compare,
      cart,
      recentlyViewed,
      enquiries,
      user,
      quickView,
      enquiryTarget,
      toasts,
      toggleWishlist,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      addToCart,
      removeFromCart,
      clearCart,
      pushRecentlyViewed,
      addEnquiry,
      signIn,
      signOut,
      openQuickView,
      closeQuickView,
      openEnquiry,
      closeEnquiry,
      toast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
