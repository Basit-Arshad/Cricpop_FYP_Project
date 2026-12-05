import { useEffect, useState } from "react";
import api from "../../api/axios";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    paidOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    try {
      setLoading(true);
      setError("");

      const usersResponse = await api.get("/auth/users");
      const productsResponse = await api.get("/products");
      const ordersResponse = await api.get("/orders");

      const users = usersResponse.data.users || [];
      const products = productsResponse.data.products || [];
      const orders = ordersResponse.data.orders || [];

      const activeUsers = users.filter((user) => user.isActive).length;
      const inactiveUsers = users.filter((user) => !user.isActive).length;

      const pendingOrders = orders.filter(
        (order) => order.orderStatus === "pending"
      ).length;

      const paidOrders = orders.filter(
        (order) => order.paymentStatus === "paid"
      ).length;

      const cancelledOrders = orders.filter(
        (order) => order.orderStatus === "cancelled"
      ).length;

      const totalRevenue = orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + Number(order.totalPrice || 0), 0);

      const latestOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats({
        totalUsers: users.length,
        activeUsers,
        inactiveUsers,
        totalProducts: products.length,
        totalOrders: orders.length,
        pendingOrders,
        paidOrders,
        cancelledOrders,
        totalRevenue,
      });

      setRecentOrders(latestOrders);
    } catch (error) {
      console.log("DASHBOARD ERROR:", error);
      setError(error.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  function getStatusClass(status) {
    if (status === "paid" || status === "delivered") {
      return "bg-green-100 text-green-700";
    }

    if (status === "cancelled" || status === "failed" || status === "refunded") {
      return "bg-red-100 text-red-700";
    }

    if (status === "shipped" || status === "processing" || status === "confirmed") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "All registered users",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      description: "Currently active users",
    },
    {
      title: "Inactive Users",
      value: stats.inactiveUsers,
      description: "Deactivated users",
    },
    {
      title: "Products",
      value: stats.totalProducts,
      description: "Total listed products",
    },
    {
      title: "Orders",
      value: stats.totalOrders,
      description: "All customer orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      description: "Orders waiting action",
    },
    {
      title: "Paid Orders",
      value: stats.paidOrders,
      description: "Successfully paid orders",
    },
    {
      title: "Revenue",
      value: `Rs ${stats.totalRevenue}`,
      description: "Revenue from paid orders",
    },
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="text-xl font-semibold">Loading dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of users, products, orders, and revenue.
        </p>
      </div>

      <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <p className="text-sm font-medium text-gray-500">{card.title}</p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {card.value}
            </h2>

            <p className="mt-2 text-sm text-gray-500">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Orders</h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest 5 orders placed by customers.
            </p>
          </div>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-gray-600">No recent orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Order ID
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Total
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Payment
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-700">
                      #{order._id.slice(-6)}
                    </td>

                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order.user?.name || "N/A"}
                    </td>

                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      Rs {order.totalPrice}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-sm text-gray-700">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
