"use client";

import { useState } from "react";
import { LogOut, Pencil, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { useCustomer } from "@/context/CustomerContext";
import SignInCard from "@/components/account/SignInCard";
import OrderHistory from "@/components/account/OrderHistory";
import AddressBook from "@/components/account/AddressBook";
import OccasionsManager from "@/components/account/OccasionsManager";

export default function AccountPage() {
  const { customer, loading, signedIn, refresh, logout } = useCustomer();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);

  if (loading) {
    return (
      <div className="container-x flex min-h-[50vh] items-center justify-center py-16">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-flame" />
      </div>
    );
  }

  if (!signedIn || !customer) {
    return <SignInCard onSignedIn={refresh} />;
  }

  const saveName = async () => {
    const name = nameDraft.trim();
    if (!name) return setEditingName(false);
    setSavingName(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error();
      toast.success("Name updated");
      setEditingName(false);
      refresh();
    } catch {
      toast.error("Could not update your name.");
    } finally {
      setSavingName(false);
    }
  };

  const greeting = customer.name ? customer.name.split(" ")[0] : "there";

  return (
    <div className="container-x py-10 md:py-14">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditingName(false); }}
                  className="rounded-xl border border-line bg-cream-50 px-3 py-1.5 font-display text-2xl font-semibold text-ink focus:border-flame focus:outline-none"
                />
                <button onClick={saveName} disabled={savingName} aria-label="Save name" className="text-flame"><Check className="h-5 w-5" /></button>
                <button onClick={() => setEditingName(false)} aria-label="Cancel" className="text-ink-mut"><X className="h-5 w-5" /></button>
              </div>
            ) : (
              <>
                <h1 className="font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa">Hi, {greeting}.</h1>
                <button
                  onClick={() => { setNameDraft(customer.name); setEditingName(true); }}
                  aria-label="Edit name"
                  className="focus-ring grid h-11 w-11 place-items-center rounded-pill text-ink-mut transition-colors hover:text-flame"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
          <p className="mt-3 text-ink-mut">
            {customer.phone && <span>{customer.phone}</span>}
            {customer.phone && customer.email && <span> · </span>}
            {customer.email && <span>{customer.email}</span>}
          </p>
        </div>
        <button onClick={() => { logout(); toast.success("Signed out"); }} className="btn-line text-sm">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <section>
          <h2 className="mb-5 font-display text-2xl font-semibold text-cocoa md:text-3xl">Your orders</h2>
          <OrderHistory />
        </section>

        <div className="space-y-14">
          <section>
            <h2 className="mb-5 font-display text-2xl font-semibold text-cocoa md:text-3xl">Saved addresses</h2>
            <AddressBook addresses={customer.addresses} onChanged={refresh} />
          </section>

          <section>
            <h2 className="mb-5 font-display text-2xl font-semibold text-cocoa md:text-3xl">Dates to remember</h2>
            <OccasionsManager occasions={customer.occasions} onChanged={refresh} />
          </section>
        </div>
      </div>
    </div>
  );
}
