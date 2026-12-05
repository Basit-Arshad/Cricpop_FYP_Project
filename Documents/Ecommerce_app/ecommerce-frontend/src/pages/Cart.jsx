import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { getProductImage } from "../utils/productImages";

const money = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [notice, setNotice] = useState(null);
  const [removedItem, setRemovedItem] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  async function fetchCart() {
    try {
      setLoading(true);
      const { data } = await api.get("/cart");
      setCart(data.cart);
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not load your cart." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  const variantQuery = (item) => new URLSearchParams({ size: item.size || "", color: item.color || "" }).toString();
  const itemKey = (item) => `${item.product._id}-${item.size || ""}-${item.color || ""}`;
  const itemStock = (item) => item.product.variants?.find((variant) => variant.size === item.size && variant.color === item.color)?.stock ?? item.product.stock;

  async function updateQuantity(item, quantity, currentQuantity) {
    if (quantity === 0) return removeItem(item, currentQuantity);
    if (quantity < 1 || quantity > itemStock(item)) return;
    try {
      setUpdatingId(itemKey(item));
      setNotice(null);
      setRemovedItem(null);
      const { data } = await api.patch(`/cart/${item.product._id}?${variantQuery(item)}`, { quantity });
      setCart(data.cart);
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not update quantity." });
    } finally {
      setUpdatingId("");
    }
  }

  async function removeItem(item, quantity) {
    try {
      setUpdatingId(itemKey(item));
      setRemovedItem(null);
      const { data } = await api.delete(`/cart/${item.product._id}?${variantQuery(item)}`);
      setCart(data.cart);
      setRemovedItem({ ...item, quantity });
      setNotice({ type: "success", text: `${item.product.name} was removed.` });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not remove this item." });
    } finally {
      setUpdatingId("");
    }
  }

  async function undoRemove() {
    if (!removedItem) return;
    try {
      setUpdatingId(itemKey(removedItem));
      const { data } = await api.post("/cart", {
        productId: removedItem.product._id,
        quantity: removedItem.quantity,
        size: removedItem.size,
        color: removedItem.color,
      });
      setCart(data.cart);
      setRemovedItem(null);
      setNotice({ type: "success", text: `${removedItem.product.name} is back in your cart.` });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not restore this item." });
    } finally {
      setUpdatingId("");
    }
  }

  async function clearCart() {
    try {
      const { data } = await api.delete("/cart");
      setCart(data.cart);
      setRemovedItem(null);
      setConfirmClear(false);
      setNotice({ type: "success", text: "Your cart is now empty." });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Could not clear your cart." });
    }
  }

  const items = cart?.items || [];
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-slate-50 px-6 py-12">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-10 w-56 rounded bg-slate-200" />
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">{[1, 2, 3].map((item) => <div key={item} className="h-44 rounded-2xl bg-white ring-1 ring-slate-200" />)}</div>
            <div className="h-96 rounded-2xl bg-white ring-1 ring-slate-200" />
          </div>
        </div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="grid min-h-[calc(100vh-73px)] place-items-center bg-slate-50 px-6 py-14">
        <div className="max-w-lg text-center">
          <div className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-blue-50 text-5xl">🛒</div>
          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-blue-600">Your shopping bag</p>
          <h1 className="mt-3 text-4xl font-black text-slate-900">Your cart feels a little light</h1>
          <p className="mt-4 text-lg leading-8 text-slate-500">Discover products you love and add them here. We’ll keep everything ready for checkout.</p>
          {notice && <p className={`mt-5 rounded-xl p-3 text-sm ${notice.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{notice.text}</p>}
          <Link to="/#products" className="mt-7 inline-flex rounded-xl bg-blue-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700">Explore products →</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-slate-50 px-4 py-10 pb-28 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">Shopping cart</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Ready when you are.</h1>
            <p className="mt-2 text-slate-500">{itemCount} item{itemCount !== 1 && "s"} waiting for checkout.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <span className="rounded-full bg-blue-600 px-3 py-1.5 text-white">1. Cart</span><span>—</span><span>2. Checkout</span><span>—</span><span>3. Done</span>
          </div>
        </div>

        {notice && (
          <div className={`mt-6 flex items-center justify-between rounded-xl px-4 py-3 text-sm ${notice.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
            <span>{notice.type === "success" ? "✓ " : "! "}{notice.text}</span>
            <span className="flex items-center gap-4">{removedItem && <button onClick={undoRemove} className="font-black underline">Undo</button>}<button onClick={() => { setNotice(null); setRemovedItem(null); }} className="font-bold">×</button></span>
          </div>
        )}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <section className="space-y-4">
            {items.map((item) => {
              const { product, quantity, size, color } = item;
              const stock = itemStock(item);
              const variantImage = product.variants?.find((variant) => variant.size === size && variant.color === color)?.image;
              const updating = updatingId === itemKey(item);
              return (
                <article key={itemKey(item)} className={`grid gap-5 rounded-2xl border bg-white p-4 shadow-sm transition sm:grid-cols-[150px_1fr] sm:p-5 ${updating ? "border-blue-300 opacity-70" : "border-slate-200 hover:shadow-md"}`}>
                  <Link to={`/products/${product._id}`} className="h-44 overflow-hidden rounded-xl bg-slate-100 sm:h-36">
                    {getProductImage(product, variantImage) ? <img src={getProductImage(product, variantImage)} alt={product.name} className="h-full w-full object-cover transition hover:scale-105" /> : <span className="grid h-full place-items-center text-5xl">👕</span>}
                  </Link>

                  <div className="flex min-w-0 flex-col justify-between gap-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">{product.category}</p><Link to={`/products/${product._id}`} className="mt-1 block truncate text-xl font-bold text-slate-900 hover:text-blue-600">{product.name}</Link><p className="mt-1 text-sm text-slate-500">{product.brand || "Our label"}{size && ` • Size ${size}`}{color && ` • ${color}`}</p></div>
                      <button onClick={() => removeItem(item, quantity)} disabled={updating} aria-label={`Remove ${product.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">×</button>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Quantity</p><div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1"><button onClick={() => updateQuantity(item, quantity - 1, quantity)} disabled={updating} aria-label={quantity === 1 ? `Remove ${product.name}` : "Decrease quantity"} className={`grid h-10 w-10 place-items-center rounded-lg text-xl font-medium hover:bg-white disabled:text-slate-300 ${quantity === 1 ? "text-red-500" : ""}`}>{quantity === 1 ? "×" : "−"}</button><span className="w-10 text-center font-bold text-slate-900" aria-live="polite">{updating ? "…" : quantity}</span><button onClick={() => updateQuantity(item, quantity + 1, quantity)} disabled={updating || quantity >= stock} aria-label="Increase quantity" className="grid h-10 w-10 place-items-center rounded-lg text-xl font-medium hover:bg-white disabled:text-slate-300">+</button></div>{stock <= 5 && <p className="mt-2 text-xs font-semibold text-amber-600">Only {stock} left in this option</p>}</div>
                      <div className="text-right"><p className="text-sm text-slate-500">{money.format(product.price)} each</p><p className="mt-1 text-xl font-black text-slate-900">{money.format(product.price * quantity)}</p></div>
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="flex items-center justify-between pt-2">
              <Link to="/#products" className="text-sm font-bold text-blue-600 hover:underline">← Continue shopping</Link>
              <button onClick={() => setConfirmClear(true)} className="text-sm font-semibold text-red-600 hover:underline">Clear cart</button>
            </div>
          </section>

          <aside className="sticky top-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
            <div className="bg-slate-900 p-6 text-white"><p className="text-sm font-semibold text-blue-300">ORDER SUMMARY</p><h2 className="mt-1 text-2xl font-black">Your total</h2></div>
            <div className="p-6">
              <div className="space-y-4 border-b border-slate-200 pb-5 text-sm"><p className="flex justify-between text-slate-600"><span>Items ({itemCount})</span><span className="font-semibold text-slate-900">{money.format(subtotal)}</span></p><p className="flex justify-between text-slate-600"><span>Shipping</span><span className="font-bold text-emerald-600">FREE</span></p><p className="flex justify-between text-slate-600"><span>Taxes</span><span>Calculated at checkout</span></p></div>
              <div className="flex items-end justify-between py-5"><span className="font-bold text-slate-900">Estimated total</span><span className="text-3xl font-black text-slate-900">{money.format(subtotal)}</span></div>
              <Link to="/checkout" className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700">Proceed to checkout <span className="transition group-hover:translate-x-1">→</span></Link>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-500"><span>🔒<br />Secure</span><span>✓<br />Protected</span><span>📦<br />Tracked</span></div>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_30px_rgba(15,23,42,.12)] backdrop-blur lg:hidden"><div className="mx-auto flex max-w-7xl items-center gap-4"><div className="min-w-0 flex-1"><p className="text-xs text-slate-500">Estimated total</p><p className="truncate text-xl font-black text-slate-900">{money.format(subtotal)}</p></div><Link to="/checkout" className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">Checkout →</Link></div></div>

      {confirmClear && <div role="presentation" onMouseDown={() => setConfirmClear(false)} className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 px-4 backdrop-blur-sm"><div role="dialog" aria-modal="true" aria-labelledby="clear-cart-title" onMouseDown={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="grid h-12 w-12 place-items-center rounded-full bg-red-50 text-xl">🗑</div><h2 id="clear-cart-title" className="mt-4 text-xl font-black text-slate-900">Clear your entire cart?</h2><p className="mt-2 text-sm leading-6 text-slate-500">All {itemCount} items will be removed. This action cannot be undone.</p><div className="mt-6 flex justify-end gap-3"><button onClick={() => setConfirmClear(false)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700">Keep items</button><button onClick={clearCart} className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700">Clear cart</button></div></div></div>}
    </main>
  );
}

export default Cart;
