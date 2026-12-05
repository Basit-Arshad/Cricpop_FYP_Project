import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const money = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});
const orderSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];
const filters = ["all", "active", "delivered", "cancelled"];

function StatusBadge({ status }) {
  const colors = {
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    cancelled: "bg-red-50 text-red-700 ring-red-200",
    failed: "bg-red-50 text-red-700 ring-red-200",
    refunded: "bg-violet-50 text-violet-700 ring-violet-200",
    shipped: "bg-blue-50 text-blue-700 ring-blue-200",
    processing: "bg-blue-50 text-blue-700 ring-blue-200",
    confirmed: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${colors[status] || colors.pending}`}>{status}</span>;
}

function OrderTimeline({ status }) {
  if (status === "cancelled") {
    return <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">This order was cancelled.</div>;
  }

  const current = orderSteps.indexOf(status);
  return (
    <div className="grid grid-cols-5">
      {orderSteps.map((step, index) => {
        const reached = index <= current;
        return (
          <div key={step} className="relative text-center">
            {index > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full ${reached ? "bg-blue-600" : "bg-slate-200"}`} />}
            <span className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${reached ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500"}`}>{reached ? "✓" : index + 1}</span>
            <p className={`mt-2 text-[11px] font-semibold capitalize sm:text-xs ${reached ? "text-blue-700" : "text-slate-400"}`}>{step}</p>
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({ order, expanded, busy, buyingId, onToggle, onPay, onCancel, onBuyAgain }) {
  const canPay = order.paymentStatus === "pending" && order.orderStatus !== "cancelled";
  const canCancel = ["pending", "confirmed"].includes(order.orderStatus);
  const address = order.shippingAddress;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <header className="flex flex-col justify-between gap-4 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Order placed</p><p className="mt-1 text-sm font-semibold text-slate-700">{new Date(order.createdAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</p></div>
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total</p><p className="mt-1 text-sm font-bold text-slate-900">{money.format(order.totalPrice)}</p></div>
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Ship to</p><p className="mt-1 text-sm font-semibold text-slate-700">{address.fullName}</p></div>
        </div>
        <div className="sm:text-right"><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Order #{order._id.slice(-8).toUpperCase()}</p><button onClick={onToggle} className="mt-1 text-sm font-bold text-blue-600 hover:underline">{expanded ? "Hide details" : "View order details"}</button></div>
      </header>

      <div className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><div className="flex flex-wrap items-center gap-2"><StatusBadge status={order.orderStatus} /><StatusBadge status={order.paymentStatus} /></div><h2 className="mt-3 text-xl font-black capitalize text-slate-900">{order.orderStatus === "delivered" ? "Delivered successfully" : order.orderStatus === "cancelled" ? "Order cancelled" : `${order.orderStatus} order`}</h2><p className="mt-1 text-sm text-slate-500">{order.items.length} product{order.items.length !== 1 && "s"} • Payment by {order.paymentMethod.toUpperCase()}</p></div>
          <div className="flex -space-x-3">
            {order.items.slice(0, 4).map((item, index) => item.image?.startsWith("http") ? <img key={`${item.product}-${index}`} src={item.image} alt={item.name} title={item.name} className="h-14 w-14 rounded-xl border-2 border-white bg-slate-100 object-cover" /> : <span key={`${item.product}-${index}`} title={item.name} className="grid h-14 w-14 place-items-center rounded-xl border-2 border-white bg-blue-50 font-bold text-blue-600">{item.name[0]}</span>)}
            {order.items.length > 4 && <span className="grid h-14 w-14 place-items-center rounded-xl border-2 border-white bg-slate-800 text-xs font-bold text-white">+{order.items.length - 4}</span>}
          </div>
        </div>

        <div className="mt-7"><OrderTimeline status={order.orderStatus} /></div>

        {expanded && (
          <div className="mt-7 grid gap-6 border-t border-slate-200 pt-6 lg:grid-cols-[1fr_300px]">
            <div><h3 className="font-bold text-slate-900">Items in this order</h3><div className="mt-3 divide-y divide-slate-100">{order.items.map((item, index) => <div key={`${item.product}-${index}`} className="flex flex-wrap items-center gap-4 py-4"><div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">{item.image?.startsWith("http") ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-2xl">👕</span>}</div><div className="min-w-0 flex-1"><p className="truncate font-bold text-slate-900">{item.name}</p><p className="mt-1 text-sm text-slate-500">{item.quantity} × {money.format(item.price)}{item.size && ` • Size ${item.size}`}{item.color && ` • ${item.color}`}</p></div><div className="text-right"><p className="font-bold text-slate-900">{money.format(item.subtotal)}</p><button onClick={() => onBuyAgain(item)} disabled={buyingId === String(item.product)} className="mt-2 text-xs font-bold text-blue-600 hover:underline disabled:text-slate-400">{buyingId === String(item.product) ? "Adding..." : "Buy again"}</button></div></div>)}</div></div>
            <aside className="rounded-xl bg-slate-50 p-5"><h3 className="font-bold text-slate-900">Delivery details</h3><p className="mt-3 text-sm leading-6 text-slate-600">{address.fullName}<br />{address.addressLine1}<br />{address.city}, {address.province}<br />{address.country}<br />{address.phone}</p><div className="mt-4 border-t border-slate-200 pt-4 text-sm"><p className="flex justify-between text-slate-500"><span>Items</span><span>{money.format(order.itemsPrice)}</span></p><p className="mt-2 flex justify-between text-slate-500"><span>Shipping</span><span>{order.shippingPrice ? money.format(order.shippingPrice) : "Free"}</span></p><p className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-black text-slate-900"><span>Total</span><span>{money.format(order.totalPrice)}</span></p></div></aside>
          </div>
        )}

        {(canPay || canCancel) && (
          <footer className="mt-6 flex flex-col justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
            {canCancel && <button onClick={onCancel} disabled={busy} className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50">{busy ? "Processing..." : "Cancel order"}</button>}
            {canPay && <><button onClick={() => onPay("jazzcash")} disabled={busy} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">Pay with JazzCash</button><button onClick={() => onPay("stripe")} disabled={busy} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-50">Pay with Stripe</button></>}
          </footer>
        )}
      </div>
    </article>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const [expandedId, setExpandedId] = useState("");
  const [busyId, setBusyId] = useState("");
  const [buyingId, setBuyingId] = useState("");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my-orders").then(({ data }) => setOrders(data.orders || [])).catch((error) => setNotice({ type: "error", text: error.response?.data?.message || "Could not load your orders." })).finally(() => setLoading(false));
  }, []);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const cutoff = period === "all" ? 0 : Date.now() - Number(period) * 86400000;
    return orders.filter((order) =>
      (filter === "all" || (filter === "active" ? !["delivered", "cancelled"].includes(order.orderStatus) : order.orderStatus === filter)) &&
      (!cutoff || new Date(order.createdAt).getTime() >= cutoff) &&
      (!query || order._id.toLowerCase().includes(query) || order.items.some((item) => item.name.toLowerCase().includes(query)))
    );
  }, [orders, filter, search, period]);

  async function runAction(orderId, request, successText) {
    try {
      setBusyId(orderId);
      setNotice(null);
      const { data } = await request();
      setOrders((current) => current.map((order) => order._id === orderId ? data.order : order));
      setNotice({ type: "success", text: successText });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "This action could not be completed." });
    } finally {
      setBusyId("");
    }
  }

  async function buyAgain(item) {
    try {
      setBuyingId(String(item.product));
      setNotice(null);
      await api.post("/cart", { productId: item.product, quantity: 1, size: item.size, color: item.color });
      setNotice({ type: "success", text: `${item.name} was added to your cart.` });
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "This item is not available right now." });
    } finally {
      setBuyingId("");
    }
  }

  if (loading) return <main className="min-h-[calc(100vh-73px)] bg-slate-50 px-6 py-12"><div className="mx-auto max-w-7xl animate-pulse"><div className="h-10 w-64 rounded bg-slate-200" /><div className="mt-8 space-y-5">{[1, 2, 3].map((item) => <div key={item} className="h-64 rounded-2xl bg-white ring-1 ring-slate-200" />)}</div></div></main>;

  return (
    <main className="min-h-[calc(100vh-73px)] bg-slate-50 px-4 py-10 sm:px-6 lg:py-14"><div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-blue-600">Your purchases</p><h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Orders & deliveries</h1><p className="mt-2 text-slate-500">Track, manage, and review everything you’ve ordered.</p></div><Link to="/#products" className="rounded-xl bg-blue-600 px-5 py-3 text-center text-sm font-bold text-white hover:bg-blue-700">Continue shopping</Link></div>

      {notice && <div className={`mt-6 flex justify-between rounded-xl px-4 py-3 text-sm ${notice.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}><span>{notice.type === "success" ? "✓ " : "! "}{notice.text}</span><button onClick={() => setNotice(null)} className="font-bold">×</button></div>}

      {orders.length > 0 && <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-3"><div className="flex flex-col gap-3 lg:flex-row"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product or order number" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /><select value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"><option value="all">All time</option><option value="30">Past 30 days</option><option value="180">Past 6 months</option><option value="365">Past year</option></select></div><div className="mt-3 flex gap-2 overflow-x-auto">{filters.map((item) => { const count = orders.filter((order) => item === "all" || (item === "active" ? !["delivered", "cancelled"].includes(order.orderStatus) : order.orderStatus === item)).length; return <button key={item} onClick={() => setFilter(item)} className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold capitalize ${filter === item ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{item} <span className="ml-1 opacity-60">{count}</span></button>; })}</div></div>}

      {!orders.length ? <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center"><div className="text-5xl">📦</div><h2 className="mt-5 text-2xl font-black text-slate-900">No orders yet</h2><p className="mt-2 text-slate-500">When you place an order, its progress will appear here.</p><Link to="/#products" className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">Start shopping</Link></div> : visibleOrders.length ? <div className="mt-6 space-y-6">{visibleOrders.map((order) => <OrderCard key={order._id} order={order} expanded={expandedId === order._id} busy={busyId === order._id} buyingId={buyingId} onToggle={() => setExpandedId((current) => current === order._id ? "" : order._id)} onCancel={() => window.confirm("Cancel this order?") && runAction(order._id, () => api.patch(`/orders/${order._id}/cancel`), "Order cancelled successfully.")} onPay={(provider) => runAction(order._id, () => api.post(`/orders/${order._id}/pay`, { provider }), "Payment completed successfully.")} onBuyAgain={buyAgain} />)}</div> : <div className="mt-8 rounded-2xl bg-white p-10 text-center"><h3 className="font-bold text-slate-900">No matching orders</h3><p className="mt-2 text-slate-500">Try another search, status, or date range.</p><button onClick={() => { setSearch(""); setFilter("all"); setPeriod("all"); }} className="mt-4 font-bold text-blue-600">Clear filters</button></div>}
    </div></main>
  );
}

export default MyOrders;
