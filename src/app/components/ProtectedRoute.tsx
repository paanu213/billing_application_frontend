import { Navigate, Outlet } from 'react-router'
import { getAccessToken } from '../utils/auth'

export function ProtectedRoute() {
    if (!getAccessToken()) {
        return <Navigate to="/login" replace />
    }
    return <Outlet />
}
