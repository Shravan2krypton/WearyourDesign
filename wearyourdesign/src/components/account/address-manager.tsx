"use client";

import { useCallback, useEffect, useState } from "react";
import { MapPin, Pencil, Star, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { Address } from "@/types";

const EMPTY: Omit<Address, "id"> = {
  label: "Home",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

export function AddressManager() {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setAddresses(d.addresses ?? []))
      .catch(() => {
        setAddresses([]);
        showToast("Could not load addresses", "info");
      });
  }, [showToast]);

  useEffect(load, [load]);

  const openNew = () => {
    setEditing(null);
    setIsNew(true);
    setForm(EMPTY);
  };
  const openEdit = (a: Address) => {
    setEditing(a);
    setIsNew(false);
    setForm({
      label: a.label,
      line1: a.line1,
      line2: a.line2 ?? "",
      city: a.city,
      state: a.state,
      pincode: a.pincode,
    });
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/addresses", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(editing ? { ...form, id: editing.id } : form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save address");
      showToast(editing ? "Address updated" : "Address added");
      setIsNew(false);
      setEditing(null);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save address", "info");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (a: Address) => {
    try {
      const res = await fetch(`/api/addresses?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showToast("Address removed", "info");
      if (editing?.id === a.id) setEditing(null);
      load();
    } catch {
      showToast("Could not remove address", "info");
    }
  };

  const onSetDefault = async (a: Address) => {
    try {
      const res = await fetch("/api/addresses", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: a.id, setDefault: true }),
      });
      if (!res.ok) throw new Error();
      showToast(`${a.label} set as default`, "info");
      load();
    } catch {
      showToast("Could not update address", "info");
    }
  };

  const formValid =
    form.line1.trim() && form.city.trim() && form.state.trim() && /^\d{6}$/.test(form.pincode);

  return (
    <div className="rounded-md border border-border bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-medium text-espresso">Delivery addresses</h3>
          <p className="mt-1 text-xs text-warm-grey">
            Saved addresses are available at checkout.
          </p>
        </div>
        {!isNew && !editing ? (
          <Button size="sm" variant="outline" onClick={openNew}>
            Add address
          </Button>
        ) : null}
      </div>

      {addresses === null ? (
        <p className="mt-4 text-sm text-warm-grey">Loading addresses…</p>
      ) : addresses.length === 0 && !isNew ? (
        <p className="mt-4 text-sm text-warm-grey">
          No saved addresses yet — add one for faster checkout.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {addresses.map((a) => (
            <li
              key={a.id}
              className={cn(
                "flex flex-wrap items-start justify-between gap-3 rounded-sm border p-4",
                a.isDefault ? "border-sand/60 bg-sand/5" : "border-border",
              )}
            >
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-medium text-espresso">
                    {a.label}
                    {a.isDefault ? (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-sm bg-sand/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-espresso">
                        <Star className="h-3 w-3 fill-sand text-sand" aria-hidden="true" />
                        Default
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-warm-grey">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {!a.isDefault ? (
                  <button
                    type="button"
                    onClick={() => onSetDefault(a)}
                    className="rounded-sm px-2 py-1 text-xs font-medium text-warm-grey transition-colors hover:text-espresso"
                  >
                    Set default
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  aria-label={`Edit ${a.label}`}
                  className="rounded-sm p-1.5 text-warm-grey transition-colors hover:text-espresso"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(a)}
                  aria-label={`Delete ${a.label}`}
                  className="rounded-sm p-1.5 text-warm-grey transition-colors hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isNew || editing ? (
        <div className="mt-5 rounded-sm border border-border bg-soft/30 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home / Office" />
            <Input label="Address line 1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
            <Input label="Address line 2" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
            <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <Input label="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} inputMode="numeric" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={onSave} disabled={saving || !formValid}>
              {saving ? "Saving…" : editing ? "Update address" : "Save address"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setIsNew(false); setEditing(null); }}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
