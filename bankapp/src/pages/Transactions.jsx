"use client"

import { useState, useEffect } from "react"
import { apiRequest } from "../lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { useAuth } from "@/components/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function TransactionsPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [selectedAccount, setSelectedAccount] = useState("")
  const [accountHistoryAccount, setAccountHistoryAccount] = useState("")
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchAccounts() {
      if (!user?.userId) return
      try {
        setLoading(true)
        const data = await apiRequest(`/accounts/user/${user.userId}`, {

        })
        setAccounts(data || [])
        if (data && data.length > 0) {
          setSelectedAccount(data[0].accountNumber)
          setAccountHistoryAccount(data[0].accountNumber)
        }
        setError(null)
      } catch (err) {
        console.error("Failed to fetch accounts:", err)
        setError("Failed to load accounts")
      } finally {
        setLoading(false)
      }
    }
    fetchAccounts()
  }, [user])

  useEffect(() => {
    if (accountHistoryAccount) {
      fetchHistory()
    }
  }, [accountHistoryAccount])

  async function fetchHistory() {
    setLoading(true)
    try {
      const data = await apiRequest(`/transactions/history/${accountHistoryAccount}`)
      const sortedTransactions = (data || []).sort(
        (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime(),
      )
      console.log(data);

      setTransactions(sortedTransactions)
      setError(null)
    } catch (err) {
      console.error("Failed to fetch history:", err)
      setError("Failed to load transaction history")
    } finally {
      setLoading(false)
    }
  }

  async function handleTransaction(e, type) {
    e.preventDefault()
    setActionLoading(true)
    const formData = new FormData(e.currentTarget)

    try {
      const payload = {
        accountNumber: selectedAccount,
        fromAccountNumber: selectedAccount,
        toAccountNumber: formData.get("toAccountNumber") || null,
        amount: Number.parseFloat(formData.get("amount")),
      }

      const endpoint = `/transactions/${type}`

      await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      })

      const message = `${type.charAt(0).toUpperCase() + type.slice(1)} successful!`
      alert(message)

      await fetchHistory()

      const updatedAccounts = await apiRequest(`/accounts/user/${user?.userId}`)
      setAccounts(updatedAccounts || [])

      e.currentTarget.reset()
      setError(null)
    } catch (err) {
      console.error("Transaction error:", err)
      setError(err.message || `${type} failed. Please try again.`)
      alert(error)
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">Manage your funds and view history.</p>
        </div>
      </div>

      {/* {error && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">{error}</div>} */}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Move your money instantly.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="transfer">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="transfer">Transfer</TabsTrigger>
                <TabsTrigger value="deposit">Deposit</TabsTrigger>
                <TabsTrigger value="withdraw">Withdraw</TabsTrigger>
              </TabsList>

              <TabsContent value="transfer">
                <form onSubmit={(e) => handleTransaction(e, "transfer")} className="space-y-4">
                  <div className="space-y-2">
                    <Label>From Account</Label>
                    {selectedAccount && (
                      <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {accounts.map((acc) => (
                            <SelectItem key={acc.accountNumber} value={String(acc.accountNumber)}>
                              {acc.accountType} ({acc.accountNumber})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transferToAccount">To Account Number</Label>
                    <Input
                      id="transferToAccount"
                      name="toAccountNumber"
                      placeholder="Enter recipient account number"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transferAmount">Amount (₹)</Label>
                    <Input
                      id="transferAmount"
                      name="amount"
                      type="number"
                      min="1"
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full cursor-pointer" disabled={actionLoading}>
                    {actionLoading ? "Processing..." : "Confirm Transfer"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="deposit">
                <form onSubmit={(e) => handleTransaction(e, "deposit")} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="depositAmount">Amount to Deposit (₹)</Label>
                    <Input
                      id="depositAmount"
                      name="amount"
                      type="number"
                      min="1"
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={actionLoading}>
                    {actionLoading ? "Processing..." : "Deposit Funds"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="withdraw">
                <form onSubmit={(e) => handleTransaction(e, "withdraw")} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="withdrawAmount">Amount to Withdraw (₹)</Label>
                    <Input
                      id="withdrawAmount"
                      name="amount"
                      type="number"
                      min="1"
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={actionLoading}>
                    {actionLoading ? "Processing..." : "Withdraw Funds"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 gap-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
            <div className="flex flex-col gap-2">
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Review all movements for the selected account.</CardDescription>
              <Select value={accountHistoryAccount} onValueChange={setAccountHistoryAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((acc) => (
                    <SelectItem key={acc.accountNumber} value={acc.accountNumber}>
                      {acc.accountType} ({acc.accountNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={fetchHistory} disabled={loading}>
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-muted-foreground">Loading transactions...</p>
              </div>
            ) : transactions.length > 0 ? (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Counterparty</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx, idx) => {
                      const isCredit = tx.toAccount === selectedAccount
                      return (
                        <TableRow key={tx.id || idx}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {tx.transactionType === "DEPOSIT" && <span className="text-green-600">+</span>}
                              {tx.transactionType === "WITHDRAW" && <span className="text-red-600">−</span>}
                              {tx.transactionType === "TRANSFER" && <span className="text-blue-600">↔</span>}
                              {tx.transactionType}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">
                            {tx.transactionType === "TRANSFER"
                              ? isCredit
                                ? `From ${tx.fromAccount}`
                                : `To ${tx.toAccount}`
                              : "-"}
                          </TableCell>
                          <TableCell>{tx.timestamp ? new Date(tx.timestamp).toLocaleDateString() : "N/A"}</TableCell>
                          <TableCell
                            className={`text-right font-semibold ${isCredit ? "text-green-600" : "text-red-600"}`}
                          >
                            {isCredit ? "+" : "-"} ₹{tx.amount.toLocaleString("en-IN")}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <p>No transactions found for this account.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
