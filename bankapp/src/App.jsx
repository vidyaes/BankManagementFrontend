import React, { useEffect, useState } from 'react'
import { Router,Route, Routes, Navigate } from 'react-router-dom'
import LoansPage from './pages/Loans'
import TransactionsPage from './pages/Transactions'
import { DashboardLayout } from './pages/DashboardLayout'
import Accounts from './pages/Accounts'
import { ProtectedRoute } from './components/ui/protected-route'
import OpenAccountPage from './pages/OpenAccount'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'


const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Login/>} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard/accounts" replace />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="loans" element={<LoansPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path='admin' element={<AdminDashboard/>}/>
      </Route>
      <Route path='/accounts/open' element={<OpenAccountPage/>}/>
    </Routes>
  )
}

export default App