"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { useEffect, useState, type FormEvent, Suspense } from "react";

import { ProductGrid } from "@/components/products/product-grid";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { searchProducts } from "@/data/products";
import type { Product } from "@/types";

function SearchBrowser() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") ?? "";
  const [input, setInput] = useState(query);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data: { products?: Product[] }) => {
        if (!cancelled) setCatalog(data.products ?? []);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const results = query ? searchProducts(query, catalog) : [];

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = input.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  };

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <p className="wyd-eyebrow">Search the catalog</p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
            Find your <span className="italic text-sand">piece</span>
          </h1>
          <form onSubmit={onSubmit} role="search" className="mt-8 flex max-w-xl gap-2">
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              id="site-search"
              type="search"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Try “overshirt”, “silk”, “silver”…"
              className="h-12 flex-1 rounded-sm border border-border bg-ivory px-4 text-sm text-espresso placeholder:text-warm-grey/70 focus:border-sand focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-12 items-center gap-2 rounded-sm bg-contrast px-6 text-sm font-medium text-ivory transition-colors hover:bg-espresso"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
          </form>
        </Container>
      </section>

      <section className="py-12 sm:py-16" aria-live="polite">
        <Container>
          {query ? (
            results.length > 0 ? (
              <>
                <p className="mb-8 text-sm text-warm-grey">
                  <span className="font-medium text-espresso">{results.length}</span>{" "}
                  result{results.length === 1 ? "" : "s"} for{" "}
                  <span className="font-serif italic text-espresso">“{query}”</span>
                </p>
                <ProductGrid products={results} />
              </>
            ) : (
              <EmptyState
                icon={SearchX}
                title="Nothing found"
                description={`We couldn't find anything matching “${query}”. Try a different term, or browse a category instead.`}
                action={
                  <a
                    href="/clothing"
                    className="text-sm font-medium text-espresso underline underline-offset-4 hover:text-sand"
                  >
                    Browse clothing →
                  </a>
                }
              />
            )
          ) : loading ? (
            <p className="text-sm text-warm-grey">Loading catalog…</p>
          ) : (
            <>
              <p className="mb-8 text-sm text-warm-grey">
                Start typing to search {catalog.length} pieces across clothing,
                accessories and jewellery.
              </p>
              <ProductGrid products={catalog.slice(0, 8)} />
            </>
          )}
        </Container>
      </section>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchBrowser />
    </Suspense>
  );
}
