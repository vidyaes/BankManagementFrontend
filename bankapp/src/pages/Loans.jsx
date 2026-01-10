"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Landmark, Wallet, Clock } from "lucide-react"
import { Label } from "@/components/ui/label"

export default function LoansPage() {
  const loans = []
  const pendingLoans = []
  const isAdmin = false

  return (
    <div className="space-y-8">
  <div>
    <h1 className="text-3xl font-bold tracking-tight">Loan Management</h1>
    <p className="text-muted-foreground">Apply for loans and manage your repayments.</p>
  </div>

  <div className="grid gap-8 lg:grid-cols-2">
    {/* Row 1 — Apply Loan */}
    <Card>
      <CardHeader>
        <CardTitle>Apply for Loan</CardTitle>
        <CardDescription>Get the funds you need with competitive rates.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4">
          <div className="space-y-2">
            <Label>Loan Type</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERSONAL">Personal Loan (12%)</SelectItem>
                <SelectItem value="HOME">Home Loan (8.5%)</SelectItem>
                <SelectItem value="CAR">Car Loan (10%)</SelectItem>
                <SelectItem value="EDUCATION">Education Loan (9%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Amount (₹)</Label>
            <Input type="number" placeholder="100000" />
          </div>
          <div className="space-y-2">
            <Label>Tenure (Months)</Label>
            <Input type="number" placeholder="24" />
          </div>
          <Button className="w-full">Submit Application</Button>
        </form>
      </CardContent>
    </Card>

    {/* Row 1 — Active Loans */}
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Your Active Loans</h2>

      <Card className="overflow-hidden">
        <CardHeader className="pb-3 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary" />
              <span className="text-xs font-mono font-medium">LN000456</span>
            </div>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">APPROVED</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-sm text-muted-foreground">Remaining Balance</p>
              <p className="text-2xl font-bold">₹2,00,000</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Original Principal</p>
              <p className="text-sm font-medium">₹5,00,000</p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Repayment Progress</span>
              <span>60%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary w-[60%]" />
            </div>
          </div>

          <Button variant="outline" className="w-full bg-transparent">
            <Wallet className="mr-2 h-4 w-4" /> Pay EMI
          </Button>
        </CardContent>
      </Card>
    </div>

    {/* Row 2 — Full width (Pending / History / Empty state) */}
    <div className="lg:col-span-2">
      {isAdmin && pendingLoans.length > 0 ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Clock className="mr-2 h-5 w-5" /> Pending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent>...</CardContent>
        </Card>
      ) : (
        <Card className="border-dashed py-12 flex flex-col items-center justify-center text-muted-foreground">
          <Landmark className="h-12 w-12 opacity-20 mb-4" />
          <p>You don't have any loan history yet.</p>
        </Card>
      )}
    </div>
  </div>
</div>

  )
}
