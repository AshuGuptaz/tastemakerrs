"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type WishlistCtx = {
  ids: string[];
  count: number;
  hydrated: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => boolean; // returns the new saved state
  remove: (id: string) => void;
};

const WishlistContext = createContext<WishlistCtx | null>(null);

// Same key ProductDetail wrote to before this context existed — keep it so
// anything already saved survives the upgrade instead of silently vanishing.
const KEY = "ttm_wishlist";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setIds(parsed);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      // Quota exceeded or storage disabled — wishlist still works in-memory
      // for this session, it just won't survive a reload. Must not throw
      // here: no scoped error boundary sits above this effect.
    }
  }, [ids, hydrated]);

  // Cross-tab sync, same reasoning as CartContext: without this, two tabs
  // open at once silently clobber each other's saved items (last save wins).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (Array.isArray(parsed)) setIds(parsed);
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<WishlistCtx>(() => {
    const without = (prev: string[], id: string) => prev.filter((x) => x !== id);
    return {
      ids,
      count: ids.length,
      hydrated,
      has: (id) => ids.includes(id),
      toggle: (id) => {
        // Decided here, not inside the setIds updater: React may run that later, which
        // made the message say "removed" when the item had just been saved.
        const saved = !ids.includes(id);
        setIds((prev) => (saved ? [...without(prev, id), id] : without(prev, id)));
        return saved;
      },
      remove: (id) => setIds((prev) => without(prev, id)),
    };
  }, [ids, hydrated]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
