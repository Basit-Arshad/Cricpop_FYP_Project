import { Navigate } from "react-router-dom";

function GuestRoute({ children }) {
  return localStorage.getItem("token") ? <Navigate to="/" replace /> : children;
}

export default GuestRoute;
