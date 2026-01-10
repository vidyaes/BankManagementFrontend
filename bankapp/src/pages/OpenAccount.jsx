"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "@/lib/api-client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/hooks/use-auth"
import * as Select from "@radix-ui/react-select"

export default function OpenAccountPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    accountType: "SAVINGS",
    balance: "",
  })
  console.log(error);
  

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSelectChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      accountType: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!formData.balance || Number.parseFloat(formData.balance) <= 0) {
      setError("Please enter a valid initial balance")
      setLoading(false)
      return
    }

    try {
      const response = await apiRequest("/accounts", {
        method: "POST",
        body: JSON.stringify({
          accountType: formData.accountType,
          balance: Number.parseFloat(formData.balance),
        }),
      })

      
      
      if (response) {
        setSuccess(true)
        setTimeout(() => {
          navigate("/dashboard/accounts")
        }, 2000)
      }
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-xl border border-slate-200 rounded-xl">
        <div className="p-8">
          <h1 className="text-2xl font-semibold text-slate-900 mb-1">
            Open New Account
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Create a new bank account securely in just a few steps.
          </p>

          {success && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3">
              <p className="text-green-700 text-sm">
                Account created successfully. Redirecting…
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <Label htmlFor="accountType" className="text-sm text-slate-700">
                Account Type
              </Label>
              <Select.Root value={formData.accountType} onValueChange={handleSelectChange}>
                <Select.Trigger className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-left text-slate-900">
                  <Select.Value />
                </Select.Trigger>

                <Select.Portal>
                  <Select.Content className="rounded-md border bg-white shadow-lg">
                    <Select.Viewport>
                      <Select.Item value="SAVINGS" className="px-2 py-1 cursor-pointer hover:bg-slate-100">
                        <Select.ItemText>Savings Account</Select.ItemText>
                      </Select.Item>
                      <Select.Item value="CURRENT" className="px-3 py-1 cursor-pointer hover:bg-slate-100">
                        <Select.ItemText>Current Account</Select.ItemText>
                      </Select.Item>
                      {/* <Select.Item value="FIXED" className="px-3 py-1 cursor-pointer hover:bg-slate-100">
                        <Select.ItemText>Fixed Account</Select.ItemText>
                      </Select.Item> */}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>

            </div>

            <div className="space-y-1">
              <Label htmlFor="balance" className="text-sm text-slate-700">
                Initial Deposit
              </Label>
              <Input
                id="balance"
                name="balance"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter initial amount"
                value={formData.balance}
                onChange={handleChange}
                className="h-10 rounded-md border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            <div className="pt-4 space-y-3">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 cursor-pointer text-white font-medium rounded-md transition disabled:opacity-50"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard/accounts")}
                className="w-full h-11 border-slate-300 text-slate-700 cursor-pointer hover:bg-slate-100 rounded-md"
              >
                Back to Accounts
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )

}
