import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

function Checkout() {
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    city: "",
    province: "",
    country: "Pakistan",
  });

  const paymentMethod = "cod";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/orders", {
        shippingAddress,
        paymentMethod,
      });

      navigate("/my-orders");
    } catch (error) {
      console.log("CHECKOUT ERROR:", error);
      setError(error.response?.data?.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link to="/cart" className="mb-6 inline-block text-blue-600 hover:underline">
        ← Back to Cart
      </Link>

      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Checkout</h1>
        <p className="mt-2 text-gray-600">Enter your shipping details to place your cash-on-delivery order.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          Shipping Address
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              value={shippingAddress.fullName}
              onChange={handleChange}
              placeholder="Full Name"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={shippingAddress.phone}
              onChange={handleChange}
              placeholder="Phone"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium text-gray-700">
              Address Line
            </label>
            <input
              type="text"
              name="addressLine1"
              value={shippingAddress.addressLine1}
              onChange={handleChange}
              placeholder="House 123, Street 5"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              City
            </label>
            <input
              type="text"
              name="city"
              value={shippingAddress.city}
              onChange={handleChange}
              placeholder="City"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Province
            </label>
            <input
              type="text"
              name="province"
              value={shippingAddress.province}
              onChange={handleChange}
              placeholder="Province"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium text-gray-700">
              Country
            </label>
            <input
              type="text"
              name="country"
              value={shippingAddress.country}
              onChange={handleChange}
              placeholder="Country"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><p className="font-bold">Cash on delivery</p><p className="mt-1">Pay for your order when it arrives. Secure online payments will be added after provider verification is configured.</p></div>

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}

export default Checkout;
