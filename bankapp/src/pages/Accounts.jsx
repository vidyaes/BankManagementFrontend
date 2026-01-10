"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "../lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Link } from "react-router-dom"
import { useAuth } from "@/components/hooks/use-auth"

export default function Accounts() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchAccounts() {
      if (!user?.userId) {
        setLoading(false)
        return
      }
      try {
        const data = await apiRequest(`GET`, `/accounts/user/${user.userId}`)
        setAccounts(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("[v0] Failed to fetch accounts:", error)
        setError("Failed to load accounts. Please try again.")
        setAccounts([])
      } finally {
        setLoading(false)
      }
    }
    fetchAccounts()
  }, [user?.userId])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Accounts</h1>
          <p className="text-gray-600 mt-2">Welcome back to your financial overview.</p>
        </div>
        <Button
          onClick={() => navigate("/accounts/open")}
          className="font-medium bg-primary text-white hover:bg-primary/90"
        >
          <span className="mr-2">+</span> Open New Account
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accounts.length > 0 ? (
          accounts.map((account) => (
            <Card
              key={account.accountNumber}
              className="relative overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <div className="w-24 h-24 border-2 border-gray-400 rounded-lg"></div>
              </div>
              <CardHeader className="pb-3">
                <CardDescription className="font-medium uppercase tracking-wider text-gray-600">
                  {account.accountType || "Standard"} Account
                </CardDescription>
                <CardTitle className="text-2xl font-bold text-gray-900 mt-2">
                  ₹
                  {Number.parseFloat(account.balance || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm font-mono text-gray-500">{account.accountNumber}</p>
                <div className="flex gap-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      account.accountStatus === "ACTIVE" || account.status === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : account.accountStatus === "INACTIVE" || account.status === "INACTIVE"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {account.accountStatus || account.status || "UNKNOWN"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full border-2 border-dashed border-gray-300 bg-gray-50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="rounded-full bg-gray-200 p-4 mb-4">
                <div className="w-8 h-8 text-gray-400">💳</div>
              </div>
              <h3 className="text-lg font-medium text-gray-900">No accounts found</h3>
              <p className="text-gray-600 text-center max-w-sm mt-2">
                You haven't opened any banking accounts yet. Click the button above to get started.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-gray-200">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest transactions across all accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 py-4 text-center">
                View recent transactions in the Transactions page.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full mt-4 border-primary text-primary hover:bg-primary/5 bg-transparent"
              asChild
            >
              <Link to="/transactions">View All Activity</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border border-gray-200">
          <CardHeader>
            <CardTitle>Active Loans</CardTitle>
            <CardDescription>Track your ongoing loan applications and payments.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <div className="text-4xl mb-4 opacity-20">🏦</div>
            <p className="text-sm text-gray-600 mb-4">You have no active loans at the moment.</p>
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/5 bg-transparent" asChild>
              <Link to="/loans">Explore Loan Options</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
