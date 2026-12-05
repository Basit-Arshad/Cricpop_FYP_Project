import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import discoverImage from "../assets/mens-hero-shirts.jpg";
import checkoutImage from "../assets/mens-hero-tees.jpg";
import deliveryImage from "../assets/mens-hero-fit.jpg";

const slides = [
  {
    badge: "The new season edit",
    title: "Built for the way you dress now.",
    text: "Relaxed proportions, refined shirts, and considered fabrics designed to make everyday style feel effortless.",
    primary: ["#products", "Shop the collection"], secondary: ["/register", "Join the store"],
    image: discoverImage, stat: "Fits for real life",
  },
  {
    badge: "Oversized, considered",
    title: "More room. More character.",
    text: "Heavyweight baggy tees with dropped shoulders, natural drape, and easy colors for a confident daily rotation.",
    primary: ["#products", "Shop baggy tees"], secondary: ["/cart", "View bag"],
    image: checkoutImage, stat: "Comfort meets structure",
  },
  {
    badge: "The knit polo update",
    title: "Texture does the talking.",
    text: "Cable knits, open collars, and modern color stories that move easily between casual and considered.",
    primary: ["#products", "Discover polos"], secondary: ["/my-orders", "Track order"],
    image: deliveryImage, stat: "Size and color selection",
  },
];

function SmartLink({ to, children, className }) {
  return to.startsWith("#") ? <a href={to} className={className}>{children}</a> : <Link to={to} className={className}>{children}</Link>;
}

function HeroSlider({ productCount, categoryCount }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const frame = useRef();
  const stageRef = useRef(null);
  const motion = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, velocityX: 0, velocityY: 0, lastTime: 0, running: false });
  const slide = slides[active];

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function move(direction) {
    setActive((current) => (current + direction + slides.length) % slides.length);
  }

  function renderMotion(x, y) {
    const element = stageRef.current;
    if (!element) return;
    const interaction = Math.min(1, Math.hypot(x, y) / Math.SQRT2);
    element.style.setProperty("--rotate-x", `${Math.max(-2, Math.min(2, -y * 2))}deg`);
    element.style.setProperty("--rotate-y", `${Math.max(-3, Math.min(3, x * 3))}deg`);
    element.style.setProperty("--photo-scale", `${1 + interaction * 0.025}`);
    element.style.setProperty("--photo-x", `${x * 10}px`);
    element.style.setProperty("--photo-y", `${y * 7}px`);
    element.style.setProperty("--ambient-x", `${x * -4}px`);
    element.style.setProperty("--ambient-y", `${y * -3}px`);
    element.style.setProperty("--text-x", `${x * -2.5}px`);
    element.style.setProperty("--text-y", `${y * -1.8}px`);
    element.style.setProperty("--cta-x", `${x * -1.5}px`);
    element.style.setProperty("--cta-y", `${y * -1}px`);
    element.style.setProperty("--light-x", `${x * 18}px`);
    element.style.setProperty("--light-y", `${y * 12}px`);
  }

  function springStep(time) {
    const state = motion.current;
    const delta = state.lastTime ? Math.min((time - state.lastTime) / 1000, 0.032) : 0.016;
    state.lastTime = time;
    const stiffness = 72;
    const damping = Math.exp(-14 * delta);
    state.velocityX = (state.velocityX + (state.targetX - state.x) * stiffness * delta) * damping;
    state.velocityY = (state.velocityY + (state.targetY - state.y) * stiffness * delta) * damping;
    state.x += state.velocityX * delta;
    state.y += state.velocityY * delta;
    renderMotion(state.x, state.y);

    const moving = Math.abs(state.targetX - state.x) + Math.abs(state.targetY - state.y) + Math.abs(state.velocityX) + Math.abs(state.velocityY) > 0.003;
    if (moving) frame.current = requestAnimationFrame(springStep);
    else { state.x = state.targetX; state.y = state.targetY; state.velocityX = 0; state.velocityY = 0; state.lastTime = 0; state.running = false; renderMotion(state.x, state.y); }
  }

  function startSpring() {
    if (motion.current.running) return;
    motion.current.running = true;
    motion.current.lastTime = 0;
    frame.current = requestAnimationFrame(springStep);
  }

  function moveScene(event) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    motion.current.targetX = ((event.clientX - box.left) / box.width) * 2 - 1;
    motion.current.targetY = ((event.clientY - box.top) / box.height) * 2 - 1;
    startSpring();
  }

  function resetScene() {
    motion.current.targetX = 0;
    motion.current.targetY = 0;
    startSpring();
  }

  return (
    <section ref={stageRef} aria-label="Store highlights" onPointerMove={moveScene} onPointerLeave={() => { setPaused(false); resetScene(); }} onPointerEnter={() => setPaused(true)} className="hero-real relative isolate overflow-hidden bg-[#142019] text-white">
      <div key={`ambient-${slide.image}`} className="hero-depth-background absolute inset-[-24px] bg-cover bg-center" style={{ backgroundImage: `url(${slide.image})` }} />
      <div key={slide.image} className="hero-depth-photo absolute inset-[-12px] bg-cover bg-center animate-[fadeIn_.7s_ease-out]" style={{ backgroundImage: `url(${slide.image})` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#142019] via-[#142019]/92 to-[#142019]/5" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#142019]/55 via-transparent to-[#142019]/15" />
      <div className="hero-depth-light absolute inset-[-8%] bg-[radial-gradient(circle_at_72%_38%,rgba(197,164,109,.14),transparent_34%)]" />

      <div key={active} className="relative mx-auto flex min-h-[610px] w-full min-w-0 max-w-7xl animate-[fadeIn_.55s_ease-out] items-center px-6 py-16 lg:py-20">
        <div className="hero-depth-text w-full min-w-0 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-stone-100 backdrop-blur-md"><i className="h-2 w-2 rounded-full bg-[#c5a46d] shadow-[0_0_12px_#c5a46d]" />{slide.badge}</span>
          <h1 className="mt-6 text-4xl font-black leading-[1.06] tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">{slide.title}</h1>
          <p className="mt-5 w-full max-w-xl text-base leading-8 text-stone-200 sm:text-lg">{slide.text}</p>
          <div className="hero-depth-cta mt-8 flex flex-wrap gap-3">
            <SmartLink to={slide.primary[0]} className="rounded-xl bg-[#c5a46d] px-6 py-3.5 font-bold text-[#142019] shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#f8f6f1]">{slide.primary[1]}</SmartLink>
            <SmartLink to={slide.secondary[0]} className="rounded-xl border border-white/30 bg-white/5 px-6 py-3.5 font-bold text-white backdrop-blur transition hover:bg-white/15">{slide.secondary[1]}</SmartLink>
          </div>
          <div className="mt-9 grid max-w-xl grid-cols-2 gap-x-4 gap-y-3 text-sm text-stone-300 sm:flex sm:flex-wrap sm:items-center sm:gap-5">
            <span><strong className="text-lg text-white">{productCount || "Curated"}</strong> {productCount ? "products" : "collection"}</span><span className="hidden h-5 w-px bg-white/20 sm:block" /><span><strong className="text-lg text-white">{categoryCount || "Men's"}</strong> {categoryCount ? "categories" : "essentials"}</span><span className="hidden h-5 w-px bg-white/20 sm:block" /><span className="col-span-2 flex items-center gap-2"><i className="h-2 w-2 shrink-0 rounded-full bg-[#c5a46d]" />{slide.stat}</span>
          </div>
        </div>

        <div className="hero-depth-card absolute bottom-8 right-6 hidden rounded-2xl border border-white/20 bg-[#142019]/45 p-4 shadow-2xl backdrop-blur-xl md:flex md:items-center md:gap-3">
          <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-xl bg-[#c5a46d]"><i className="h-px w-5 bg-[#142019]" /></span>
          <div><p className="text-sm font-bold text-white">Menswear made simple</p><p className="mt-0.5 text-xs text-stone-300">Choose the fit. Wear it your way.</p></div>
        </div>
      </div>

      <button onClick={() => move(-1)} aria-label="Previous slide" className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/20 backdrop-blur transition hover:bg-white/20 xl:grid"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
      <button onClick={() => move(1)} aria-label="Next slide" className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/20 backdrop-blur transition hover:bg-white/20 xl:grid"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">{slides.map((item, index) => <button key={item.badge} onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={active === index} className={`h-2.5 rounded-full transition-all ${active === index ? "w-9 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"}`} />)}</div>
    </section>
  );
}

export default HeroSlider;
