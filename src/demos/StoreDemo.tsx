import { useState, type FormEvent } from 'react';
import { Minus, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { Brand, Btn, DemoShell, Field, H, Select, inr, ui } from './kit';
import { FONT, type Theme } from './theme';

/** name, category index, price, emoji, original price (when discounted) */
export type ProductRow = [string, number, number, string, number?];

export interface StoreConfig {
  brand: string;
  theme: Theme;
  hero: { title: string; text: string; style: 'banner' | 'split' | 'minimal' };
  promo: string;
  /** Product card layout: picture tiles, or compact rows for quick ordering. */
  cards: 'tile' | 'row';
  categories: string[];
  products: ProductRow[];
}

type View = 'shop' | 'checkout' | 'done';

/** A working storefront: search, filter, sort, cart and a sandbox checkout. */
export default function StoreDemo({ config }: { config: StoreConfig }) {
  const { theme, categories } = config;
  const products = config.products.map(([name, cat, price, emoji, was], i) => ({
    id: `p${i}`,
    name,
    category: categories[cat] ?? '',
    price,
    emoji,
    was,
  }));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [view, setView] = useState<View>('shop');
  const [order, setOrder] = useState<{ no: string; total: number; name: string } | null>(null);

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] ?? 0 }));
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.price, 0);

  const q = query.trim().toLowerCase();
  const visible = products
    .filter(
      (p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(q),
    )
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0));

  const change = (id: string, by: number) =>
    setCart((c) => {
      const next = { ...c, [id]: (c[id] ?? 0) + by };
      if ((next[id] ?? 0) <= 0) delete next[id];
      return next;
    });

  function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get('name') ?? '');
    setOrder({ no: `DEMO-${1000 + count * 7 + lines.length}`, total, name });
    setCart({});
    setCartOpen(false);
    setView('done');
  }

  const heading = `${FONT[theme.font ?? 'display']} font-extrabold`;
  const { hero } = config;

  return (
    <DemoShell
      theme={theme}
      note="Sample store with invented products. No payment is taken and nothing is saved."
    >
      <p className="bg-[var(--ink)] px-4 py-1.5 text-center text-xs font-medium text-[var(--surface)]">
        {config.promo}
      </p>
      <header className="flex flex-wrap items-center gap-3 border-b border-[var(--soft)] bg-[var(--surface)] px-4 py-3">
        <Brand theme={theme}>{config.brand}</Brand>
        <span className="flex-1" />
        <Btn
          tone="outline"
          aria-expanded={cartOpen}
          onClick={() => setCartOpen((o) => !o)}
          disabled={view !== 'shop'}
        >
          <ShoppingBag aria-hidden size={18} />
          Cart ({count})
        </Btn>
      </header>

      {view === 'shop' && (
        <>
          {hero.style === 'banner' && (
            <div className="bg-[var(--brand)] px-5 py-8 text-[var(--on-brand)] @3xl:px-10 @3xl:py-12">
              <h3 style={H} className={`${heading} text-3xl @3xl:text-5xl`}>
                {hero.title}
              </h3>
              <p className="mt-2 max-w-xl text-base">{hero.text}</p>
            </div>
          )}
          {hero.style === 'split' && (
            <div className="grid items-center gap-4 px-5 py-8 @3xl:grid-cols-2 @3xl:px-10">
              <div>
                <h3 style={H} className={`${heading} text-3xl @3xl:text-5xl`}>
                  {hero.title}
                </h3>
                <p className={`mt-2 text-base ${ui.muted}`}>{hero.text}</p>
              </div>
              <div
                aria-hidden="true"
                className="grid grid-cols-4 gap-2 rounded-2xl bg-[var(--accent)] p-4 text-center text-4xl @3xl:text-5xl"
              >
                {products.slice(0, 4).map((p) => (
                  <span key={p.id} className="rounded-xl bg-[var(--surface)] py-3">
                    {p.emoji}
                  </span>
                ))}
              </div>
            </div>
          )}
          {hero.style === 'minimal' && (
            <div className="border-b border-[var(--soft)] px-5 py-10 text-center">
              <h3 style={H} className={`${heading} text-3xl @3xl:text-5xl`}>
                {hero.title}
              </h3>
              <p className={`mx-auto mt-2 max-w-xl text-base ${ui.muted}`}>{hero.text}</p>
            </div>
          )}

          <div className="p-4">
            {cartOpen && (
              <section aria-label="Cart" className={`mb-4 p-4 ${ui.card}`}>
                <h3 style={H} className="text-lg font-bold">
                  Your cart
                </h3>
                {lines.length === 0 ? (
                  <p className={`mt-2 text-sm ${ui.muted}`}>
                    Your cart is empty. Add an item to begin.
                  </p>
                ) : (
                  <>
                    <ul className="mt-2 divide-y divide-[var(--soft)]">
                      {lines.map((l) => (
                        <li key={l.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                          <span className="min-w-40 flex-1 font-medium">{l.name}</span>
                          <span className="inline-flex items-center gap-1">
                            <Btn
                              tone="outline"
                              className="min-w-11 px-0"
                              aria-label={`Decrease ${l.name}`}
                              onClick={() => change(l.id, -1)}
                            >
                              <Minus aria-hidden size={16} />
                            </Btn>
                            <span className="w-8 text-center" aria-label={`Quantity of ${l.name}`}>
                              {l.qty}
                            </span>
                            <Btn
                              tone="outline"
                              className="min-w-11 px-0"
                              aria-label={`Increase ${l.name}`}
                              onClick={() => change(l.id, 1)}
                            >
                              <Plus aria-hidden size={16} />
                            </Btn>
                          </span>
                          <span className="w-20 text-right font-semibold">
                            {inr(l.qty * l.price)}
                          </span>
                          <Btn
                            tone="outline"
                            className="min-w-11 px-0"
                            aria-label={`Remove ${l.name}`}
                            onClick={() => change(l.id, -l.qty)}
                          >
                            <Trash2 aria-hidden size={16} />
                          </Btn>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex items-center justify-between text-base font-bold">
                      <span>Total</span>
                      <span>{inr(total)}</span>
                    </p>
                    <Btn className="mt-3 w-full" onClick={() => setView('checkout')}>
                      Checkout
                    </Btn>
                  </>
                )}
              </section>
            )}

            <div className="flex flex-wrap items-end gap-3">
              <label className="relative block min-w-48 flex-1 text-sm font-medium">
                Search products
                <Search
                  aria-hidden
                  size={18}
                  className={`pointer-events-none absolute bottom-3 left-3 ${ui.muted}`}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className={`mt-1 pl-10 ${ui.input}`}
                />
              </label>
              <Select
                label="Sort by"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </Select>
            </div>
            <div role="group" aria-label="Category" className="mt-3 flex flex-wrap gap-2">
              {['All', ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={ui.chip(category === c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <p role="status" className={`mt-3 text-sm ${ui.muted}`}>
              {visible.length} {visible.length === 1 ? 'product' : 'products'}
            </p>
            <ul
              className={`mt-2 grid gap-4 ${
                config.cards === 'row'
                  ? 'grid-cols-1 @3xl:grid-cols-2'
                  : 'grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4'
              }`}
            >
              {visible.map((p) => (
                <li
                  key={p.id}
                  className={`overflow-hidden ${ui.card} ${config.cards === 'row' ? 'flex items-center gap-3 p-3' : 'flex flex-col'}`}
                >
                  <div
                    aria-hidden="true"
                    className={`relative flex shrink-0 items-center justify-center bg-[var(--accent)] ${
                      config.cards === 'row' ? 'size-16 rounded-lg text-3xl' : 'h-32 text-6xl'
                    }`}
                  >
                    {p.emoji}
                    {p.was && config.cards === 'tile' && (
                      <span className="absolute left-2 top-2 rounded-full bg-[var(--ink)] px-2 py-0.5 text-xs font-bold text-[var(--surface)]">
                        -{Math.round((1 - p.price / p.was) * 100)}%
                      </span>
                    )}
                  </div>
                  <div
                    className={
                      config.cards === 'row'
                        ? 'flex min-w-0 flex-1 flex-wrap items-center gap-2'
                        : 'flex flex-1 flex-col p-3'
                    }
                  >
                    <div className="min-w-32 flex-1">
                      <p className={`text-xs font-semibold uppercase tracking-wide ${ui.muted}`}>
                        {p.category}
                      </p>
                      <h3 style={H} className="mt-0.5 text-base font-bold">
                        {p.name}
                      </h3>
                      <p className="mt-0.5 text-lg font-bold text-[var(--brand)]">
                        {inr(p.price)}{' '}
                        {p.was && <s className={`text-sm font-normal ${ui.muted}`}>{inr(p.was)}</s>}
                      </p>
                    </div>
                    <Btn
                      className={config.cards === 'row' ? '' : 'mt-auto'}
                      aria-label={`Add ${p.name} to cart`}
                      onClick={() => change(p.id, 1)}
                    >
                      Add to cart{cart[p.id] ? ` (${cart[p.id]})` : ''}
                    </Btn>
                  </div>
                </li>
              ))}
            </ul>
            {visible.length === 0 && <p className="mt-4">No products match your search.</p>}
          </div>
        </>
      )}

      {view === 'checkout' && (
        <form onSubmit={placeOrder} className="grid gap-6 p-4 @3xl:grid-cols-[1fr_20rem]">
          <div className="grid gap-3">
            <h3 style={H} className="text-xl font-bold">
              Checkout
            </h3>
            <Field label="Full name" name="name" defaultValue="Sample Customer" required />
            <Field label="Phone" name="phone" defaultValue="90000 00000" required />
            <Field
              label="Delivery address"
              name="address"
              defaultValue="12 Example Street, Salem"
              required
            />
            <fieldset>
              <legend className="text-sm font-medium">Payment method</legend>
              {['UPI', 'Card', 'Cash on delivery'].map((m, i) => (
                <label key={m} className="mt-1 flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="pay"
                    value={m}
                    defaultChecked={i === 0}
                    className="size-4"
                  />
                  {m}
                </label>
              ))}
            </fieldset>
          </div>
          <aside className={`h-fit p-4 ${ui.card}`}>
            <h3 style={H} className="text-lg font-bold">
              Order summary
            </h3>
            <ul className="mt-2 text-sm">
              {lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-2 py-1">
                  <span>
                    {l.name} × {l.qty}
                  </span>
                  <span className="font-semibold">{inr(l.qty * l.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 flex justify-between border-t border-[var(--soft)] pt-2 font-bold">
              <span>Total</span>
              <span>{inr(total)}</span>
            </p>
            <Btn type="submit" className="mt-3 w-full">
              Place order
            </Btn>
            <Btn tone="ghost" className="mt-1 w-full" onClick={() => setView('shop')}>
              Back to shop
            </Btn>
          </aside>
        </form>
      )}

      {view === 'done' && order && (
        <div className="p-8 text-center">
          <h3 style={H} className="text-2xl font-bold">
            Order placed
          </h3>
          <p className="mt-2">
            Thank you, {order.name}. Your order <strong>{order.no}</strong> for {inr(order.total)}{' '}
            is confirmed.
          </p>
          <p className={`mt-1 text-sm ${ui.muted}`}>
            This is a demo: no payment was taken and no order exists.
          </p>
          <Btn className="mt-4" onClick={() => setView('shop')}>
            Continue shopping
          </Btn>
        </div>
      )}
    </DemoShell>
  );
}
