"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "@/lib/api-client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { useAuth } from "@/components/hooks/use-auth"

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
      const response = await apiRequest("POST", "/accounts", {
        accountType: formData.accountType,
        balance: Number.parseFloat(formData.balance),
      })

      if (response) {
        setSuccess(true)
        setTimeout(() => {
          navigate("/accounts")
        }, 2000)
      }
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-md mx-auto">
        <Card className="bg-slate-800 border-slate-700">
          <div className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-white mb-2">Open New Account</h1>
            <p className="text-slate-400 text-sm mb-6">Create a new account to manage your finances</p>

            {success && (
              <div className="mb-4 p-4 bg-green-500/20 border border-green-500 rounded-lg">
                <p className="text-green-400 text-sm">Account created successfully! Redirecting...</p>
              </div>
            )}

            {error && (
              <div className="mb-4 p-4 bg-red-500/20 border border-red-500 rounded-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="accountType" className="text-slate-300 text-sm font-medium">
                  Account Type
                </Label>
                <Select
                  value={formData.accountType}
                  onChange={handleSelectChange}
                  className="mt-2 w-full bg-slate-700 border-slate-600 text-white focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="SAVINGS">Savings Account</option>
                  <option value="CURRENT">Current Account</option>
                  <option value="BUSINESS">Business Account</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="balance" className="text-slate-300 text-sm font-medium">
                  Initial Balance
                </Label>
                <Input
                  id="balance"
                  name="balance"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter initial balance"
                  value={formData.balance}
                  onChange={handleChange}
                  className="mt-2 w-full bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition disabled:opacity-50"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <Button
                type="button"
                onClick={() => navigate("/accounts")}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 px-4 rounded-lg transition"
              >
                Back to Accounts
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  )
}
