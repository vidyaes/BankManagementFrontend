"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowRightLeft, Plus, Minus, Download, History } from "lucide-react"
import { Label } from "@/components/ui/label"

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">Manage your funds and view history.</p>
      </div>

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

              <TabsContent value="transfer" className="space-y-4">
                <div className="space-y-2">
                  <Label>From Account</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="123">Savings (123)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>To Account Number</Label>
                  <Input placeholder="AC..." />
                </div>

                <div className="space-y-2">
                  <Label>Amount (₹)</Label>
                  <Input type="number" />
                </div>

                <Button className="w-full">Confirm Transfer</Button>
              </TabsContent>

              <TabsContent value="deposit" className="space-y-4">
                <Label>Amount to Deposit</Label>
                <Input type="number" />
                <Button className="w-full">Deposit Funds</Button>
              </TabsContent>

              <TabsContent value="withdraw" className="space-y-4">
                <Label>Amount to Withdraw</Label>
                <Input type="number" />
                <Button className="w-full">Withdraw Funds</Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex justify-between flex-row">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Review recent activity.</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <History className="mr-2 h-4 w-4" /> Refresh
            </Button>
          </CardHeader>

          <CardContent>
            <div className="rounded-md border">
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
                  <TableRow>
                    <TableCell className="flex items-center">
                      <ArrowRightLeft className="mr-2 h-4 w-4 text-blue-600" /> TRANSFER
                    </TableCell>
                    <TableCell className="font-mono text-xs">To 987654</TableCell>
                    <TableCell>01/01/2026</TableCell>
                    <TableCell className="text-right text-red-600 font-semibold">- ₹5000</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell className="flex items-center">
                      <Plus className="mr-2 h-4 w-4 text-green-600" /> DEPOSIT
                    </TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>31/12/2025</TableCell>
                    <TableCell className="text-right text-green-600 font-semibold">+ ₹10000</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Download className="h-8 w-8 mb-4 opacity-20" />
              <p>No more transactions.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
