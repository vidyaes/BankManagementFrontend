"use client"

import { useState, useEffect } from "react"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/hooks/use-auth"

export default function LoansPage() {
  const { user } = useAuth()
  const [loans, setLoans] = useState([])
  const [pendingLoans, setPendingLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [loanType, setLoanType] = useState("")
  const [principalAmount, setPrincipalAmount] = useState("")
  const [tenureMonths, setTenureMonths] = useState("")
  const [emiAmountInput, setEmiAmountInput] = useState({})

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN"

  useEffect(() => {
    fetchData()
  }, [user])

  async function fetchData() {
    if (!user) return
    setLoading(true)
    try {
      const userLoans = await apiRequest(`/loans/user/${user.userId}`)
      setLoans(userLoans)
      console.log(userLoans);

      if (isAdmin) {
        const pending = await apiRequest("/loans/pending")
        setPendingLoans(pending)
      }
    } catch (error) {
      console.error("Failed to fetch loans:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleApplyLoan(e) {
    e.preventDefault()
    setActionLoading(true)

    try {
      await apiRequest("/loans/apply", {
        method: "POST",
        body: JSON.stringify({
          loanType,
          principalAmount: Number(principalAmount),
          tenureMonths: Number(tenureMonths),
          userId: user?.userId,
        }),
      })
      alert("Loan application submitted successfully!")
      setLoanType("")
      setPrincipalAmount("")
      setTenureMonths("")
      fetchData()
    } catch (error) {
      alert(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleLoanAction(loanId, action) {
    setActionLoading(true)
    try {
      await apiRequest(`/loans/${loanId}/${action}`, { method: "PUT" })
      alert(`Loan ${action}ed successfully!`)
      fetchData()
    } catch (error) {
      alert(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function handlePayEMI(loanNumber) {
    const amount = emiAmountInput[loanNumber]
    if (!amount || Number(amount) <= 0) {
      alert("Please enter a valid EMI amount")
      return
    }

    setActionLoading(true)
    try {
      await apiRequest(`/loans/emi/${loanNumber}`, {
        method: "PUT",
        body: JSON.stringify({
          amount: Number(amount),
          accountNumber: null, // Backend will extract from token for non-admin users
        }),
      })
      alert("EMI paid successfully!")
      setEmiAmountInput({ ...emiAmountInput, [loanNumber]: "" })
      fetchData()
    } catch (error) {
      alert(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Loan Management</h1>
        <p className="text-slate-600">Apply for loans and manage your repayments.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Apply for Loan</CardTitle>
              <CardDescription>Get the funds you need with competitive rates.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleApplyLoan} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="loanType">Loan Type</Label>
                  <Select value={loanType} onValueChange={setLoanType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERSONAL">PERSONAL(10.5)</SelectItem>
                      <SelectItem value="HOME">HOME(8.2)</SelectItem>
                      <SelectItem value="CAR">VEHICLE(9.0)</SelectItem>
                      <SelectItem value="EDUCATION">EDUCATION(6.1)</SelectItem>
                      <SelectItem value="BUSINESS">BUSINESS(12.5)</SelectItem>
                      <SelectItem value="GOLD">GOLD(7.0)</SelectItem>
                      <SelectItem value="PROPERTY">PROPERTY(9.5)</SelectItem>
                      <SelectItem value="AGRICULTURE">AGRICULTURE(5.2)</SelectItem>
                      <SelectItem value="CONSUMER">CONSUMER(12.3)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="principalAmount">Amount (₹)</Label>
                  <Input
                    id="principalAmount"
                    type="number"
                    min="10000"
                    value={principalAmount}
                    onChange={(e) => setPrincipalAmount(e.target.value)}
                    placeholder="100000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tenureMonths">Tenure (Months)</Label>
                  <Input
                    id="tenureMonths"
                    type="number"
                    min="6"
                    max="360"
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(e.target.value)}
                    placeholder="24"
                    required
                  />
                </div>
                <Button type="submit" className="w-full cursor-pointer" disabled={actionLoading}>
                  {actionLoading ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {isAdmin && pendingLoans.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="text-yellow-900">⏱ Pending Approvals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingLoans.map((loan) => (
                  <div key={loan.loanNumber} className="p-3 rounded-lg bg-white border space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-mono text-slate-500">{loan.loanNumber}</p>
                        <p className="font-bold text-lg">₹{loan.principalAmount.toLocaleString()}</p>
                      </div>
                      <Badge variant="outline">{loan.tenureMonths} mo</Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleLoanAction(loan.loanNumber, "approve")}
                        disabled={actionLoading}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-red-600 hover:bg-red-700"
                        onClick={() => handleLoanAction(loan.loanNumber, "reject")}
                        disabled={actionLoading}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold">Your Active Loans</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {loans.map((loan) =>loan.remainingAmount!=0 && (
              <Card key={loan.loanNumber} className="overflow-hidden">
                <CardHeader className="pb-3 border-b bg-slate-50">
                  <div className="flex   items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🏦</span>
                      <span className="text-xs font-mono font-medium">{loan.loanNumber}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={"text-xs bg-white text-black"}>
                        {loan.loanType}
                      </Badge>
                      <Badge
                        className={
                          loan.status === "APPROVED"
                            ? "bg-green-100 text-green-700"
                            : loan.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }
                      >
                        {loan.status}
                      </Badge>
                    </div>

                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-sm text-slate-600">Remaining Balance</p>
                      <p className="text-2xl font-bold">₹{loan.remainingAmount.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-600">Original Principal</p>
                      <p className="text-sm font-medium">₹{loan.principalAmount.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Repayment Progress</span>
                      <span>
                        {Math.round(((loan.principalAmount - loan.remainingAmount) / loan.principalAmount) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all"
                        style={{
                          width: `${((loan.principalAmount - loan.remainingAmount) / loan.principalAmount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  {loan.status === "APPROVED" && loan.remainingAmount > 0  && (
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="EMI amount"
                        value={emiAmountInput[loan.loanNumber] || ""}
                        onChange={(e) => setEmiAmountInput({ ...emiAmountInput, [loan.loanNumber]: e.target.value })}
                        className="flex-1"
                        min="1"
                      />
                      <Button
                        onClick={() => handlePayEMI(loan.loanNumber)}
                        disabled={actionLoading || !emiAmountInput[loan.loanNumber]}
                        className="whitespace-nowrap"
                      >
                        💳 Pay
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {loans.length === 0 && (
              <Card className="col-span-full border-dashed py-12 flex flex-col items-center justify-center text-slate-500">
                <span className="text-4xl mb-4">🏦</span>
                <p>You don't have any loan history yet.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
