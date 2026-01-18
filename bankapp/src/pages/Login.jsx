"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "@/lib/api-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, AlertTriangle, Lock, CheckCircle } from "lucide-react"
import { assets } from "@/assets/assets"
import { useAuth } from "@/components/hooks/use-auth"

// Security Warning Modal Component
function SecurityWarningModal({ isOpen, onRetry, error }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden transform transition-all">
        {/* Red Alert Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-8 flex flex-col items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 rounded-full blur-xl animate-pulse" />
            <AlertTriangle className="h-16 w-16 text-white relative animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold text-white mt-4 text-center">¡Hola Hacker!</h2>
        </div>

        {/* Message Section */}
        <div className="px-6 py-8 text-center space-y-4">
          <div className="space-y-2">
            <p className="text-base font-semibold text-gray-900">Access Denied</p>
            <p className="text-sm text-gray-600">
              Your login credentials don't match our records. All unauthorized access attempts are logged and monitored.
            </p>
          </div>

          {/* Error Details */}
          <div className="bg-red-50 border-l-4 border-red-400 p-3 rounded">
            <p className="text-xs text-red-700 font-mono break-words">{error}</p>
          </div>

          {/* Security Reminder */}
          <div className="bg-blue-50 rounded-lg p-3 mt-4">
            <div className="flex items-start gap-2">
              <Lock className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                <strong>Security Tip:</strong> Never share your credentials. We'll never ask for your password via email or phone.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 py-6 bg-gray-50 flex flex-col gap-3 border-t">
          <Button
            onClick={onRetry}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 cursor-pointer hover:from-orange-600 hover:to-orange-700 text-white font-semibold"
          >
            Try Again
          </Button>
          <p className="text-xs text-gray-500 text-center">
            Forgot your password? Contact support for assistance.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [showSecurityModal, setShowSecurityModal] = useState(false)
  const [modalError, setModalError] = useState("")
  const [tab, setTab] = useState("login")
  const navigate = useNavigate()
  const login = useAuth((state) => state.login)

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email")
    const password = formData.get("password")

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })

      login({
        token: data.token,
        role: data.role,
        userId: data.userId,
      })

      navigate("/dashboard")
    } catch (err) {
      setModalError(err.message || "Invalid credentials provided")
      setShowSecurityModal(true)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const payload = Object.fromEntries(formData)

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      })
      alert("Registration successful! Please login.")
      setTab("login")
    } catch (err) {
      setModalError(err.message || "Registration failed")
      setShowSecurityModal(true)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = () => {
    setShowSecurityModal(false)
    setModalError("")
  }

  return (
    <>
      <SecurityWarningModal isOpen={showSecurityModal} onRetry={handleRetry} error={modalError} />

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-md">
          {/* Header Section */}
          <div className="text-center mb-8 space-y-3">
            <div className="flex justify-center mb-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-white rounded-2xl p-4">
                  <img src={assets.icici_png || "/placeholder.svg"} className="w-12 h-12" alt="Bank Logo" />
                </div>
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              <i className="text-orange-500">ICICI </i>Bank
            </h1>
            <p className="text-gray-400 text-sm">Your trusted digital banking platform</p>
          </div>

          {/* Main Card */}
          <Card className="border-0 bg-slate-700/50 backdrop-blur-xl shadow-2xl">
            <CardContent className="p-6 sm:p-8">
              <Tabs value={tab} onValueChange={setTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-600/50">
                  <TabsTrigger value="login" className="cursor-pointer text-sm sm:text-base">
                    Login
                  </TabsTrigger>
                  <TabsTrigger value="register" className="cursor-pointer text-sm sm:text-base">
                    Register
                  </TabsTrigger>
                </TabsList>

                {/* Login Tab */}
                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-200 text-sm font-semibold">
                        Email Address
                      </Label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity blur" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="name@example.com"
                          className="relative bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-gray-200 text-sm font-semibold">
                        Password
                      </Label>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity blur" />
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          placeholder="••••••••"
                          className="relative bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full cursor-pointer bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold h-10 mt-6 transition-all hover:shadow-lg hover:shadow-orange-500/50"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          <Lock className="mr-2 h-4 w-4 " />
                          Login
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>

                {/* Register Tab */}
                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-gray-200 text-sm font-semibold">
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="John Doe"
                        className="bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-email" className="text-gray-200 text-sm font-semibold">
                        Email Address
                      </Label>
                      <Input
                        id="reg-email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        className="bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-password" className="text-gray-200 text-sm font-semibold">
                        Password
                      </Label>
                      <Input
                        id="reg-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="pancardId" className="text-gray-200 text-sm font-semibold">
                        PAN Card ID
                      </Label>
                      <Input
                        id="pancardId"
                        name="pancardId"
                        placeholder="ABCDE1234F"
                        className="bg-slate-600/50 border-slate-500 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r cursor-pointer from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold h-10 mt-6 transition-all hover:shadow-lg hover:shadow-green-500/50"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating Account...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Create Account
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Footer Info */}
          <p className="text-center text-gray-500 text-xs mt-8">
            🔒 Encrypted & Secure | Enterprise-Grade Protection
          </p>
        </div>
      </div>
    </>
  )
}
