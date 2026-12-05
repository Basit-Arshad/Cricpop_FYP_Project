import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import registerEditorial from "../assets/mens-register-editorial.png";

const emptyForm = { name: "", email: "", phone: "", password: "", confirmPassword: "" };
const fields = [
  ["name", "Full name", "text", "Muhammad Ali", "name"],
  ["email", "Email address", "email", "you@example.com", "email"],
  ["phone", "Phone number", "tel", "+92 300 1234567", "tel"],
];
const passwordRules = [
  ["8+ characters", (value) => value.length >= 8],
  ["Uppercase", (value) => /[A-Z]/.test(value)],
  ["Lowercase", (value) => /[a-z]/.test(value)],
  ["Number", (value) => /\d/.test(value)],
  ["Special", (value) => /[^A-Za-z0-9\s]/.test(value)],
];

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.replace(/[\s()-]/g, "");

  if (name.length < 2 || name.length > 50) errors.name = "Enter 2–50 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email.";
  if (!/^\+?[0-9]{10,15}$/.test(phone)) errors.phone = "Enter 10–15 digits.";
  if (!form.password || passwordRules.some(([, test]) => !test(form.password))) {
    errors.password = "Meet all password requirements.";
  }
  if (form.confirmPassword !== form.password || !form.confirmPassword) {
    errors.confirmPassword = "Passwords must match.";
  }
  return errors;
}

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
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
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);

    try {
      setLoading(true);
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.replace(/[\s()-]/g, ""),
        password: form.password,
      });
      navigate("/login", { state: { message: "Account created. Please log in." } });
    } catch (error) {
      setServerError(error.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-[#f4f1eb] px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      <div className="mx-auto grid max-w-[1720px] overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_70px_rgba(41,37,36,0.12)] ring-1 ring-stone-200 lg:grid-cols-[1.1fr_.9fr] lg:rounded-[2rem]">
        <aside className="relative hidden min-h-[800px] overflow-hidden text-white lg:block">
          <img src={registerEditorial} alt="Man wearing a cream overshirt in a menswear studio" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#142019]/78 via-[#142019]/10 to-[#142019]/90" />
          <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
            <Link to="/" className="inline-flex w-fit items-center gap-3 text-lg font-black tracking-wide">
              <span className="grid h-10 w-10 place-items-center border border-white/30 bg-white/10 text-sm backdrop-blur">E</span>
              KAVARO
            </Link>
            <div className="max-w-lg">
              <p className="text-[10px] font-black uppercase tracking-[0.32em] text-[#dcc48d]">Your wardrobe, considered</p>
              <h1 className="mt-5 max-w-md text-5xl font-black leading-[.98] tracking-[-.055em] xl:text-6xl">Good style starts with the right fit.</h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-stone-200">Create your account for a smoother way to shop, track, and return to the pieces you like.</p>
              <div className="mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-white/20 pt-6 text-[10px] font-bold uppercase tracking-[.13em] text-stone-200">
                <span>Saved sizes</span><span>Order updates</span><span>Fast checkout</span>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex items-center p-6 sm:p-10 lg:p-12 xl:p-16">
          <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between gap-4 lg:hidden"><Link to="/" className="inline-flex items-center gap-2 font-black tracking-wide text-[#142019]"><span className="grid h-9 w-9 place-items-center bg-[#142019] text-sm text-white">E</span>KAVARO</Link><Link to="/" className="text-xs font-bold text-stone-500 underline decoration-stone-300 underline-offset-4">Continue shopping</Link></div>
          <div className="mt-12 lg:mt-0"><p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#6d796a]">Join the wardrobe</p>
          <h2 className="mt-3 text-4xl font-black tracking-[-.045em] text-[#142019] sm:text-[2.65rem]">Create your account.</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-stone-500">A few details now make every future purchase feel more personal.</p></div>

          {serverError && <p role="alert" className="mt-6 border-l-4 border-red-500 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>}

          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
            {fields.slice(0, 2).map(([name, label, type, placeholder, autoComplete]) => (
              <label key={name} className="block text-sm font-bold text-[#26332a]">
                {label}
                <input name={name} type={type} value={form[name]} onChange={change} placeholder={placeholder} autoComplete={autoComplete} aria-invalid={Boolean(errors[name])} className={`mt-2 h-12 ${inputClass(name)}`} />
                {errors[name] && <span className="mt-1 block font-normal text-red-600">{errors[name]}</span>}
              </label>
            ))}
            </div>
            {fields.slice(2).map(([name, label, type, placeholder, autoComplete]) => (
              <label key={name} className="block text-sm font-bold text-[#26332a]">
                {label}
                <input name={name} type={type} value={form[name]} onChange={change} placeholder={placeholder} autoComplete={autoComplete} aria-invalid={Boolean(errors[name])} className={`mt-2 h-12 ${inputClass(name)}`} />
                {errors[name] && <span className="mt-1 block font-normal text-red-600">{errors[name]}</span>}
              </label>
            ))}

            {["password", "confirmPassword"].map((name) => (
              <label key={name} className="block text-sm font-bold text-[#26332a]">
                {name === "password" ? "Password" : "Confirm password"}
                <div className="relative mt-2">
                  <input name={name} type={showPassword ? "text" : "password"} value={form[name]} onChange={change} placeholder={name === "password" ? "Create a strong password" : "Enter it again"} autoComplete="new-password" aria-invalid={Boolean(errors[name])} className={`h-12 ${inputClass(name)} pr-20`} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-[#52644f] hover:text-[#142019]">{showPassword ? "Hide" : "Show"}</button>
                </div>
                {errors[name] && <span className="mt-1 block font-normal text-red-600">{errors[name]}</span>}
              </label>
            ))}

            <div className="flex flex-wrap gap-2 border-l-2 border-[#d7dfd3] pl-3">
              {passwordRules.map(([label, test]) => (
                <span key={label} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${test(form.password) ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-500"}`}>{test(form.password) ? "✓" : "○"} {label}</span>
              ))}
            </div>

            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#314137] bg-[#314137] px-6 py-4 font-black text-[#f8f6f1] shadow-[0_8px_18px_rgba(20,32,25,.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5a46d] hover:bg-[#c5a46d] hover:text-[#142019] hover:shadow-[0_12px_24px_rgba(20,32,25,.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a46d]/35 disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none">
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-stone-600">Already have an account? <Link to="/login" className="font-black text-[#26332a] underline decoration-[#c5a46d] decoration-2 underline-offset-4 hover:text-[#6d796a]">Sign in</Link></p>
          <p className="mt-4 text-center text-xs leading-5 text-stone-400">By creating an account, you agree to our terms and privacy policy.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
