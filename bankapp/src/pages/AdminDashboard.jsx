"use client"

import { useState, useEffect } from "react"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/hooks/use-auth"

export default function AdminDashboard() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [pendingLoans, setPendingLoans] = useState([])
  const [allAccounts, setAllAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("users")
  console.log(pendingLoans);
  

  const [showCreateAdminForm, setShowCreateAdminForm] = useState(false)
  const [createAdminLoading, setCreateAdminLoading] = useState(false)
  const [adminFormData, setAdminFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
  })
  const [formError, setFormError] = useState("")

  useEffect(() => {
    fetchAllData()
  }, [])

  async function fetchAllData() {
    setLoading(true)
    try {
      const [usersData, loansData] = await Promise.all([apiRequest("/users"), apiRequest("/loans/pending")])
      setUsers(usersData)
      setPendingLoans(loansData)
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateAdmin(e) {
    e.preventDefault()
    setFormError("")

    if (adminFormData.password !== adminFormData.confirmPassword) {
      setFormError("Passwords do not match")
      return
    }

    if (adminFormData.password.length < 6) {
      setFormError("Password must be at least 6 characters")
      return
    }

    setCreateAdminLoading(true)
    try {
      await apiRequest("/users/super-admin/admin", {
        method: "POST",
        body: JSON.stringify({
          name: adminFormData.name,
          email: adminFormData.email,
          password: adminFormData.password,
          phoneNumber: adminFormData.phoneNumber,
        }),
      })

      alert("Admin created successfully")
      setAdminFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        phoneNumber: "",
      })
      setShowCreateAdminForm(false)
      fetchAllData()
    } catch (error) {
      setFormError(error.message || "Failed to create admin")
    } finally {
      setCreateAdminLoading(false)
    }
  }

  function handleFormInputChange(e) {
    const { name, value } = e.target
    setAdminFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function toggleUserStatus(userId, currentStatus) {
    setActionLoading(`user-${userId}`)
    const action = currentStatus === "ACTIVE" ? "block" : "unblock"
    try {
      await apiRequest(`/users/${userId}/${action}`, { method: "PUT" })
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? { ...u, status: action === "block" ? "BLOCKED" : "ACTIVE" } : u)),
      )
    } catch (error) {
      alert(error.message)
    } finally {
      setActionLoading(null)
    }
  }

  async function handleLoanApproval(loanId, action) {
    setActionLoading(`loan-${loanId}`)
    try {
      await apiRequest(`/loans/${loanId}/${action}`, { method: "PUT" })
      setPendingLoans((prev) => prev.filter((loan) => loan.loanId !== loanId))
      alert(`Loan ${action}ed successfully`)
    } catch (error) {
      alert(error.message)
    } finally {
      setActionLoading(null)
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, accounts, and loan approvals</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="loans">Pending Loans ({pendingLoans.length})</TabsTrigger>
          {currentUser?.role === "SUPER_ADMIN" && <TabsTrigger value="create-admin">Create Admin</TabsTrigger>}
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card className="border-none shadow-md">
            <CardHeader className="bg-muted/30">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Block or unblock users and manage access</CardDescription>
                </div>
                <div className="relative w-full max-w-sm">
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u.userId}>
                      <TableCell className="pl-6 font-mono text-xs font-medium">{u.userId}</TableCell>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={u.role === "SUPER_ADMIN" ? "default" : u.role === "ADMIN" ? "secondary" : "outline"}
                          className="uppercase text-xs"
                        >
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={u.status === "ACTIVE" ? "default" : "destructive"}
                          className={
                            u.status === "ACTIVE"
                              ? "bg-green-100 text-green-700 hover:bg-green-100"
                              : "bg-red-100 text-red-700 hover:bg-red-100"
                          }
                        >
                          {u.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        {u.userId !== currentUser?.userId && u.role !== "SUPER_ADMIN" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className={
                              u.status === "ACTIVE"
                                ? "text-destructive hover:text-destructive hover:bg-destructive/10"
                                : "text-green-600 hover:text-green-600 hover:bg-green-50"
                            }
                            onClick={() => toggleUserStatus(u.userId, u.status)}
                            disabled={actionLoading === `user-${u.userId}`}
                          >
                            {actionLoading === `user-${u.userId}` ? "..." : u.status === "ACTIVE" ? "Block" : "Unblock"}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredUsers.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <p>No users found</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loans" className="space-y-4">
          <Card className="border-none shadow-md">
            <CardHeader className="bg-muted/30">
              <CardTitle>Pending Loan Approvals</CardTitle>
              <CardDescription>Review and approve or reject loan applications</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Loan ID</TableHead>
                    {/* <TableHead>User ID</TableHead> */}
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Tenure</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingLoans.map((loan) => (
                    <TableRow key={loan.loanId}>
                      <TableCell className="pl-6 font-mono text-xs">{loan.loanNumber}</TableCell>
                      {/* <TableCell className="font-medium">{loan.userId}</TableCell> */}
                      <TableCell>
                        <Badge variant="outline" className="uppercase text-xs">
                          {loan.loanType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">₹{loan.principalAmount?.toLocaleString()}</TableCell>
                      <TableCell>{loan.tenureMonths} months</TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 uppercase text-xs">
                          {loan.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6 space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:text-green-600 hover:bg-green-50"
                          onClick={() => handleLoanApproval(loan.loanNumber, "approve")}
                          disabled={actionLoading === `loan-${loan.loanNumber}`}
                        >
                          {actionLoading === `loan-${loan.loanNumber}` ? "..." : "Approve"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleLoanApproval(loan.loanNumber, "reject")}
                          disabled={actionLoading === `loan-${loan.loanNumber}`}
                        >
                          {actionLoading === `loan-${loan.loanNumber}` ? "..." : "Reject"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {pendingLoans.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <p>No pending loan applications</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {currentUser?.role === "SUPER_ADMIN" && (
          <TabsContent value="create-admin" className="space-y-4">
            <Card className="border-none shadow-md max-w-2xl">
              <CardHeader className="bg-muted/30">
                <CardTitle>Create New Admin</CardTitle>
                <CardDescription>Create a new administrator account</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Admin name"
                        value={adminFormData.name}
                        onChange={handleFormInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="admin@example.com"
                        value={adminFormData.email}
                        onChange={handleFormInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={adminFormData.phoneNumber}
                      onChange={handleFormInputChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Enter password"
                        value={adminFormData.password}
                        onChange={handleFormInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="Confirm password"
                        value={adminFormData.confirmPassword}
                        onChange={handleFormInputChange}
                        required
                      />
                    </div>
                  </div>

                  {formError && (
                    <div className="bg-destructive/10 text-destructive text-sm p-3 rounded">{formError}</div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button type="submit" disabled={createAdminLoading} className="bg-primary hover:bg-primary/90">
                      {createAdminLoading ? "Creating..." : "Create Admin"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowCreateAdminForm(false)
                        setAdminFormData({ name: "", email: "", password: "", confirmPassword: "", phoneNumber: "" })
                        setFormError("")
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}





// "use client"

// import { useState, useEffect } from "react"
// import { apiRequest } from "@/lib/api-client"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { Input } from "@/components/ui/input"
// import { useAuth } from "@/components/hooks/use-auth"

// export default function AdminDashboard() {
//   const { user: currentUser } = useAuth()
//   const [users, setUsers] = useState([])
//   const [pendingLoans, setPendingLoans] = useState([])
//   const [allAccounts, setAllAccounts] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [actionLoading, setActionLoading] = useState(null)
//   const [searchQuery, setSearchQuery] = useState("")
//   const [selectedLoanDetails, setSelectedLoanDetails] = useState(null)
//   const [activeTab, setActiveTab] = useState("users")
// console.log(pendingLoans);
  

//   useEffect(() => {
//     fetchAllData()
//   }, [])

//   async function fetchAllData() {
//     setLoading(true)
//     try {
//       const [usersData, loansData] = await Promise.all([apiRequest("/users"), apiRequest("/loans/pending")])
//       setUsers(usersData)
//       setPendingLoans(loansData)
//     } catch (error) {
//       console.error("Failed to fetch data:", error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   async function toggleUserStatus(userId, currentStatus) {
//     setActionLoading(`user-${userId}`)
//     const action = currentStatus === "ACTIVE" ? "block" : "unblock"
//     try {
//       await apiRequest(`/users/${userId}/${action}`, { method: "PUT" })
//       setUsers((prev) =>
//         prev.map((u) => (u.userId === userId ? { ...u, status: action === "block" ? "BLOCKED" : "ACTIVE" } : u)),
//       )
//     } catch (error) {
//       alert(error.message)
//     } finally {
//       setActionLoading(null)
//     }
//   }

//   async function toggleAccountStatus(accountNumber, currentStatus) {
//     setActionLoading(`account-${accountNumber}`)
//     const action = currentStatus === "ACTIVE" ? "block" : "unblock"
//     try {
//       await apiRequest(`/accounts/${accountNumber}/${action}`, { method: "PUT" })
//       setAllAccounts((prev) =>
//         prev.map((a) =>
//           a.accountNumber === accountNumber ? { ...a, accountStatus: action === "block" ? "BLOCKED" : "ACTIVE" } : a,
//         ),
//       )
//     } catch (error) {
//       alert(error.message)
//     } finally {
//       setActionLoading(null)
//     }
//   }

//   async function handleLoanApproval(loanId, action) {
//     setActionLoading(`loan-${loanId}`)
//     try {
//       await apiRequest(`/loans/${loanId}/${action}`, { method: "PUT" })
//       setPendingLoans((prev) => prev.filter((loan) => loan.loanId !== loanId))
//       alert(`Loan ${action}ed successfully`)
//     } catch (error) {
//       alert(error.message)
//     } finally {
//       setActionLoading(null)
//     }
//   }

//   async function fetchLoanDetails(loanId) {
//     try {
//       const details = await apiRequest(`/loans/${loanId}`)
//       setSelectedLoanDetails(details)
//     } catch (error) {
//       console.error("Failed to fetch loan details:", error)
//     }
//   }

//   const filteredUsers = users.filter(
//     (u) =>
//       u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       u.email.toLowerCase().includes(searchQuery.toLowerCase()),
//   )

//   if (loading) {
//     return (
//       <div className="flex h-[60vh] items-center justify-center">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
//           <p className="text-muted-foreground">Loading admin data...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
//         <p className="text-muted-foreground">Manage users, accounts, and loan approvals</p>
//       </div>

//       <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
//         <TabsList className="grid w-full max-w-md grid-cols-2">
//           <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
//           <TabsTrigger value="loans">Pending Loans ({pendingLoans.length})</TabsTrigger>
//           {/* <TabsTrigger value="accounts">Accounts</TabsTrigger> */}
//         </TabsList>

//         <TabsContent value="users" className="space-y-4">
//           <Card className="border-none shadow-md">
//             <CardHeader className="bg-muted/30">
//               <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
//                 <div>
//                   <CardTitle>User Management</CardTitle>
//                   <CardDescription>Block or unblock users and manage access</CardDescription>
//                 </div>
//                 <div className="relative w-full max-w-sm">
//                   <Input
//                     placeholder="Search by name or email..."
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                   />
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent className="p-0">
//               <Table>
//                 <TableHeader>
//                   <TableRow className="hover:bg-transparent">
//                     <TableHead className="pl-6">ID</TableHead>
//                     <TableHead>Name</TableHead>
//                     <TableHead>Email</TableHead>
//                     <TableHead>Role</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="text-right pr-6">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {filteredUsers.map((u) => (
//                     <TableRow key={u.userId}>
//                       <TableCell className="pl-6 font-mono text-xs font-medium">{u.userId}</TableCell>
//                       <TableCell className="font-medium">{u.name}</TableCell>
//                       <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
//                       <TableCell>
//                         <Badge
//                           variant={u.role === "SUPER_ADMIN" ? "default" : u.role === "ADMIN" ? "secondary" : "outline"}
//                           className="uppercase text-xs"
//                         >
//                           {u.role}
//                         </Badge>
//                       </TableCell>
//                       <TableCell>
//                         <Badge
//                           variant={u.status === "ACTIVE" ? "default" : "destructive"}
//                           className={
//                             u.status === "ACTIVE"
//                               ? "bg-green-100 text-green-700 hover:bg-green-100"
//                               : "bg-red-100 text-red-700 hover:bg-red-100"
//                           }
//                         >
//                           {u.status}
//                         </Badge>
//                       </TableCell>
//                       <TableCell className="text-right pr-6">
//                         {u.userId !== currentUser?.userId && u.role !== "SUPER_ADMIN" && (
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             className={
//                               u.status === "ACTIVE"
//                                 ? "text-destructive hover:text-destructive hover:bg-destructive/10"
//                                 : "text-green-600 hover:text-green-600 hover:bg-green-50"
//                             }
//                             onClick={() => toggleUserStatus(u.userId, u.status)}
//                             disabled={actionLoading === `user-${u.userId}`}
//                           >
//                             {actionLoading === `user-${u.userId}` ? "..." : u.status === "ACTIVE" ? "Block" : "Unblock"}
//                           </Button>
//                         )}
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//               {filteredUsers.length === 0 && (
//                 <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
//                   <p>No users found</p>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="loans" className="space-y-4">
//           <Card className="border-none shadow-md">
//             <CardHeader className="bg-muted/30">
//               <CardTitle>Pending Loan Approvals</CardTitle>
//               <CardDescription>Review and approve or reject loan applications</CardDescription>
//             </CardHeader>
//             <CardContent className="p-0">
//               <Table>
//                 <TableHeader>
//                   <TableRow className="hover:bg-transparent">
//                     <TableHead className="pl-6">Loan ID</TableHead>
//                     <TableHead>User ID</TableHead>
//                     <TableHead>Type</TableHead>
//                     <TableHead>Amount</TableHead>
//                     <TableHead>Tenure</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="text-right pr-6">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {pendingLoans.map((loan) => (
//                     <TableRow key={loan.loanNumber}>
//                       <TableCell className="pl-6 font-mono text-xs">{loan.loanId}</TableCell>
//                       <TableCell className="font-medium">{loan.loanNumber}</TableCell>
//                       <TableCell>
//                         <Badge variant="outline" className="uppercase text-xs">
//                           {loan.loanType}
//                         </Badge>
//                       </TableCell>
//                       <TableCell className="font-medium">₹{loan.principalAmount?.toLocaleString()}</TableCell>
//                       <TableCell>{loan.tenureMonths} months</TableCell>
//                       <TableCell>
//                         <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 uppercase text-xs">
//                           {loan.status}
//                         </Badge>
//                       </TableCell>
//                       <TableCell className="text-right pr-6 space-x-2">
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           className="text-green-600 hover:text-green-600 hover:bg-green-50"
//                           onClick={() => handleLoanApproval(loan.loanNumber, "approve")}
//                           disabled={actionLoading === `loan-${loan.loanNumber}`}
//                         >
//                           {actionLoading === `loan-${loan.loanNumber}` ? "..." : "Approve"}
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           className="text-destructive hover:text-destructive hover:bg-destructive/10"
//                           onClick={() => handleLoanApproval(loan.loanNumber, "reject")}
//                           disabled={actionLoading === `loan-${loan.loanNumber}`}
//                         >
//                           {actionLoading === `loan-${loan.loanNumber}` ? "..." : "Reject"}
//                         </Button>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//               {pendingLoans.length === 0 && (
//                 <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
//                   <p>No pending loan applications</p>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </TabsContent>

//         {/* <TabsContent value="accounts" className="space-y-4">
//           <Card className="border-none shadow-md">
//             <CardHeader className="bg-muted/30">
//               <CardTitle>Account Management</CardTitle>
//               <CardDescription>Monitor and manage user accounts</CardDescription>
//             </CardHeader>
//             <CardContent className="p-0">
//               <div className="p-6 text-center text-muted-foreground">
//                 <p>Fetch accounts by user ID to manage individual account blocking/unblocking</p>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent> */}
//       </Tabs>
//     </div>
//   )
// }
