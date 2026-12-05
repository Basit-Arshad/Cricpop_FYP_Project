import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import HeroSlider from "../components/HeroSlider";
import TiltCard from "../components/TiltCard";
import shirtLifestyle from "../assets/mens-card-shirt.jpg";
import teeLifestyle from "../assets/mens-card-tee.jpg";
import baggyLifestyle from "../assets/baggy-tee-charcoal.png";
import poloLifestyle from "../assets/polo-textured-olive.png";
import sportsCampaign from "../assets/genz-sports-campaign.png";
import teeBundle from "../assets/mens-tee-bundle.png";
import { getProductImages } from "../utils/productImages";

const collectionEdits = [
  { title: "The shirt edit", label: "Everyday tailoring", copy: "Clean layers, considered collars, and dependable cotton for workdays and weekends.", category: "Casual", image: shirtLifestyle },
  { title: "Oversized rotation", label: "Relaxed streetwear", copy: "Heavyweight tees with room to move and structure that holds its shape.", category: "Baggy T-Shirts", image: baggyLifestyle },
  { title: "Modern polos", label: "Textured essentials", copy: "Refined knit texture that moves easily from casual to considered.", category: "Polo Shirts", image: poloLifestyle },
];

const pageChapters = [
  ["01", "Shop edits", "#shop-edits"],
  ["02", "Streetwear", "#streetwear"],
  ["03", "Performance", "#performance"],
  ["04", "Bundles", "#bundle-edit"],
  ["05", "New arrivals", "#latest-drop"],
  ["06", "Shop all", "#products"],
];

const money = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

const swatchColor = (name) => ({
  "off white": "#f4f0e6", cream: "#eadfca", charcoal: "#36454f",
  "navy blue": "#172554", "olive green": "#556b2f", burgundy: "#7f1d1d",
}[(name || "").toLowerCase()] || (name || "stone").toLowerCase().split(" ")[0]);

function ProductVisual({ product }) {
  const productImages = getProductImages(product);
  if (productImages.length) return <><img src={productImages[0]} alt={product.name} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${productImages[1] ? "group-hover:opacity-0" : "group-hover:scale-[1.025]"}`} />{productImages[1] && <img src={productImages[1]} alt={`${product.name} alternate view`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100" />}</>;

  const category = `${product.category || ""} ${product.name || ""}`.toLowerCase();
  const lifestyleImage = category.includes("t-shirt") || category.includes("tshirt") || category.includes("tee") ? teeLifestyle
    : category.includes("shirt") ? shirtLifestyle : null;

  if (lifestyleImage) return <><img src={lifestyleImage} alt={`${product.category} lifestyle`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]" /><span className="absolute inset-0 bg-gradient-to-t from-[#142019]/15 via-transparent to-transparent" /></>;

  return <div className="relative grid h-full place-items-center overflow-hidden bg-gradient-to-br from-stone-100 to-stone-200"><div className="text-center"><span className="mx-auto block h-px w-12 bg-[#52644f]" /><span className="mt-4 block text-[10px] font-bold uppercase tracking-[.22em] text-stone-500">Photography coming soon</span></div></div>;
}

function ProductCard({ product, adding, onAdd }) {
  const available = product.stock > 0;
  const lowStock = available && product.stock <= 5;
  const colors = [...new Set((product.variants || []).map((variant) => variant.color))];
  const sizes = [...new Set((product.variants || []).filter((variant) => variant.stock > 0).map((variant) => variant.size))];
  const productPath = `/products/${product._id}`;
  const hasOptions = Boolean(product.variants?.length);

  return (
    <article className="group min-w-0 rounded-[1.35rem] border border-[#d7d0c4] bg-[#f8f6f1] p-2.5 transition duration-500 hover:-translate-y-1.5 hover:border-[#b8ad9d] hover:shadow-[0_24px_60px_rgba(20,32,25,.13)] sm:p-3">
      <Link to={productPath} className="relative block aspect-[4/5] overflow-hidden rounded-[1rem] bg-[#e5dfd5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52644f]">
        <ProductVisual product={product} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#142019]/45 via-transparent to-[#142019]/5 opacity-60 transition duration-500 group-hover:opacity-100" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-[.15em] shadow-sm backdrop-blur-md ${available ? "bg-[#f8f6f1]/92 text-[#142019]" : "bg-[#142019] text-white"}`}>
            {lowStock ? `Last ${product.stock}` : available ? "New arrival" : "Sold out"}
          </span>
          {product.fit && <span className="rounded-full border border-white/30 bg-[#142019]/55 px-3 py-1.5 text-[9px] font-black uppercase tracking-[.14em] text-white backdrop-blur-md">{product.fit}</span>}
        </div>

        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <span className="flex items-center justify-between rounded-full bg-[#f8f6f1] py-2.5 pl-4 pr-2 text-[10px] font-black uppercase tracking-[.16em] text-[#142019] shadow-[0_8px_24px_rgba(20,32,25,.18)]">
            <span>{hasOptions ? "Choose your fit" : "View details"}</span>
            <span aria-hidden="true" className="h-px w-7 bg-[#142019] transition-all duration-300 group-hover:w-10" />
          </span>
        </div>
      </Link>

      <div className="px-1.5 pb-1 pt-4 sm:px-2">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-[9px] font-black uppercase tracking-[.2em] text-[#52644f]">{product.category}</p>
          <span className="flex shrink-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-stone-500"><i className={`h-1.5 w-1.5 rounded-full ${available ? "bg-[#6b7d5a]" : "bg-stone-400"}`} />{available ? "Available" : "Unavailable"}</span>
        </div>

        <div className="mt-2.5 flex min-h-14 items-start justify-between gap-4">
          <Link to={productPath} className="line-clamp-2 text-[15px] font-black leading-5 text-[#142019] transition hover:text-[#52644f] sm:text-base">{product.name}</Link>
          <p className="shrink-0 text-[15px] font-black text-[#142019]">{money.format(product.price)}</p>
        </div>
        <p className="truncate text-[11px] text-stone-500">{product.material || product.brand || "Premium everyday menswear"}</p>

        <div className="mt-4 flex min-h-8 items-center justify-between gap-3 border-t border-[#ddd6cb] pt-3">
          <div className="flex items-center gap-2" aria-label={colors.length ? `Available colors: ${colors.join(", ")}` : undefined}>
            {colors.slice(0, 4).map((color) => <span key={color} title={color} className="h-3.5 w-3.5 rounded-full border border-black/15 ring-2 ring-[#f8f6f1] outline outline-1 outline-stone-300" style={{ backgroundColor: swatchColor(color) }} />)}
            {colors.length > 4 && <span className="text-[10px] font-bold text-stone-500">+{colors.length - 4}</span>}
            {!colors.length && <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Essential</span>}
          </div>
          {sizes.length > 0 && <p className="truncate text-[9px] font-black uppercase tracking-[.11em] text-stone-500">{sizes.join(" · ")}</p>}
        </div>

        {!hasOptions && <button onClick={() => onAdd(product)} disabled={!available || adding} className="group/add mt-3 flex w-full items-center justify-between rounded-full bg-[#142019] px-4 py-2.5 text-[10px] font-black uppercase tracking-[.15em] text-white transition hover:bg-[#52644f] disabled:cursor-not-allowed disabled:bg-stone-300"><span>{adding ? "Adding..." : available ? "Add to bag" : "Unavailable"}</span><span aria-hidden="true" className="h-px w-5 bg-[#c5a46d] transition-all group-hover/add:w-8" /></button>}
      </div>
    </article>
  );
}

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [addingId, setAddingId] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/products");
      setProducts(data.products || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We could not load the store right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "all");
    setInStockOnly(params.get("stock") === "true");
  }, [location.search]);

  const categories = useMemo(
    () => ["all", ...new Set(products.map(({ category }) => category).filter(Boolean))],
    [products]
  );

  const categoryCounts = useMemo(
    () => products.reduce((counts, product) => ({ ...counts, [product.category]: (counts[product.category] || 0) + 1 }), {}),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = products.filter(
      (product) =>
        (!query || [product.name, product.brand, product.category].some((value) => value?.toLowerCase().includes(query))) &&
        (category === "all" || product.category === category) &&
        (!inStockOnly || product.stock > 0)
    );

    return [...result].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      return 0;
    });
  }, [products, search, category, inStockOnly, sort]);

  const newArrivals = useMemo(() => {
    const latest = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const seenCategories = new Set();
    return latest.filter((product) => {
      if (seenCategories.has(product.category)) return false;
      seenCategories.add(product.category);
      return true;
    }).slice(0, 4);
  }, [products]);

  const catalogColumns = visibleProducts.length >= 4 ? "lg:grid-cols-4" : visibleProducts.length === 3 ? "lg:grid-cols-3" : visibleProducts.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-1";
  const catalogFillers = [
    { label: "Fit guide / 01", title: "Find your shape.", copy: "Compare relaxed and oversized silhouettes, then choose the room that feels right.", category: "Baggy T-Shirts", action: "Explore relaxed fits" },
    { label: "Texture edit / 02", title: "A sharper casual.", copy: "Open collars and considered knits for days that need more than a basic tee.", category: "Polo Shirts", action: "Explore knit polos" },
    { label: "Move edit / 03", title: "Built for motion.", copy: "Breathable performance layers made to work from the court to the everyday rotation.", category: "Sport T-Shirts", action: "Explore sport" },
  ].slice(0, (4 - (visibleProducts.length % 4)) % 4);

  async function addToCart(product) {
    if (product.variants?.length) return navigate(`/products/${product._id}`);
    if (!localStorage.getItem("token")) return navigate("/login");

    try {
      setAddingId(product._id);
      setNotice("");
      await api.post("/cart", { productId: product._id, quantity: 1 });
      setNotice(`${product.name} was added to your cart.`);
    } catch (requestError) {
      setNotice(requestError.response?.data?.message || "Could not add this product.");
    } finally {
      setAddingId("");
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setInStockOnly(false);
    setSort("featured");
  }

  return (
    <main className="bg-[#ede8df] text-[#142019]">
      <HeroSlider productCount={products.length} categoryCount={categories.length - 1} />

      <section aria-label="Store benefits" className="border-b border-white/10 bg-[#142019] text-white">
        <div className="mx-auto grid max-w-7xl divide-y divide-white/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[["Complimentary delivery", "On orders above Rs 5,000"], ["Easy exchanges", "Simple size and fit changes"], ["Secure checkout", "Protected payment and account data"]].map(([title, text]) => (
            <div key={title} className="flex items-center gap-3 py-4 sm:px-6 first:pl-0 last:pr-0"><span aria-hidden="true" className="h-7 w-px bg-[#c5a46d]" /><div><p className="text-xs font-bold uppercase tracking-[.14em]">{title}</p><p className="mt-0.5 text-xs text-stone-400">{text}</p></div></div>
          ))}
        </div>
      </section>

      <nav aria-label="Explore the landing page" className="border-b border-[#d2cabd] bg-[#f8f6f1]">
        <div className="mx-auto flex max-w-[1600px] overflow-x-auto px-5 sm:px-8 lg:grid lg:grid-cols-6">
          {pageChapters.map(([number, label, target], index) => <a key={target} href={target} className={`group flex min-w-[155px] items-center gap-3 border-[#ddd6cb] py-4 pr-5 transition hover:bg-[#eee9e0] lg:min-w-0 lg:px-5 lg:py-5 ${index ? "border-l" : ""}`}><span className="text-[9px] font-black tracking-[.16em] text-[#c5a46d]">{number}</span><span className="text-[10px] font-black uppercase tracking-[.14em] text-[#485448] transition group-hover:text-[#142019]">{label}</span></a>)}
        </div>
      </nav>

      <section id="shop-edits" className="editorial-tone scroll-mt-44">
        <div className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-6 border-t border-stone-300 pt-7 sm:grid-cols-[1fr_auto] sm:items-end"><div><div className="flex items-center gap-3"><span className="h-px w-10 bg-[#c5a46d]" /><p className="text-[11px] font-black uppercase tracking-[.28em] text-[#52644f]">Seasonal wardrobe / 2026</p></div><h2 className="mt-4 text-4xl font-black uppercase leading-none tracking-[-.04em] text-[#142019] sm:text-5xl">Shop the edit</h2><p className="mt-4 max-w-xl text-sm leading-6 text-stone-600">Three ways into the collection, curated by silhouette, texture, and the way you actually dress.</p></div><div className="flex items-end gap-6"><p className="hidden text-right text-[10px] font-bold uppercase leading-5 tracking-[.18em] text-stone-400 lg:block">03 collections<br />One wardrobe</p><a href="#products" className="group inline-flex items-center gap-3 border-b border-[#142019] pb-1 text-xs font-black uppercase tracking-wider text-[#142019] transition hover:border-[#c5a46d] hover:text-[#52644f]">View all products <span aria-hidden="true" className="h-px w-6 bg-[#142019] transition-all group-hover:w-9" /></a></div></div>
        <div className="mt-10 grid gap-4 md:min-h-[820px] md:grid-cols-12 md:grid-rows-2 lg:gap-5">
          {collectionEdits.map((edit, index) => (
            <TiltCard key={edit.title} image={edit.image} alt={`Men's ${edit.title.toLowerCase()} collection`} topLabel={`E—Edit 0${index + 1}`} onClick={() => { setCategory(edit.category); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} maxRotate={4} imageTravel={7} hoverScale={1.025} className={`min-h-[500px] bg-stone-200 md:min-h-0 ${index === 0 ? "md:col-span-8 md:row-span-2" : "md:col-span-4"}`}>
              <div className={`text-white ${index === 0 ? "p-7 sm:p-10" : "p-6"}`}><p className="text-[10px] font-black uppercase tracking-[.22em] text-[#d8c39c]">{edit.label}</p><h3 className={`mt-3 font-black uppercase leading-none tracking-[-.035em] ${index === 0 ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>{edit.title}</h3><p className={`mt-4 leading-6 text-stone-200 ${index === 0 ? "max-w-md text-sm sm:text-base" : "max-w-sm text-sm"}`}>{edit.copy}</p><span className="mt-6 inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[.2em]">Explore collection <i className="h-px w-8 bg-[#c5a46d] transition-all duration-300 group-hover:w-14" /></span></div>
            </TiltCard>
          ))}
        </div>
        </div>
      </section>

      <section id="streetwear" className="campaign-tone relative isolate scroll-mt-44 overflow-hidden text-[#f8f6f1]">
        <div className="border-y border-white/15 bg-[#142019] py-3 text-[#d8c39c]">
          <div className="genz-ticker flex w-max gap-8 text-xs font-black uppercase tracking-[.25em]">
            {[0, 1].map((group) => <div key={group} aria-hidden={group === 1} className="flex gap-8">{["New drop", "Oversized energy", "Texture season", "Wear it your way", "Limited rotation"].map((item) => <span key={item} className="flex items-center gap-8 whitespace-nowrap">{item}<i className="h-1.5 w-1.5 rotate-45 bg-[#c5a46d]" /></span>)}</div>)}
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[.8fr_1.2fr]">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:py-20">
            <p className="text-xs font-black uppercase tracking-[.28em] text-[#d8c39c]">E—Drop 01</p>
            <h2 className="mt-5 text-5xl font-black uppercase leading-[.86] tracking-[-.06em] sm:text-7xl">Not basic.<br /><span className="text-[#d8c39c]">Never boring.</span></h2>
            <p className="mt-7 max-w-md text-base font-medium leading-7 text-[#ebe6dc]">Big silhouettes, tactile knits, and low-effort fits for lectures, late plans, and everything between.</p>
            <div className="mt-7 flex flex-wrap gap-2">{["#BaggyFits", "#CampusCore", "#KnitSeason", "#DailyRotation"].map((tag) => <span key={tag} className="rounded-full border border-[#d8c39c]/60 bg-[#142019]/20 px-3.5 py-2 text-xs font-black tracking-wide text-[#f8f6f1] backdrop-blur-sm">{tag}</span>)}</div>
            <button onClick={() => { setCategory("Baggy T-Shirts"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group mt-9 flex w-fit items-center gap-4 bg-[#c5a46d] px-6 py-4 text-sm font-black uppercase tracking-wider text-[#142019] shadow-[6px_6px_0_rgba(20,32,25,.45)] transition hover:-translate-y-1 hover:bg-[#f8f6f1] hover:shadow-[9px_9px_0_rgba(20,32,25,.45)]">Shop the drop <span aria-hidden="true" className="h-px w-8 bg-[#142019] transition-all group-hover:w-12" /></button>
          </div>
          <div className="grid min-h-[580px] grid-cols-2 gap-2 bg-[#142019] p-2">
            <button onClick={() => { setCategory("Baggy T-Shirts"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group relative overflow-hidden bg-[#ddd7cc] text-left"><img src={baggyLifestyle} alt="Model wearing an oversized charcoal T-shirt" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute bottom-4 left-4 flex items-center gap-3 bg-[#f8f6f1] px-3 py-2 text-xs font-black uppercase tracking-wider text-[#142019]">Oversized tees<i className="h-px w-5 bg-[#142019]" /></span></button>
            <button onClick={() => { setCategory("Polo Shirts"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group relative mt-16 overflow-hidden bg-[#ddd7cc] text-left"><img src={poloLifestyle} alt="Model wearing a textured olive polo" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute bottom-4 left-4 flex items-center gap-3 bg-[#c5a46d] px-3 py-2 text-xs font-black uppercase tracking-wider text-[#142019]">Knit polos<i className="h-px w-5 bg-[#142019]" /></span></button>
          </div>
        </div>
      </section>

      <section id="performance" className="relative isolate scroll-mt-44 overflow-hidden bg-[#142019] text-white">
        <img src={sportsCampaign} alt="Two friends wearing blue and graphite sports T-shirts after basketball" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#142019] via-[#142019]/95 to-[#142019]/10" />
        <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center px-6 py-16 lg:grid-cols-2">
          <div className="max-w-xl">
            <div className="flex items-center gap-3"><span className="rounded-full bg-[#c5a46d] px-3 py-1.5 text-[10px] font-black uppercase tracking-[.2em] text-[#142019]">Move / 01</span><span className="text-xs font-bold uppercase tracking-[.22em] text-stone-300">Gen Z performance</span></div>
            <h2 className="mt-6 text-5xl font-black uppercase leading-[.92] tracking-[-.05em] sm:text-7xl">From court<br />to <span className="text-[#c5a46d]">campus.</span></h2>
            <p className="mt-6 max-w-md text-base leading-7 text-stone-200">Technical tees that breathe, stretch, and still look right after the last whistle. Sport function, everyday energy.</p>
            <div className="mt-7 grid max-w-md grid-cols-3 gap-2">{[["AIR", "Breathable"], ["4-WAY", "Stretch"], ["DRY", "Fast wicking"]].map(([value, label]) => <div key={value} className="border border-white/15 bg-white/5 p-3 backdrop-blur"><strong className="block text-lg font-black text-[#c5a46d]">{value}</strong><span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-stone-300">{label}</span></div>)}</div>
            <button onClick={() => { setCategory("Sport T-Shirts"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group mt-9 inline-flex items-center gap-4 bg-[#c5a46d] px-6 py-4 text-sm font-black uppercase tracking-wider text-[#142019] transition hover:-translate-y-1 hover:bg-[#f8f6f1]">Shop sport tees <span aria-hidden="true" className="h-px w-8 bg-[#142019] transition-all group-hover:w-12" /></button>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 hidden border-l border-t border-white/15 bg-[#142019]/70 px-7 py-4 text-xs font-black uppercase tracking-[.24em] text-[#c5a46d] backdrop-blur md:block">Built to move / Styled to stay</div>
      </section>

      <section id="bundle-edit" className="scroll-mt-44 border-t border-[#d2cabd] bg-[#e4ded4] pb-6 pt-6 lg:pb-8 lg:pt-8">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
          <div className="mb-8 flex flex-col gap-5 border-t border-[#bdb4a7] pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-[10px] font-black uppercase tracking-[.28em] text-[#52644f]">The essential bundle / 01</p><h2 className="mt-3 text-3xl font-black uppercase tracking-[-.04em] text-[#142019] sm:text-5xl">A week of tees, resolved.</h2></div>
            <p className="max-w-md text-sm leading-6 text-stone-600">A considered three-pack for the men who want fewer decisions and a stronger everyday rotation.</p>
          </div>

          <div className="grid overflow-hidden border border-[#bdb4a7] bg-[#142019] lg:grid-cols-[1.15fr_.85fr]">
            <div className="group relative min-h-[460px] overflow-hidden bg-[#c8c1b6] sm:min-h-[620px] lg:min-h-[720px]">
              <img src={teeBundle} alt="Male model wearing a grey oversized T-shirt beside a folded neutral T-shirt bundle" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[38%_center] transition duration-1000 group-hover:scale-[1.015]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142019]/55 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-8">
                <div><p className="text-[9px] font-black uppercase tracking-[.22em] text-[#d8c39c]">The weekly uniform</p><p className="mt-2 max-w-sm text-sm leading-6 text-stone-200">One silhouette. A neutral palette designed to work together.</p></div>
                <span className="hidden border border-white/30 bg-[#142019]/45 px-3 py-2 text-[9px] font-black uppercase tracking-[.16em] backdrop-blur sm:block">Bundle 01 / 03 pieces</span>
              </div>
            </div>

            <div className="flex flex-col justify-center bg-[#142019] p-6 text-white sm:p-10 lg:p-14 xl:p-20">
              <div className="flex items-center gap-3"><span className="h-px w-10 bg-[#c5a46d]" /><p className="text-[10px] font-black uppercase tracking-[.25em] text-[#c5a46d]">Men only / Bundle edit</p></div>
              <h3 className="mt-7 text-4xl font-black uppercase leading-[.9] tracking-[-.05em] sm:text-6xl xl:text-7xl">One fit.<br /><span className="text-[#c5a46d]">Three moods.</span></h3>
              <p className="mt-7 max-w-lg text-sm leading-7 text-stone-300 sm:text-base">Build the week in one move. Three oversized essentials with the same reliable drape, made to rotate across work, campus, and the weekend.</p>

              <div className="mt-8 border-y border-white/15 py-6">
                <div className="flex items-center justify-between gap-5"><p className="text-[10px] font-black uppercase tracking-[.2em] text-stone-400">Bundle palette</p><p className="text-[10px] font-bold uppercase tracking-[.16em] text-stone-300">Black / Stone / Olive</p></div>
                <div className="mt-4 flex gap-2" aria-label="Bundle colors: black, stone, and olive"><span title="Black" className="h-7 w-7 rounded-full border border-white/30 bg-[#171916]" /><span title="Stone" className="h-7 w-7 rounded-full border border-white/30 bg-[#c8c0b4]" /><span title="Olive" className="h-7 w-7 rounded-full border border-white/30 bg-[#66705a]" /></div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/15 border-b border-white/15 py-6">{[["03", "Everyday tees"], ["S–XXL", "Consistent sizing"], ["1 FIT", "Relaxed shape"]].map(([value, label]) => <div key={value} className="min-w-0 px-3 first:pl-0 last:pr-0"><strong className="block text-lg font-black text-[#d8c39c] sm:text-xl">{value}</strong><span className="mt-1 block text-[8px] font-bold uppercase leading-4 tracking-[.12em] text-stone-400 sm:text-[9px]">{label}</span></div>)}</div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button onClick={() => { setCategory("Oversized Tee Packs"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group flex items-center justify-between gap-5 bg-[#f8f6f1] px-6 py-4 text-xs font-black uppercase tracking-[.14em] text-[#142019] transition hover:bg-[#c5a46d] sm:w-fit">Shop the bundle <span aria-hidden="true" className="h-px w-8 bg-[#142019] transition-all group-hover:w-12" /></button>
                <button onClick={() => { setCategory("Oversized Tee Packs"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="border border-white/25 px-6 py-4 text-xs font-black uppercase tracking-[.14em] text-white transition hover:border-[#c5a46d] hover:text-[#c5a46d]">View sizes</button>
              </div>
              <p className="mt-5 text-[10px] leading-5 text-stone-500">Individual size and color availability is shown before adding to bag.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Continue shopping" className="border-y border-white/10 bg-[#142019] text-white">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-7">
          <div className="flex items-center gap-4"><span className="h-px w-10 bg-[#c5a46d]" /><div><p className="text-[9px] font-black uppercase tracking-[.24em] text-[#c5a46d]">Continue the rotation</p><p className="mt-1 text-sm font-semibold text-stone-200">Move from essentials into the latest seasonal edit.</p></div></div>
          <div className="flex gap-2 overflow-x-auto pb-1 lg:pb-0">{[["Shirts", "Casual"], ["Oversized tees", "Baggy T-Shirts"], ["Knit polos", "Polo Shirts"], ["Sport", "Sport T-Shirts"]].map(([label, value]) => <button key={value} onClick={() => { setCategory(value); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="shrink-0 border border-white/20 px-4 py-2.5 text-[9px] font-black uppercase tracking-[.15em] text-stone-200 transition hover:border-[#c5a46d] hover:bg-[#c5a46d] hover:text-[#142019]">{label}</button>)}</div>
        </div>
      </section>

      {!loading && newArrivals.length > 0 && <section id="latest-drop" className="scroll-mt-44 border-b border-[#d2cabd] bg-[#e9e3da] pb-16 pt-6 lg:pb-24 lg:pt-8">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
          <div className="grid overflow-hidden border border-[#2b392f] bg-[#142019] text-white lg:min-h-[600px] lg:grid-cols-[.95fr_.8fr_.45fr]">
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:p-14 xl:p-16">
              <div>
                <div className="flex items-center gap-3"><span className="h-px w-10 bg-[#c5a46d]" /><p className="text-[10px] font-black uppercase tracking-[.28em] text-[#c5a46d]">The latest drop / 02</p></div>
                <h2 className="mt-7 max-w-2xl text-4xl font-black uppercase leading-[.9] tracking-[-.05em] sm:text-6xl xl:text-7xl">New pieces.<br />Same strong<br /><span className="text-[#c5a46d]">rotation.</span></h2>
                <p className="mt-7 max-w-lg text-sm leading-7 text-stone-300 sm:text-base">A focused edit of oversized essentials, performance layers, textured polos, and relaxed shirts—selected across the newest collections.</p>
              </div>
              <div className="mt-10 flex items-center gap-4 border-t border-white/15 pt-5"><span className="text-[10px] font-black uppercase tracking-[.2em] text-stone-400">Curated for</span><span className="text-[10px] font-bold uppercase tracking-[.16em] text-stone-200">Campus / Work / Weekend</span></div>
            </div>

            <Link to={`/products/${newArrivals[0]._id}`} className="group relative min-h-[520px] overflow-hidden border-t border-white/10 bg-[#d8d1c6] lg:min-h-0 lg:border-l lg:border-t-0">
              <ProductVisual product={newArrivals[0]} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142019]/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-[9px] font-black uppercase tracking-[.22em] text-[#d8c39c]">Featured from the drop</p>
                <div className="mt-3 flex items-end justify-between gap-5"><div><h3 className="text-xl font-black text-white sm:text-2xl">{newArrivals[0].name}</h3><p className="mt-1 text-xs text-stone-300">{newArrivals[0].category}</p></div><span aria-hidden="true" className="mb-2 h-px w-10 bg-[#c5a46d] transition-all group-hover:w-16" /></div>
              </div>
            </Link>

            <div className="flex flex-col justify-between border-t border-white/10 bg-[#1b2a21] p-7 sm:p-10 lg:border-l lg:border-t-0 xl:p-12">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.22em] text-stone-400">Drop notes</p>
                <div className="mt-7 space-y-7">
                  <div className="border-b border-white/15 pb-6"><strong className="text-4xl font-black text-[#c5a46d]">0{newArrivals.length}</strong><span className="mt-2 block text-[9px] font-bold uppercase tracking-[.16em] text-stone-400">Fresh categories</span></div>
                  <div className="border-b border-white/15 pb-6"><strong className="text-3xl font-black text-white">S–XXL</strong><span className="mt-2 block text-[9px] font-bold uppercase tracking-[.16em] text-stone-400">Inclusive sizing</span></div>
                  <div><strong className="text-xl font-black text-white">Seasonal edit</strong><span className="mt-2 block text-[9px] font-bold uppercase tracking-[.16em] text-stone-400">New-arrival selection</span></div>
                </div>
              </div>
              <button onClick={() => { setSort("newest"); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group mt-10 flex w-full items-center justify-between bg-[#c5a46d] px-5 py-4 text-[10px] font-black uppercase tracking-[.16em] text-[#142019] transition hover:bg-[#f8f6f1]">View the full drop <span aria-hidden="true" className="h-px w-7 bg-[#142019] transition-all group-hover:w-10" /></button>
            </div>
          </div>

          <div className="border-x border-b border-[#c8c0b4] bg-[#f8f6f1] p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between border-b border-[#d8d0c4] pb-4"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#52644f]">Shop the drop</p><p className="mt-1 text-xs text-stone-500">Four new-season directions, selected for a complete rotation.</p></div><span className="hidden text-[9px] font-bold uppercase tracking-[.16em] text-stone-400 sm:block">Edition 02 / 2026</span></div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{newArrivals.map((product, index) => <div key={product._id} className={index ? "border-t border-[#d8d0c4] pt-5 sm:border-t-0 sm:pt-0" : ""}><div className="mb-3 flex items-center justify-between"><span className="text-[9px] font-black uppercase tracking-[.2em] text-[#52644f]">0{index + 1} / New</span><span className="h-1.5 w-1.5 rounded-full bg-[#c5a46d]" /></div><ProductCard product={product} adding={addingId === product._id} onAdd={addToCart} /></div>)}</div>
          </div>
        </div>
      </section>}

      <section id="products" className="mx-auto max-w-[1600px] scroll-mt-44 px-5 pb-16 pt-6 sm:px-8 lg:pb-24 lg:pt-8">
        <div className="grid gap-6 border-t border-stone-300 pt-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <div><div className="flex items-center gap-3"><span className="h-px w-10 bg-[#c5a46d]" /><p className="text-[11px] font-black uppercase tracking-[.28em] text-[#52644f]">The complete wardrobe</p></div><h2 className="mt-4 text-4xl font-black uppercase leading-none tracking-[-.04em] text-[#142019] sm:text-5xl">Find your next rotation</h2><p className="mt-4 max-w-2xl text-sm leading-6 text-stone-600">Explore every shirt, oversized tee, knit polo, performance layer, and multipack by category, availability, and price.</p></div>
          <div className="flex items-center gap-5 text-right"><div><strong className="block text-3xl font-black text-[#142019]">{visibleProducts.length}</strong><span className="text-[10px] font-bold uppercase tracking-[.18em] text-stone-500">Styles shown</span></div><span className="h-10 w-px bg-stone-300" /><div><strong className="block text-3xl font-black text-[#c5a46d]">{categories.length - 1}</strong><span className="text-[10px] font-bold uppercase tracking-[.18em] text-stone-500">Collections</span></div></div>
        </div>

        <div className="mt-10 border border-[#cec6ba] bg-[#f2ede4] shadow-[0_18px_55px_rgba(20,32,25,.08)]">
          <div className="grid border-b border-stone-300 lg:grid-cols-[1fr_240px_210px]">
            <label htmlFor="collection-search" className="group flex min-w-0 items-center gap-4 bg-white px-5 transition focus-within:bg-[#faf9f6] lg:border-r lg:border-stone-300"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5 shrink-0 text-stone-400 group-focus-within:text-[#52644f]"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg><span className="sr-only">Search the collection</span><input id="collection-search" name="collectionSearch" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product, category, or collection" className="min-w-0 flex-1 bg-transparent py-5 text-sm text-[#142019] outline-none placeholder:text-stone-400" />{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="grid h-8 w-8 shrink-0 place-items-center text-lg text-stone-400 hover:text-[#142019]">×</button>}</label>
            <label htmlFor="product-sort" className="flex items-center gap-3 border-t border-stone-300 bg-white px-5 lg:border-t-0 lg:border-r"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-stone-400"><path d="M4 7h16M7 12h10M10 17h4" /></svg><span className="sr-only">Sort products</span><select id="product-sort" name="productSort" value={sort} onChange={(event) => setSort(event.target.value)} className="min-w-0 flex-1 bg-transparent py-5 text-xs font-black uppercase tracking-wider text-[#142019] outline-none"><option value="featured">Featured</option><option value="newest">Newest first</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option></select></label>
            <label htmlFor="in-stock-only" className="flex cursor-pointer items-center justify-between gap-4 border-t border-stone-300 bg-white px-5 py-4 text-[#142019] transition hover:bg-[#f1f4ed] lg:border-t-0"><span><span className="block text-xs font-black uppercase tracking-wider">In stock only</span><span className="mt-1 block text-[10px] text-stone-500">Ready to dispatch</span></span><input id="in-stock-only" name="inStockOnly" type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} className="peer sr-only" /><span className="relative h-6 w-11 rounded-full bg-stone-300 transition peer-checked:bg-[#52644f] peer-focus-visible:ring-4 peer-focus-visible:ring-[#dce5d8] after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" /></label>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4"><p className="text-[10px] font-black uppercase tracking-[.22em] text-stone-500">Shop by collection</p>{(search || category !== "all" || inStockOnly) && <button onClick={clearFilters} className="text-[10px] font-black uppercase tracking-wider text-[#52644f] underline decoration-[#c5a46d] underline-offset-4">Clear filters</button>}</div>
            <label htmlFor="mobile-category" className="mt-4 block sm:hidden"><span className="sr-only">Choose a collection</span><select id="mobile-category" name="mobileCategory" value={category} onChange={(event) => setCategory(event.target.value)} className="w-full border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-[#142019] outline-none focus:border-[#52644f]">{categories.map((item) => <option key={item} value={item}>{item === "all" ? `All products (${products.length})` : `${item} (${categoryCounts[item] || 0})`}</option>)}</select></label>
            <div className="mt-4 hidden flex-wrap gap-2 sm:flex">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`flex items-center gap-2 border px-4 py-2.5 text-xs font-black uppercase tracking-wide transition ${category === item ? "border-[#142019] bg-[#142019] text-white" : "border-stone-300 bg-white text-stone-600 hover:border-[#52644f] hover:text-[#142019]"}`}><span>{item === "all" ? "All products" : item}</span><span className={`text-[10px] ${category === item ? "text-[#d8c39c]" : "text-stone-400"}`}>{item === "all" ? products.length : categoryCounts[item] || 0}</span></button>)}</div>
          </div>
        </div>

        {notice && <div className="mt-5 flex items-center justify-between rounded-xl bg-[#e8eee5] px-4 py-3 text-sm text-[#3f513d]"><span>{notice}</span><button onClick={() => setNotice("")} className="font-bold">×</button></div>}

        {loading ? (
          <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">{Array.from({ length: 10 }).map((_, index) => <div key={index} className="animate-pulse overflow-hidden border border-stone-300 bg-[#f1ece3]"><div className="h-64 bg-stone-300" /><div className="space-y-3 p-5"><div className="h-3 w-20 bg-stone-300" /><div className="h-5 bg-stone-300" /><div className="h-10 bg-stone-300" /></div></div>)}</div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-10 text-center"><h3 className="text-lg font-bold text-red-800">Products could not be loaded</h3><p className="mt-2 text-red-600">{error}</p><button onClick={fetchProducts} className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white">Try again</button></div>
        ) : visibleProducts.length ? (
          <><div className="mt-9 flex items-center justify-between border-b border-stone-300 pb-4 text-sm"><span className="font-semibold text-stone-600"><strong className="text-[#142019]">{visibleProducts.length}</strong> product{visibleProducts.length !== 1 && "s"} found</span>{visibleProducts.length !== products.length && <button onClick={clearFilters} className="font-bold text-[#52644f] hover:underline">Clear filters</button>}</div><div className={`mt-6 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 ${catalogColumns}`}>{visibleProducts.map((product) => <ProductCard key={product._id} product={product} adding={addingId === product._id} onAdd={addToCart} />)}{visibleProducts.length >= 4 && catalogFillers.map((item, index) => <article key={item.label} className={`hidden min-h-[560px] flex-col justify-between border border-[#344238] p-7 text-white lg:flex ${index % 2 ? "bg-[#52644f]" : "bg-[#142019]"}`}><div><div className="flex items-center justify-between"><p className="text-[9px] font-black uppercase tracking-[.22em] text-[#c5a46d]">{item.label}</p><span className="h-1.5 w-1.5 rounded-full bg-[#c5a46d]" /></div><div className="mt-24"><span className="block h-px w-12 bg-[#c5a46d]" /><h3 className="mt-6 text-4xl font-black uppercase leading-[.92] tracking-[-.05em]">{item.title}</h3><p className="mt-5 text-sm leading-7 text-stone-300">{item.copy}</p></div></div><div><div className="mb-6 flex gap-2">{["S", "M", "L", "XL", "XXL"].map((size) => <span key={size} className="grid h-8 min-w-8 place-items-center border border-white/20 px-1 text-[9px] font-bold text-stone-300">{size}</span>)}</div><button onClick={() => { setCategory(item.category); document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }); }} className="group flex w-full items-center justify-between border-t border-white/25 pt-5 text-[10px] font-black uppercase tracking-[.16em] text-white transition hover:text-[#c5a46d]">{item.action}<span aria-hidden="true" className="h-px w-7 bg-[#c5a46d] transition-all group-hover:w-11" /></button></div></article>)}</div></>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[#c8c0b4] bg-[#f8f6f1] p-12 text-center"><span className="mx-auto block h-px w-12 bg-[#52644f]" /><h3 className="mt-5 text-xl font-bold text-[#142019]">No products found</h3><p className="mt-2 text-stone-500">Try another search or reset your filters.</p><button onClick={clearFilters} className="mt-5 rounded-xl bg-[#142019] px-5 py-2.5 font-semibold text-white hover:bg-[#52644f]">Reset filters</button></div>
        )}
      </section>
    </main>
  );
}

export default Home;
