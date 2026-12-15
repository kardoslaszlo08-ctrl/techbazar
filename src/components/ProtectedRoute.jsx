import { Navigate, Outlet } from "react-router"
import { useContext } from "react"
import { UserContext } from "../context/UserContext"

export const ProtectedRoute = () => {
  const { user, loading } = useContext(UserContext)

  if (loading) return <span className="loading loading-spinner text-primary"></span>

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}