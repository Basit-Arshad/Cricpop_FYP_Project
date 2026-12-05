import { useEffect, useState } from "react";
import api from "../../api/axios";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const orderStatuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ];

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");

      setOrders(response.data.orders || []);
    } catch (error) {
      console.log("FETCH ADMIN ORDERS ERROR:", error);
      setError(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(orderId, orderStatus) {
    try {
      setError("");
      setMessage("");
      setUpdatingOrderId(orderId);

      await api.patch(`/orders/${orderId}/status`, {
        orderStatus,
      });

      setMessage("Order status updated successfully");
      await fetchOrders();
    } catch (error) {
      console.log("UPDATE ORDER STATUS ERROR:", error);
      setError(error.response?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  function getStatusClass(status) {
    if (status === "paid" || status === "delivered") {
      return "bg-green-100 text-green-700";
    }

    if (status === "cancelled" || status === "failed" || status === "refunded") {
      return "bg-red-100 text-red-700";
    }

    if (
      status === "confirmed" ||
      status === "processing" ||
      status === "shipped"
    ) {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="text-xl font-semibold">Loading orders...</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Admin Orders</h1>
        <p className="mt-2 text-gray-600">
          Manage customer orders and update delivery status.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-green-700">
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900">
            No orders found
          </h2>
          <p className="mt-2 text-gray-600">
            Customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 lg:flex-row">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Order #{order._id}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Created: {new Date(order.createdAt).toLocaleString()}
                  </p>

                  <p className="mt-1 text-sm text-gray-700">
                    <strong>Customer:</strong>{" "}
                    {order.user?.name || "N/A"}{" "}
                    {order.user?.email ? `(${order.user.email})` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusClass(
                      order.paymentStatus
                    )}`}
                  >
                    Payment: {order.paymentStatus}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusClass(
                      order.orderStatus
                    )}`}
                  >
                    Order: {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <h4 className="mb-3 font-semibold text-gray-900">Items</h4>

                  <div className="space-y-3">
                    {order.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex flex-col justify-between gap-3 rounded-lg bg-gray-50 p-4 sm:flex-row"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {item.name}
                          </p>

                          <p className="text-sm text-gray-600">
                            Qty: {item.quantity} × Rs {item.price}
                          </p>
                        </div>

                        <p className="font-semibold text-gray-900">
                          Rs {item.subtotal}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-lg bg-gray-50 p-4">
                    <h4 className="mb-2 font-semibold text-gray-900">
                      Shipping Address
                    </h4>

                    <p className="text-sm text-gray-700">
                      {order.shippingAddress?.fullName}
                    </p>

                    <p className="text-sm text-gray-700">
                      {order.shippingAddress?.phone}
                    </p>

                    <p className="text-sm text-gray-700">
                      {order.shippingAddress?.addressLine1},{" "}
                      {order.shippingAddress?.city},{" "}
                      {order.shippingAddress?.province},{" "}
                      {order.shippingAddress?.country}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-gray-50 p-5">
                  <h4 className="mb-4 text-lg font-bold text-gray-900">
                    Order Summary
                  </h4>

                  <div className="space-y-2 text-sm text-gray-700">
                    <div className="flex justify-between">
                      <span>Items Price</span>
                      <span>Rs {order.itemsPrice}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>Rs {order.shippingPrice}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>Rs {order.taxPrice}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span>Rs {order.discountPrice}</span>
                    </div>

                    <div className="border-t border-gray-300 pt-2">
                      <div className="flex justify-between text-lg font-bold text-gray-900">
                        <span>Total</span>
                        <span>Rs {order.totalPrice}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-gray-700">
                    <p>
                      <strong>Payment Method:</strong> {order.paymentMethod}
                    </p>

                    {order.paidAt && (
                      <p>
                        <strong>Paid At:</strong>{" "}
                        {new Date(order.paidAt).toLocaleString()}
                      </p>
                    )}

                    {order.deliveredAt && (
                      <p>
                        <strong>Delivered At:</strong>{" "}
                        {new Date(order.deliveredAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="mt-6">
                    <label className="mb-2 block font-medium text-gray-700">
                      Update Order Status
                    </label>

                    <select
                      value={order.orderStatus}
                      disabled={
                        updatingOrderId === order._id ||
                        order.orderStatus === "cancelled"
                      }
                      onChange={(e) =>
                        handleUpdateStatus(order._id, e.target.value)
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500 disabled:bg-gray-100"
                    >
                      {order.orderStatus === "cancelled" && (
                        <option value="cancelled">cancelled</option>
                      )}

                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingOrderId === order._id && (
                      <p className="mt-2 text-sm text-gray-500">
                        Updating status...
                      </p>
                    )}

                    {order.orderStatus === "cancelled" && (
                      <p className="mt-2 text-sm text-red-600">
                        Cancelled orders cannot be updated.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrders;