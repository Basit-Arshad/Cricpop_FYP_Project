import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { getProductImage } from "../utils/productImages";

const money = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [signInRequired, setSignInRequired] = useState(false);

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load this product.");
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchProduct(); }, [fetchProduct]);

  const sizes = useMemo(() => [...new Set((product?.variants || []).map((variant) => variant.size))], [product]);
  const colors = useMemo(() => [...new Set((product?.variants || []).filter((variant) => !size || variant.size === size).map((variant) => variant.color))], [product, size]);
  const selectedVariant = product?.variants?.find((variant) => variant.size === size && variant.color === color);
  const hasVariants = Boolean(product?.variants?.length);
  const availableStock = hasVariants ? selectedVariant?.stock || 0 : product?.stock || 0;
  const displayImage = product ? getProductImage(product, selectedVariant?.image || product.images?.[0]) : "";

  function chooseSize(value) {
    setSize(value); setColor(""); setQuantity(1); setError(""); setSignInRequired(false);
  }

  async function addToCart() {
    if (!localStorage.getItem("token")) {
      setError("");
      setMessage("");
      setSignInRequired(true);
      return;
    }
    if (hasVariants && (!size || !color)) { setError("Please choose your size and color."); return; }
    try {
      setAdding(true); setError(""); setMessage(""); setSignInRequired(false);
      await api.post("/cart", { productId: product._id, quantity, size, color });
      setMessage(`${product.name} in ${size || "your selection"} was added to your bag.`);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setSignInRequired(true);
      } else {
        setError(requestError.response?.data?.message || "Could not add this item.");
      }
    } finally { setAdding(false); }
  }

  if (loading) return <main className="min-h-[60vh] bg-stone-50 px-6 py-12"><div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-stone-200" /></main>;
  if (!product) return <main className="grid min-h-[60vh] place-items-center bg-stone-50 px-6"><div className="text-center"><h1 className="text-2xl font-black text-slate-900">{error || "Product not found"}</h1><Link to="/" className="mt-5 inline-block font-bold text-blue-600">Back to collection</Link></div></main>;

  return (
    <main className="bg-stone-50 px-4 py-8 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <Link to="/#products" className="text-sm font-bold text-slate-600 hover:text-slate-950">← Back to collection</Link>
        <div className="mt-6 grid overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl shadow-stone-200/50 lg:grid-cols-2">
          <div className="relative min-h-[480px] bg-stone-100 lg:min-h-[650px]">
            {displayImage ? <img src={displayImage} alt={product.name} className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-stone-100 to-stone-200 text-center"><div><span className="text-8xl">👕</span><p className="mt-4 text-sm font-bold uppercase tracking-widest text-stone-400">Image coming soon</p></div></div>}
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-800 backdrop-blur">{product.category}</span>
          </div>

          <section className="flex flex-col p-6 sm:p-10 lg:p-12">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-slate-500">{product.brand || "Our collection"}</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">{product.name}</h1>
            <p className="mt-4 text-3xl font-black text-slate-950">{money.format(product.price)}</p>
            <p className="mt-6 leading-7 text-slate-600">{product.description}</p>

            {hasVariants && <div className="mt-8 border-t border-stone-200 pt-7">
              <div className="flex items-center justify-between"><h2 className="text-sm font-black text-slate-900">Select size</h2><span className="text-xs font-semibold text-slate-500">Fit: {product.fit || "Regular"}</span></div>
              <div className="mt-3 flex flex-wrap gap-2">{sizes.map((item) => <button key={item} onClick={() => chooseSize(item)} className={`min-w-12 rounded-xl border px-4 py-3 text-sm font-black transition ${size === item ? "border-slate-950 bg-slate-950 text-white" : "border-stone-300 bg-white text-slate-700 hover:border-slate-500"}`}>{item}</button>)}</div>

              <h2 className="mt-7 text-sm font-black text-slate-900">Select color</h2>
              <div className="mt-3 flex flex-wrap gap-2">{colors.map((item) => { const enabled = product.variants.some((variant) => variant.size === size && variant.color === item && variant.stock > 0); return <button key={item} disabled={!size || !enabled} onClick={() => { setColor(item); setQuantity(1); }} className={`rounded-full border px-4 py-2.5 text-sm font-bold transition ${color === item ? "border-slate-950 bg-slate-950 text-white" : "border-stone-300 text-slate-700 hover:border-slate-500"} disabled:cursor-not-allowed disabled:opacity-35`}>{item}</button>; })}</div>
            </div>}

            <div className="mt-7 flex items-center gap-4"><div className="flex items-center rounded-xl border border-stone-300"><button onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-12 w-12 text-xl">−</button><span className="w-10 text-center font-black">{quantity}</span><button onClick={() => setQuantity((value) => Math.min(availableStock, value + 1))} disabled={!availableStock || quantity >= availableStock} className="h-12 w-12 text-xl disabled:text-stone-300">+</button></div><p className={`text-sm font-bold ${availableStock ? "text-emerald-700" : "text-red-600"}`}>{selectedVariant || !hasVariants ? availableStock ? `${availableStock} available` : "Out of stock" : "Choose options"}</p></div>

            {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
            {signInRequired && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"><p><strong>Sign in to add items to your bag.</strong> Your selected size and color will stay here.</p><Link to="/login" state={{ from: `/products/${id}`, message: "Sign in to add this item to your bag." }} className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 font-bold text-white transition hover:bg-slate-800">Sign in</Link></div>}
            {message && <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">✓ {message}</p>}

            <button onClick={addToCart} disabled={adding || !availableStock} className="mt-6 w-full rounded-xl bg-slate-950 px-6 py-4 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-stone-300">{adding ? "Adding to bag..." : "Add to bag"}</button>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-200 pt-7 text-sm"><div><p className="font-black text-slate-900">Material</p><p className="mt-1 text-slate-500">{product.material || "See product description"}</p></div><div><p className="font-black text-slate-900">Care</p><p className="mt-1 text-slate-500">{product.careInstructions || "Follow garment label"}</p></div></div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
