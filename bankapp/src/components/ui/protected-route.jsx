"use client"

import { Navigate } from "react-router-dom"
import { useAuth } from "../hooks/use-auth"


export function ProtectedRoute({ children }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/" replace />
  }

  return children
}
