"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, MapPin, PackageCheck } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { AuthGate } from "@/components/auth/auth-gate";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { useCart } from "@/features/cart/cart-context";
import { useOrders } from "@/features/orders/orders-context";
import { formatPriceINR } from "@/lib/utils";
import type { Address } from "@/types";

const FREE_SHIPPING_THRESHOLD = 2499;
const PINCODE_RE = /^\d{6}$/;

function CheckoutForm() {
  const { items, count, subtotal, clear } = useCart();
  const { placeOrder } = useOrders();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [saveAddress, setSaveAddress] = useState(false);

  useEffect(() => {
    fetch("/api/addresses", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { addresses: [] }))
      .then((data: { addresses?: Address[] }) => setSavedAddresses(data.addresses ?? []))
      .catch(() => undefined);
  }, []);

  const applyAddress = (id: string) => {
    const addr = savedAddresses.find((a) => a.id === id);
    if (!addr) return;
    setForm((prev) => ({
      ...prev,
      line1: addr.line1,
      line2: addr.line2 ?? "",
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    }));
  };

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 150;
  const total = subtotal + shipping;

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const orderItems = useMemo(
    () =>
      items.map((line) => ({
        productId: line.productId,
        name: line.designTitle
          ? `${line.designTitle} — ${line.product.name}`
          : line.product.name,
        unitPrice: line.unitPrice,
        qty: line.qty,
        designId: line.designId,
        designTitle: line.designTitle,
        size: line.size,
        colorHex: line.colorHex,
        colorLabel: line.colorLabel,
        customizationFee: line.customizationFee,
        designPreview: line.designPreview,
      })),
    [items],
  );

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Valid email required";
    if (!form.line1.trim()) next.line1 = "Required";
    if (!form.city.trim()) next.city = "Required";
    if (!form.state.trim()) next.state = "Required";
    if (!PINCODE_RE.test(form.pincode.trim())) next.pincode = "6-digit PIN code";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPlacing(true);
    const address: Address = {
      id: `a-${Date.now().toString(36)}`,
      label: "Shipping",
      line1: form.line1.trim(),
      line2: form.line2.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };
    try {
      if (saveAddress) {
        await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(address),
        }).catch(() => undefined);
      }
      const order = await placeOrder({ items: orderItems, address });
      clear();
      showToast(`Order ${order.number} placed`);
      router.push("/orders");
    } catch (err) {
      setPlacing(false);
      showToast(err instanceof Error ? err.message : "Could not place order", "info");
    }
  };

  if (items.length === 0) {
    return (
      <Container className="py-16 sm:py-24">
        <EmptyState
          icon={PackageCheck}
          title="Nothing to check out"
          description="Your bag is empty — add a piece or a custom design first."
          action={<Button href="/products">Browse products</Button>}
        />
      </Container>
    );
  }

  return (
    <Container className="py-12 sm:py-16">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-sm text-warm-grey transition-colors hover:text-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to bag
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Address form */}
        <form onSubmit={onSubmit} noValidate className="lg:col-span-7">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-warm-grey">
            Phase 1 preview — orders are stored locally; no payment is processed.
          </p>

          <fieldset className="mt-8 space-y-5">
            <legend className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-warm-grey">
              <MapPin className="h-4 w-4 text-sand" aria-hidden="true" /> Contact &amp; shipping
            </legend>
            {savedAddresses.length > 0 ? (
              <div>
                <label htmlFor="saved-address" className="mb-1.5 block text-sm font-medium text-espresso">
                  Saved addresses
                </label>
                <select
                  id="saved-address"
                  defaultValue=""
                  onChange={(e) => applyAddress(e.target.value)}
                  className="h-11 w-full rounded-sm border border-border bg-ivory px-3 text-sm text-espresso focus:border-sand focus:outline-none"
                >
                  <option value="" disabled>
                    Choose a saved address…
                  </option>
                  {savedAddresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.label} — {addr.line1}, {addr.city} {addr.pincode}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input label="Full name" name="name" autoComplete="name" value={form.name} onChange={(e) => set("name")(e.target.value)} error={errors.name} />
              <Input label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} error={errors.email} />
            </div>
            <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone")(e.target.value)} />
            <Input label="Address line 1" name="line1" autoComplete="address-line1" value={form.line1} onChange={(e) => set("line1")(e.target.value)} error={errors.line1} />
            <Input label="Address line 2 (optional)" name="line2" autoComplete="address-line2" value={form.line2} onChange={(e) => set("line2")(e.target.value)} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Input label="City" name="city" autoComplete="address-level2" value={form.city} onChange={(e) => set("city")(e.target.value)} error={errors.city} />
              <Input label="State" name="state" autoComplete="address-level1" value={form.state} onChange={(e) => set("state")(e.target.value)} error={errors.state} />
              <Input label="PIN code" name="pincode" inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={(e) => set("pincode")(e.target.value)} error={errors.pincode} />
            </div>
          </fieldset>

          <label className="mt-5 flex items-center gap-2.5 text-sm text-warm-grey">
            <input
              type="checkbox"
              checked={saveAddress}
              onChange={(e) => setSaveAddress(e.target.checked)}
              className="h-4 w-4 rounded-sm border-border accent-[#b58b62]"
            />
            Save this address to my account
          </label>

          <Button type="submit" disabled={placing} className="mt-8 w-full sm:w-auto">
            <Lock className="h-4 w-4" aria-hidden="true" />
            {placing ? "Placing order…" : `Place order · ${formatPriceINR(total)}`}
          </Button>
          <p className="mt-3 text-xs text-warm-grey">
            {count} item{count === 1 ? "" : "s"} · signing in as {user?.email}
          </p>
        </form>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-md border border-border bg-surface p-6 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl font-medium text-espresso">Order summary</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {items.map((line) => (
                <li key={`${line.productId}::${line.customDesignId ?? line.designId ?? ""}::${line.size ?? ""}::${line.colorLabel ?? ""}`} className="flex justify-between gap-4">
                  <span className="min-w-0 text-warm-grey">
                    <span className="font-medium text-espresso">{line.qty}×</span>{" "}
                    <span className="line-clamp-1">{line.designTitle ?? line.product.name}</span>
                    {line.colorLabel ? <span className="block text-xs">{line.colorLabel}</span> : null}
                  </span>
                  <span className="shrink-0 font-medium text-espresso">
                    {formatPriceINR(line.unitPrice * line.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-warm-grey">Subtotal</dt>
                <dd className="font-medium text-espresso">{formatPriceINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-warm-grey">Shipping</dt>
                <dd className="font-medium text-espresso">
                  {shipping === 0 ? "Complimentary" : formatPriceINR(shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-medium text-espresso">Total</dt>
                <dd className="font-semibold text-espresso">{formatPriceINR(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGate roles={["customer"]}>
      <CheckoutForm />
    </AuthGate>
  );
}
