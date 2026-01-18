"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "../lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Link } from "react-router-dom"
import { useAuth } from "@/components/hooks/use-auth"
import { Landmark } from "lucide-react"

export default function Accounts() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [loans, setLoans] = useState([])
  const [pendingLoans, setPendingLoans] = useState([])
  const [Loanloading, setLoanLoading] = useState(true)
  const [transactions, setTransactions] = useState([])
  const [transactionsLoading, setTransactionLoading] = useState(true)

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN"

  async function fetchAccounts() {
    if (!user?.userId) {
      setLoading(false)
      return
    }

    try {
      const data = await apiRequest(`/accounts/user/${user.userId}`)
      setAccounts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Failed to fetch accounts:", error)
      setError("Failed to load accounts.")
      setAccounts([])
    } finally {
      setLoading(false)
    }
  }

  async function fetchLoanData() {
    if (!user?.userId) return

    setLoanLoading(true)
    try {
      const userLoans = await apiRequest(`/loans/user/${user.userId}`)
      setLoans(userLoans || [])

      if (isAdmin) {
        const pending = await apiRequest("/loans/pending")
        setPendingLoans(pending || [])
      }
    } catch (error) {
      console.error("Failed to fetch loans:", error)
    } finally {
      setLoanLoading(false)
    }
  }

  async function fetchHistory(accountNumber) {
    if (!accountNumber) return

    setTransactionLoading(true)
    try {
      const data = await apiRequest(`/transactions/history/${accountNumber}`)
      const sorted = (data || []).sort(
        (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
      )
      setTransactions(sorted.slice(0, 3))

    } catch (err) {
      console.error("Failed to fetch history:", err)
      setError("Failed to load transaction history")
    } finally {
      setTransactionLoading(false)
    }
  }


  useEffect(() => {
    if (!user?.userId) return
    fetchAccounts()
    fetchLoanData()
  }, [user?.userId])

  useEffect(() => {
    if (accounts.length > 0 && accounts[0].accountNumber) {
      fetchHistory(accounts[0].accountNumber)
    }
  }, [accounts])


  function calculateEmi(principal, annualRate, tenureMonths) {
  if (annualRate === 0) {
    return principal / tenureMonths;
  }

  const monthlyRate = annualRate / (12 * 100);

  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);

  return Number(emi.toFixed(2));
}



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
          className="font-medium bg-primary text-white hover:bg-primary/90 cursor-pointer"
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
              <div className="absolute top-0 right-0 p-4 ">
                <div className="w-12 h-12 border-2 border-gray-400 rounded-lg flex justify-center items-center"><Landmark className="w-8 h-8 opacity-25"/></div>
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
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${account.accountStatus === "ACTIVE" || account.status === "ACTIVE"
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
            {transactionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.map((transaction, index) => (
                  <div
                    key={transaction.transactionId || index}
                    className="border border-gray-200 rounded-lg p-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${transaction.transactionType === "TRANSFER" || transaction.type === "TRANSFER"
                            ? "bg-blue-100 text-blue-700"
                            : transaction.transactionType === "DEPOSIT" || transaction.type === "DEPOSIT"
                              ? "bg-green-100 text-green-700"
                              : transaction.transactionType === "WITHDRAWAL" || transaction.type === "WITHDRAWAL"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                        >
                          {transaction.transactionType === "TRANSFER" || transaction.type === "TRANSFER"
                            ? "↔"
                            : transaction.transactionType === "DEPOSIT" || transaction.type === "DEPOSIT"
                              ? "↓"
                              : "↑"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {transaction.transactionType || transaction.type || "Transaction"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(transaction.timestamp).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold text-sm ${transaction.transactionType === "DEPOSIT" || transaction.type === "DEPOSIT"
                          ? "text-green-600"
                          : "text-gray-900"
                          }`}
                      >
                        {(transaction.transactionType === "DEPOSIT" || transaction.type === "DEPOSIT") && "+"}₹
                        {Number.parseFloat(transaction.amount || 0).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-600">No transactions yet.</p>
              </div>
            )}
            <Button
              variant="outline"
              className="w-full mt-4 border-primary text-primary hover:bg-primary/5 bg-transparent"
              asChild
            >
              <Link to="/dashboard/transactions">View All Activity</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border border-gray-200">
          <CardHeader>
            <CardTitle>Active Loans</CardTitle>
            <CardDescription>Track your ongoing loan applications and payments.</CardDescription>
          </CardHeader>
          <CardContent>
            {Loanloading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : loans.length > 0 ? (
              <div className="space-y-4">
                {loans.map((loan) => (
                  <div key={loan.loanId} className="border border-gray-200 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900">{loan.loanType || "Loan"}</p>
                        <p className="text-xs text-gray-500 mt-1">Status: {loan.status || "N/A"}</p>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${loan.status === "APPROVED"
                          ? "bg-green-100 text-green-800"
                          : loan.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : loan.status === "REJECTED"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {loan.status || "N/A"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-600">Amount</p>
                        <p className="font-semibold text-gray-900">
                          ₹{Number.parseFloat(loan.principalAmount || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Interest Rate</p>
                        <p className="font-semibold text-gray-900">
                          {Number.parseFloat(loan.interestRate || 0).toFixed(2)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Tenure</p>
                        <p className="font-semibold text-gray-900">{loan.tenureMonths || 0} months</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Monthly EMI</p>
                        {loan.status=="APPROVED"?<p className="font-semibold text-gray-900">
                          ₹
                          {calculateEmi(loan.principalAmount, loan.interestRate, loan.tenureMonths)}
                        </p>:<p className="font-semibold text-gray-900">LOAN STILL NOT APPROVED</p>}
                      </div>
                    </div>

                    {loan.status === "APPROVED" && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Remaining Amount</span>
                          <span className="font-semibold">
                            ₹
                            {Number.parseFloat(loan.remainingAmount || 0).toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{
                              width: `${100 - (loan.remainingAmount / loan.principalAmount) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="text-4xl mb-4 opacity-20">🏦</div>
                <p className="text-sm text-gray-600 mb-4">You have no active loans at the moment.</p>
                <Button
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary/5 bg-transparent"
                  asChild
                >
                  <Link to="/dashboard/loans">Explore Loan Options</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
