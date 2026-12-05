import { Link, useLocation } from "react-router-dom";

const promises = [
  ["01", "Secure checkout", "Protected payments and account sessions"],
  ["02", "Delivery in Pakistan", "Complimentary above Rs 5,000"],
  ["03", "Simple exchanges", "Straightforward size and fit changes"],
  ["04", "Order visibility", "Updates available inside My Orders"],
];

const navigation = [
  ["Shop", [["New arrivals", "/#products"], ["Oversized tees", "/?category=Baggy%20T-Shirts#products"], ["Knit polos", "/?category=Polo%20Shirts#products"], ["Sport T-shirts", "/?category=Sport%20T-Shirts#products"], ["Multipacks", "/?category=Oversized%20Tee%20Packs#products"]]],
  ["Discover", [["Shop all", "/#products"], ["Ready to ship", "/?stock=true#products"], ["The bundle edit", "/#bundle-edit"], ["Latest collection", "/#products"]]],
];

function Footer() {
  const location = useLocation();
  const year = new Date().getFullYear();
  const isLoggedIn = Boolean(localStorage.getItem("token"));
  const accountLinks = isLoggedIn
    ? [["My orders", "/my-orders"], ["Shopping bag", "/cart"], ["Continue shopping", "/#products"]]
    : [["Sign in", "/login"], ["Create account", "/register"], ["Continue shopping", "/#products"]];
  const footerNavigation = [navigation[0], [isLoggedIn ? "Your account" : "Account", accountLinks], navigation[1]];

  return (
    <footer className="overflow-hidden bg-[#142019] text-stone-300">
      <section className="border-b border-white/10 bg-[#c5a46d] text-[#142019]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-7 px-5 py-10 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:py-14">
          <div><p className="text-[10px] font-black uppercase tracking-[.28em]">The next rotation</p><h2 className="mt-4 max-w-4xl text-4xl font-black uppercase leading-[.9] tracking-[-.055em] sm:text-6xl lg:text-7xl">Dress with less effort.<br />Wear it with more intent.</h2></div>
          <div className="max-w-sm lg:text-right"><p className="text-sm font-semibold leading-6 text-[#2f3c32]">Modern menswear, considered by fit, texture, and the way it works in real life.</p><Link to="/#products" className="group mt-6 inline-flex items-center gap-4 border-b-2 border-[#142019] pb-2 text-[11px] font-black uppercase tracking-[.17em]">Shop the collection<span aria-hidden="true" className="h-px w-8 bg-[#142019] transition-all group-hover:w-12" /></Link></div>
        </div>
      </section>

      <section aria-label="Customer promises" className="border-b border-white/10 bg-[#1b2a21]">
        <div className="mx-auto grid max-w-[1600px] sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(([number, title, text], index) => <div key={title} className={`flex gap-4 border-white/10 px-5 py-6 sm:px-8 lg:py-8 ${index > 0 ? "border-t sm:border-t-0 sm:border-l" : ""} ${index === 2 ? "sm:border-l-0 lg:border-l" : ""}`}><span className="text-[10px] font-black tracking-[.18em] text-[#c5a46d]">{number}</span><div><p className="text-xs font-black uppercase tracking-[.12em] text-white">{title}</p><p className="mt-2 text-xs leading-5 text-stone-400">{text}</p></div></div>)}
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-5 pb-8 pt-12 sm:px-8 lg:pb-10 lg:pt-20">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.05fr_1.45fr] lg:gap-20 lg:pb-20">
          <div className="max-w-lg">
            <Link to="/" className="inline-flex items-center gap-4" aria-label="Kavaro home"><span className="relative grid h-14 w-14 place-items-center bg-[#f8f6f1] text-2xl font-black text-[#142019]">E<span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#c5a46d]" /></span><span><span className="block text-2xl font-black tracking-[-.045em] text-white">KAVARO</span><span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[.28em] text-[#c5a46d]">Modern uniform / Men</span></span></Link>
            <p className="mt-7 max-w-md text-sm leading-7 text-stone-400">A focused wardrobe of shirts, oversized tees, knit polos, performance layers, and multipacks for confident everyday dressing.</p>
            <div className="mt-8 border-l border-[#c5a46d] pl-5"><p className="text-[10px] font-black uppercase tracking-[.2em] text-stone-500">Designed around the rotation</p><p className="mt-2 text-sm font-semibold leading-6 text-stone-200">Fewer pieces. Better combinations. A consistent fit from weekday to weekend.</p></div>
          </div>

          <nav key={location.key} aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {footerNavigation.map(([heading, links]) => <div key={heading}><h2 className="border-b border-white/15 pb-3 text-[10px] font-black uppercase tracking-[.2em] text-[#c5a46d]">{heading}</h2><ul className="mt-5 space-y-3.5">{links.map(([label, to]) => <li key={label}><Link to={to} className="text-sm text-stone-400 transition hover:text-white">{label}</Link></li>)}</ul></div>)}
          </nav>
        </div>

        <div className="grid border-b border-white/10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="py-7"><p className="text-[10px] font-black uppercase tracking-[.2em] text-stone-500">Checkout and delivery</p><p className="mt-2 max-w-xl text-xs leading-5 text-stone-400">Payment choices and the final delivery total are shown before your order is placed.</p></div>
          <div className="flex flex-wrap gap-2 border-t border-white/10 py-6 lg:border-l lg:border-t-0 lg:pl-8">{["Cash on delivery", "JazzCash", "Stripe", "PKR pricing"].map((method) => <span key={method} className="border border-white/15 px-3.5 py-2 text-[9px] font-bold uppercase tracking-[.12em] text-stone-300">{method}</span>)}</div>
        </div>

        <div aria-hidden="true" className="select-none border-b border-white/10 py-7 text-center text-[clamp(2.7rem,9vw,8.7rem)] font-black uppercase leading-none tracking-[-.075em] text-[#26362b]">E—Menswear</div>

        <div className="flex flex-col gap-4 pt-7 text-[10px] uppercase tracking-[.12em] text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} E—Menswear / Pakistan</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3"><span>Prices in PKR</span><a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="transition hover:text-stone-300">Photography: Pexels</a><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group flex items-center gap-3 font-black text-stone-300 transition hover:text-[#c5a46d]">Back to top<span aria-hidden="true" className="h-px w-5 bg-[#c5a46d] transition-all group-hover:w-8" /></button></div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
