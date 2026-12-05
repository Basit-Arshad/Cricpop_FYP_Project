import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import loginEditorial from "../assets/mens-login-editorial.png";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const inputClass = (name) =>
    `w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-4 ${
      errors[name]
        ? "border-red-400 focus:ring-red-100"
        : "border-stone-200 focus:border-stone-900 focus:ring-stone-100"
    }`;

  function change({ target: { name, value } }) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
  }

  async function submit(event) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const nextErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.password) nextErrors.password = "Password is required.";
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);

    try {
      setLoading(true);
      const { data } = await api.post("/auth/login", {
        email,
        password: form.password,
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("lastActivityAt", String(Date.now()));
      navigate(data.user.role === "admin" ? "/admin/dashboard" : location.state?.from || "/");
    } catch (error) {
      setServerError(error.response?.data?.message || "Unable to log in. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-[#f4f1eb] px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      <div className="mx-auto grid max-w-[1720px] overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_70px_rgba(41,37,36,0.12)] ring-1 ring-stone-200 lg:grid-cols-[1.1fr_.9fr] lg:rounded-[2rem]">
        <aside className="relative hidden min-h-[720px] overflow-hidden text-white lg:block">
          <img src={loginEditorial} alt="Man adjusting the cuff of an olive shirt" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#142019]/78 via-[#142019]/10 to-[#142019]/90" />
          <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
            <Link to="/" className="inline-flex w-fit items-center gap-3 text-lg font-black tracking-wide">
              <span className="grid h-10 w-10 place-items-center border border-white/30 bg-white/10 text-sm backdrop-blur">E</span>
              KAVARO
            </Link>
            <div className="max-w-lg">
              <p className="text-[10px] font-black uppercase tracking-[0.32em] text-[#dcc48d]">The everyday uniform</p>
              <h1 className="mt-5 max-w-md text-5xl font-black leading-[.98] tracking-[-.055em] xl:text-6xl">Pieces worth coming back to.</h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-stone-200">Sign in to keep your orders, bag, and next wardrobe move within reach.</p>
              <div className="mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-white/20 pt-6 text-[10px] font-bold uppercase tracking-[.13em] text-stone-200">
                <span>Order tracking</span><span>Fast checkout</span><span>Secure access</span>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex min-h-[620px] items-center p-6 sm:p-10 lg:p-12 xl:p-16">
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center justify-between gap-4 lg:hidden">
              <Link to="/" className="inline-flex items-center gap-2 font-black tracking-wide text-[#142019]"><span className="grid h-9 w-9 place-items-center bg-[#142019] text-sm text-white">E</span>KAVARO</Link>
              <Link to="/" className="text-xs font-bold text-stone-500 underline decoration-stone-300 underline-offset-4">Continue shopping</Link>
            </div>
            <div className="mt-12 lg:mt-0">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#6d796a]">Account access</p>
              <h2 className="mt-3 text-4xl font-black tracking-[-.045em] text-[#142019] sm:text-[2.65rem]">Welcome back.</h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-stone-500">Sign in to manage your bag, follow your orders, and shop faster.</p>
            </div>

            {serverError && <p role="alert" className="mt-6 border-l-4 border-red-500 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>}
            {location.state?.message && !serverError && <p className="mt-6 border-l-4 border-[#c5a46d] bg-[#fbf6e9] px-4 py-3 text-sm font-medium text-[#5d4a1c]">{location.state.message}</p>}

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
              <label className="block text-sm font-bold text-[#26332a]">
                Email address
                <input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} className={`mt-2 h-12 ${inputClass("email")}`} />
                {errors.email && <span className="mt-1 block font-normal text-red-600">{errors.email}</span>}
              </label>

              <label className="block text-sm font-bold text-[#26332a]">
                <span className="flex items-center justify-between"><span>Password</span><span className="text-xs font-normal text-stone-400">Case-sensitive</span></span>
                <div className="relative mt-2">
                  <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={change} placeholder="Enter your password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} className={`h-12 ${inputClass("password")} pr-20`} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-[#52644f] hover:text-[#142019]">{showPassword ? "Hide" : "Show"}</button>
                </div>
                {errors.password && <span className="mt-1 block font-normal text-red-600">{errors.password}</span>}
              </label>

              <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#314137] bg-[#314137] px-6 py-4 font-black text-[#f8f6f1] shadow-[0_8px_18px_rgba(20,32,25,.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5a46d] hover:bg-[#c5a46d] hover:text-[#142019] hover:shadow-[0_12px_24px_rgba(20,32,25,.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a46d]/35 disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none">
                {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                {loading ? "Signing you in..." : "Sign in"}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4 text-[10px] font-bold uppercase tracking-[.16em] text-stone-400"><span className="h-px flex-1 bg-stone-200" />New to E—Menswear?<span className="h-px flex-1 bg-stone-200" /></div>
            <Link to="/register" className="flex w-full items-center justify-center rounded-lg border border-[#819080] bg-[#f8f6f1] px-6 py-3.5 text-sm font-black text-[#26332a] shadow-[0_4px_12px_rgba(20,32,25,.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5a46d] hover:bg-[#edf0eb] hover:text-[#142019] hover:shadow-[0_8px_18px_rgba(20,32,25,.14)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a46d]/35">Create an account</Link>
            <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs text-stone-400"><span className="h-1.5 w-1.5 rounded-full bg-[#c5a46d]" />Your account helps keep orders and checkout secure.</div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
