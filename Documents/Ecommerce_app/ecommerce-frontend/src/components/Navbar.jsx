import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";

const icons = {
  search: <path d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />,
  cart: <><path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20.5 7H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
  orders: <><path d="M6 2h12v20H6z" /><path d="M9 7h6M9 11h6M9 15h4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m9 18 6-6-6-6" />,
};

const priorityCategories = ["Baggy T-Shirts", "Polo Shirts", "Sport T-Shirts", "Oversized Tee Packs", "Casual", "Smart Casual"];

function Icon({ name, className = "h-5 w-5" }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{icons[name]}</svg>;
}

function readUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = readUser();
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState(priorityCategories);
  const accountRef = useRef(null);

  const adminLinks = useMemo(() => user?.role === "admin" ? [
    ["/admin/dashboard", "Dashboard"], ["/admin/products", "Products"],
    ["/admin/orders", "Orders"], ["/admin/users", "Users"],
  ] : [], [user?.role]);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
  }, [location.pathname, location.search]);

  useEffect(() => {
    api.get("/products").then(({ data }) => {
      const available = [...new Set((data.products || []).map((item) => item.category).filter(Boolean))];
      setCategories(available.length ? [...priorityCategories.filter((item) => available.includes(item)), ...available.filter((item) => !priorityCategories.includes(item))].slice(0, 6) : priorityCategories);
    }).catch(() => setCategories(priorityCategories));
  }, []);

  useEffect(() => {
    if (!token) { setCartCount(0); return undefined; }
    async function loadCartCount() {
      try {
        const { data } = await api.get("/cart");
        setCartCount((data.cart?.items || []).reduce((total, item) => total + item.quantity, 0));
      } catch { setCartCount(0); }
    }
    loadCartCount();
    window.addEventListener("cart:updated", loadCartCount);
    return () => window.removeEventListener("cart:updated", loadCartCount);
  }, [token, location.pathname]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    function closeAccount(event) {
      if (event.key === "Escape" || (event.type === "pointerdown" && !accountRef.current?.contains(event.target))) setAccountOpen(false);
    }
    document.addEventListener("pointerdown", closeAccount);
    document.addEventListener("keydown", closeAccount);
    return () => {
      document.removeEventListener("pointerdown", closeAccount);
      document.removeEventListener("keydown", closeAccount);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeMenu(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", closeMenu);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeMenu);
    };
  }, [menuOpen]);

  function submitSearch(event) {
    event.preventDefault();
    const value = search.trim();
    navigate(value ? `/?search=${encodeURIComponent(value)}#products` : "/#products");
    setMenuOpen(false);
  }

  async function logout() {
    try { await api.delete("/auth/logout"); } catch { /* Clear an already-expired local session. */ }
    ["token", "user", "lastActivityAt"].forEach((key) => localStorage.removeItem(key));
    setCartCount(0);
    navigate("/login");
  }

  const categoryUrl = (category) => `/?category=${encodeURIComponent(category)}#products`;
  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get("category");
  const hasSearch = searchParams.has("search");
  const stockOnly = searchParams.get("stock") === "true";

  return (
    <header className="sticky top-0 z-50 border-b border-[#d2cabd] bg-[#f8f6f1]/95 text-[#142019] shadow-[0_12px_36px_rgba(20,32,25,.07)] backdrop-blur-xl">
      <div className="bg-[#142019] text-[#eee9df]">
        <div className="mx-auto flex h-8 max-w-[1600px] items-center justify-center px-4 text-[9px] font-bold uppercase tracking-[.18em] sm:px-8 sm:text-[10px] lg:justify-between">
          <span className="hidden items-center gap-2 lg:flex"><i className="h-1.5 w-1.5 rounded-full bg-[#c5a46d]" />New season now live</span>
          <span>Complimentary delivery above Rs 5,000</span>
          <span className="hidden text-stone-300 lg:block">Easy size exchanges / Secure checkout</span>
        </div>
      </div>

      <div className="mx-auto flex h-[78px] min-w-0 max-w-[1600px] items-center gap-4 px-4 sm:px-8 lg:grid lg:grid-cols-[260px_minmax(320px,1fr)_auto] lg:gap-10">
        <Link to="/" aria-label="Kavaro home" className="group flex shrink-0 items-center gap-3.5">
          <span className="relative grid h-12 w-12 place-items-center bg-[#142019] text-xl font-black text-white transition duration-300 group-hover:bg-[#52644f]">E<span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#c5a46d]" /></span>
          <span className="hidden sm:block"><span className="block text-[19px] font-black leading-none tracking-[-.045em]">KAVARO</span><span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[.28em] text-[#6d796a]">Modern uniform / Men</span></span>
        </Link>

        <form onSubmit={submitSearch} role="search" className="hidden h-11 min-w-0 items-center border-b border-[#bdb5a8] bg-transparent transition focus-within:border-[#142019] lg:flex">
          <Icon name="search" className="h-[18px] w-[18px] text-[#52644f]" />
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input id="site-search" name="siteSearch" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search shirts, polos, oversized fits..." className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-[#142019] outline-none placeholder:text-stone-400" />
          <button className="px-2 py-2 text-[9px] font-black uppercase tracking-[.18em] text-[#52644f] transition hover:text-[#142019]">Search</button>
        </form>

        <div className="relative z-10 ml-auto flex h-11 shrink-0 items-stretch border border-[#d2cabd] lg:ml-0">
          {token && <Link to="/my-orders" className="hidden items-center gap-2 border-r border-[#d2cabd] px-3.5 text-[#485448] transition hover:bg-[#e9e3da] hover:text-[#142019] md:flex"><Icon name="orders" className="h-[18px] w-[18px]" /><span className="hidden text-[10px] font-black uppercase tracking-[.12em] xl:block">Orders</span></Link>}

          {token ? <div ref={accountRef} className="relative hidden md:block">
            <button onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen} aria-controls="account-menu" aria-haspopup="true" aria-label="Open account menu" className="flex h-full items-center gap-2 border-r border-[#d2cabd] px-3 transition hover:bg-[#e9e3da]">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#dfe6da] text-xs font-black text-[#3e503d]">{user?.name?.[0]?.toUpperCase() || "U"}</span>
              <span className="hidden max-w-20 truncate text-[10px] font-black uppercase tracking-wider xl:block">{user?.name?.split(" ")[0] || "Account"}</span>
              <span className={`transition ${accountOpen ? "rotate-90" : ""}`}><Icon name="chevron" className="h-3.5 w-3.5" /></span>
            </button>
            {accountOpen && <div id="account-menu" className="absolute right-0 top-[calc(100%+12px)] w-72 border border-[#d2cabd] bg-[#f8f6f1] p-2 shadow-[0_24px_70px_rgba(20,32,25,.18)]">
              <div className="border-b border-[#ddd6cb] px-3 py-3"><p className="truncate text-sm font-black text-[#142019]">{user?.name}</p><p className="mt-1 truncate text-xs text-stone-500">{user?.email}</p></div>
              <Link to="/my-orders" className="mt-2 flex items-center justify-between px-3 py-3 text-sm font-semibold text-[#485448] transition hover:bg-[#e9e3da]"><span className="flex items-center gap-3"><Icon name="orders" />My orders</span><Icon name="chevron" className="h-4 w-4" /></Link>
              {adminLinks.map(([to, label]) => <Link key={to} to={to} className="block px-3 py-2.5 text-sm font-medium text-[#485448] hover:bg-[#e9e3da]">{label}</Link>)}
              <button onClick={logout} className="mt-1 w-full border-t border-[#ddd6cb] px-3 py-3 text-left text-sm font-semibold text-red-700 hover:bg-red-50">Log out</button>
            </div>}
          </div> : <div className="hidden items-center md:flex"><Link to="/login" className="px-4 text-[10px] font-black uppercase tracking-[.13em] text-[#485448] hover:bg-[#e9e3da]">Sign in</Link><Link to="/register" className="flex h-full items-center bg-[#142019] px-4 text-[10px] font-black uppercase tracking-[.13em] text-white transition hover:bg-[#52644f]">Join</Link></div>}

          <Link to={token ? "/cart" : "/login"} aria-label={`Shopping bag with ${cartCount} items`} className="relative flex items-center gap-2 px-3 text-[#142019] transition hover:bg-[#e9e3da] sm:px-4">
            <Icon name="cart" className="h-[21px] w-[21px]" /><span className="hidden text-[10px] font-black uppercase tracking-[.13em] xl:block">Bag</span>
            {cartCount > 0 && <span className="absolute -right-1.5 -top-2 grid min-h-5 min-w-5 place-items-center rounded-full bg-[#c5a46d] px-1 text-[9px] font-black text-[#142019] ring-2 ring-[#f8f6f1]">{cartCount > 99 ? "99+" : cartCount}</span>}
          </Link>
          <button onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-controls="mobile-navigation" aria-expanded={menuOpen} className="grid w-11 place-items-center border-l border-[#d2cabd] text-[#142019] transition hover:bg-[#e9e3da] lg:hidden"><Icon name={menuOpen ? "close" : "menu"} /></button>
        </div>
      </div>

      <nav aria-label="Shop navigation" className="hidden border-t border-[#ddd6cb] bg-[#f3efe8]/90 lg:block">
        <div className="mx-auto flex h-12 max-w-[1600px] items-center gap-5 overflow-x-auto px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:gap-8">
          <NavLink to="/" end className={({ isActive }) => `relative flex h-full items-center text-[10px] font-black uppercase tracking-[.16em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 ${isActive && !location.search ? "text-[#142019] after:bg-[#c5a46d]" : "text-[#657064] after:bg-transparent hover:text-[#142019]"}`}>New arrivals</NavLink>
          <Link to="/#products" aria-current={!activeCategory && !hasSearch && !stockOnly && location.hash === "#products" ? "page" : undefined} className={`relative flex h-full items-center text-[10px] font-black uppercase tracking-[.14em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 ${!activeCategory && !hasSearch && !stockOnly && location.hash === "#products" ? "text-[#142019] after:bg-[#c5a46d]" : "text-[#657064] after:bg-transparent hover:text-[#142019]"}`}>Shop all</Link>
          {categories.map((category) => <Link key={category} to={categoryUrl(category)} aria-current={activeCategory === category ? "page" : undefined} className={`relative flex h-full shrink-0 items-center text-[10px] font-bold uppercase tracking-[.12em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 ${activeCategory === category ? "text-[#142019] after:bg-[#c5a46d]" : "text-[#657064] after:bg-transparent hover:text-[#142019] hover:after:bg-[#c5a46d]"}`}>{category}</Link>)}
          <Link to="/?stock=true#products" aria-current={stockOnly ? "page" : undefined} className={`ml-auto flex h-7 shrink-0 items-center gap-2 border-l border-[#c9c1b5] pl-6 text-[10px] font-black uppercase tracking-[.13em] transition ${stockOnly ? "text-[#142019]" : "text-[#52644f] hover:text-[#142019]"}`}><i className={`h-1.5 w-1.5 rounded-full ${stockOnly ? "bg-[#c5a46d]" : "bg-[#6e805e]"}`} />Ready to ship</Link>
          {user?.role === "admin" && <Link to="/admin/dashboard" className="shrink-0 bg-[#e5dfd5] px-3 py-2 text-[10px] font-black uppercase tracking-wider text-[#485448] hover:bg-[#d8d0c4]">Admin</Link>}
        </div>
      </nav>

      {menuOpen && <div id="mobile-navigation" className="max-h-[calc(100vh-110px)] overflow-y-auto border-t border-[#d2cabd] bg-[#f8f6f1] shadow-2xl lg:hidden">
        <div className="mx-auto max-w-3xl p-5 sm:p-7">
          <form onSubmit={submitSearch} className="flex h-12 border-b border-[#142019]">
            <Icon name="search" className="my-auto h-5 w-5 text-[#52644f]" />
            <input id="mobile-site-search" name="mobileSiteSearch" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="What are you looking for?" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#142019] outline-none placeholder:text-stone-400" aria-label="Search products" />
            <button className="px-2 text-[10px] font-black uppercase tracking-widest">Search</button>
          </form>
          <div className="mt-7 flex items-center justify-between border-b border-[#ddd6cb] pb-3"><p className="text-[10px] font-black uppercase tracking-[.22em] text-[#52644f]">Shop collections</p><span className="text-[10px] text-stone-400">{categories.length + 1} edits</span></div>
          <div className="divide-y divide-[#ddd6cb]">
            <Link to="/#products" className="flex items-center justify-between py-4 text-sm font-black text-[#142019]">New arrivals <span aria-hidden="true" className="h-px w-7 bg-[#c5a46d]" /></Link>
            {categories.map((category, index) => <Link key={category} to={categoryUrl(category)} aria-current={activeCategory === category ? "page" : undefined} className={`flex items-center justify-between py-4 text-sm font-semibold ${activeCategory === category ? "text-[#142019]" : "text-[#485448]"}`}><span><i className={`mr-3 text-[9px] not-italic ${activeCategory === category ? "text-[#c5a46d]" : "text-stone-400"}`}>0{index + 1}</i>{category}</span><Icon name="chevron" className="h-4 w-4 text-stone-400" /></Link>)}
            <Link to="/?stock=true#products" aria-current={stockOnly ? "page" : undefined} className={`flex items-center justify-between py-4 text-sm font-semibold ${stockOnly ? "text-[#142019]" : "text-[#52644f]"}`}><span className="flex items-center gap-2"><i className={`h-1.5 w-1.5 rounded-full ${stockOnly ? "bg-[#c5a46d]" : "bg-[#6e805e]"}`} />Ready to ship</span><Icon name="chevron" className="h-4 w-4" /></Link>
          </div>
          <div className="mt-6 border-t border-[#142019] pt-5">
            {token ? <><div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#dfe6da] font-black text-[#3e503d]">{user?.name?.[0]?.toUpperCase() || "U"}</span><div><p className="text-sm font-black text-[#142019]">{user?.name}</p><p className="text-xs capitalize text-stone-500">{user?.role} account</p></div></div><Link to="/my-orders" className="flex items-center justify-between py-3 text-sm font-semibold text-[#485448]">My orders <Icon name="chevron" className="h-4 w-4" /></Link>{adminLinks.map(([to, label]) => <Link key={to} to={to} className="block py-3 text-sm font-semibold text-[#485448]">{label}</Link>)}<button onClick={logout} className="mt-2 w-full border border-[#d2cabd] py-3 text-sm font-bold text-red-700">Log out</button></> : <div className="grid grid-cols-2 gap-3"><Link to="/login" className="border border-[#142019] py-3 text-center text-[10px] font-black uppercase tracking-wider text-[#142019]">Sign in</Link><Link to="/register" className="bg-[#142019] py-3 text-center text-[10px] font-black uppercase tracking-wider text-white">Create account</Link></div>}
          </div>
        </div>
      </div>}
    </header>
  );
}

export default Navbar;
