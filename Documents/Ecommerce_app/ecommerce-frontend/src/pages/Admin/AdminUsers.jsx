import { useEffect, useState } from "react";
import api from "../../api/axios";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingUserId, setActionLoadingUserId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchUsers() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/auth/users");
      setUsers(response.data.users || []);
    } catch (error) {
      console.log("FETCH USERS ERROR:", error);
      setError(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeactivateUser(userId) {
    try {
      setError("");
      setMessage("");
      setActionLoadingUserId(userId);

      await api.delete(`/auth/${userId}`);

      setMessage("User deactivated successfully");
      await fetchUsers();
    } catch (error) {
      console.log("DEACTIVATE USER ERROR:", error);
      setError(error.response?.data?.message || "Failed to deactivate user");
    } finally {
      setActionLoadingUserId(null);
    }
  }

  async function handleActivateUser(userId) {
    try {
      setError("");
      setMessage("");
      setActionLoadingUserId(userId);

      await api.patch(`/auth/${userId}/activate`);

      setMessage("User activated successfully");
      await fetchUsers();
    } catch (error) {
      console.log("ACTIVATE USER ERROR:", error);
      setError(error.response?.data?.message || "Failed to activate user");
    } finally {
      setActionLoadingUserId(null);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  function getRoleClass(role) {
    if (role === "admin") {
      return "bg-purple-100 text-purple-700";
    }

    return "bg-blue-100 text-blue-700";
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="text-xl font-semibold">Loading users...</h2>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Admin Users</h1>
        <p className="mt-2 text-gray-600">
          Manage customers and admin accounts.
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

      {users.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900">
            No users found
          </h2>
          <p className="mt-2 text-gray-600">
            Registered users will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">User List</h2>
              <p className="mt-1 text-sm text-gray-500">
                Total users: {users.length}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    User
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Email
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Role
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Created
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-gray-100">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          ID: {user._id.slice(-6)}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {user.email}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {user.phone || "N/A"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getRoleClass(
                          user.role
                        )}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td className="px-4 py-4">
                      {user.isActive ? (
                        <button
                          onClick={() => handleDeactivateUser(user._id)}
                          disabled={actionLoadingUserId === user._id}
                          className="rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:border-gray-300 disabled:text-gray-400"
                        >
                          {actionLoadingUserId === user._id
                            ? "Deactivating..."
                            : "Deactivate"}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivateUser(user._id)}
                          disabled={actionLoadingUserId === user._id}
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:bg-gray-400"
                        >
                          {actionLoadingUserId === user._id
                            ? "Activating..."
                            : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
