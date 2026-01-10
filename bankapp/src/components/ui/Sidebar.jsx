"use client"

import { Link, useLocation, useNavigate } from "react-router-dom"
import { LayoutDashboard, ArrowRightLeft, Banknote, Users, LogOut, Landmark, UserCircle, Book } from "lucide-react"
import { useAuth } from "../hooks/use-auth"
import { cn } from "@/lib/utils"
import { assets } from "@/assets/assets"

export function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()


  const routes = [
    {
      label: "Accounts",
      icon: Book,
      href: "/dashboard/accounts",
      roles: ["CUSTOMER", "ADMIN", "SUPER_ADMIN"],
    },
    {
      label: "Transactions",
      icon: ArrowRightLeft,
      href: "/dashboard/transactions",
      roles: ["CUSTOMER", "ADMIN", "SUPER_ADMIN"],
    },
    {
      label: "Loans",
      icon: Banknote,
      href: "/dashboard/loans",
      roles: ["CUSTOMER", "ADMIN", "SUPER_ADMIN"],
    },
    {
      label: "User Management",
      icon: Users,
      href: "/dashboard/admin/users",
      roles: ["ADMIN", "SUPER_ADMIN"],
    },
  ]

  const filteredRoutes = routes.filter((route) => user && route.roles.includes(user.role))

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="flex h-full w-64 flex-col bg-card border-r shadow-sm">
      <div className="flex gap-4 h-16 items-center px-6 border-b">
        <img src={assets.icici_png} className="w-7 h-7" alt="" />
        <span className="text-lg font-bold text-primary"><i className="text-orange-500">ICICI </i> Bank</span>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {filteredRoutes.map((route) => (
            <Link
              key={route.href}
              to={route.href}
              className={cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                location.pathname === route.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <route.icon
                className={cn(
                  "mr-3 h-5 w-5",
                  location.pathname === route.href ? "text-primary" : "text-muted-foreground",
                )}
              />
              {route.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="p-4 border-t">
        <div className="flex items-center px-3 py-2 mb-2">
          <UserCircle className="h-8 w-8 text-muted-foreground mr-3" />
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.role}</p>
            <p className="text-xs text-muted-foreground truncate">ID: {user?.userId}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center px-3 py-2 text-sm font-medium cursor-pointer text-destructive hover:bg-destructive/10 rounded-md transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
