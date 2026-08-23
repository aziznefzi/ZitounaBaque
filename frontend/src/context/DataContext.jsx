import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import axios from "axios"
import { dotUser } from "./UserContext"

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

const DataContext = createContext()

export const DataProvider = ({ children }) => {
  const { token, userData } = dotUser()

  // State initialized from localStorage cache
  const [account, setAccount] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_account")
      return saved ? JSON.parse(saved) : { balance: 0, incomeThisMonth: 0, expensesThisMonth: 0, activeCards: 0, accountNumber: "" }
    } catch {
      return { balance: 0, incomeThisMonth: 0, expensesThisMonth: 0, activeCards: 0, accountNumber: "" }
    }
  })

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_transactions")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [userAppointments, setUserAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_user_appointments")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [branches, setBranches] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_branches")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_admin_users")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [adminAppointments, setAdminAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem("zitouna_admin_appointments")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [loading, setLoading] = useState(false)

  // 1. Fetch User Banking Data
  const fetchUserData = useCallback(async () => {
    const authToken = token || localStorage.getItem("token")
    if (!authToken) return

    try {
      setLoading(true)
      const res = await axios.get(`${API_BASE_URL}/api/user/data`, {
        headers: { Authorization: `Bearer ${authToken}` }
      })

      if (res.data?.success) {
        if (res.data.account) {
          setAccount(res.data.account)
          localStorage.setItem("zitouna_account", JSON.stringify(res.data.account))
        }
        if (res.data.transactions) {
          setTransactions(res.data.transactions)
          localStorage.setItem("zitouna_transactions", JSON.stringify(res.data.transactions))
        }
        if (res.data.appointments) {
          setUserAppointments(res.data.appointments)
          localStorage.setItem("zitouna_user_appointments", JSON.stringify(res.data.appointments))
        }
      }
    } catch (err) {
      console.error("[DataContext] Error fetching user banking data:", err)
    } finally {
      setLoading(false)
    }
  }, [token])

  // 2. Fetch Branches (Public / User & Manager)
  const fetchBranches = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/user/branches`)
      if (res.data?.success && Array.isArray(res.data.branches)) {
        setBranches(res.data.branches)
        localStorage.setItem("zitouna_branches", JSON.stringify(res.data.branches))
      }
    } catch (err) {
      console.error("[DataContext] Error fetching bank branches:", err)
    }
  }, [])

  // 3. Fetch Admin / Manager Data (Users & Appointments)
  const fetchAdminData = useCallback(async () => {
    const authToken = token || localStorage.getItem("token")
    if (!authToken) return

    const userRole = (userData?.role || localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user"))?.role : "").toLowerCase()
    if (userRole !== "admin" && userRole !== "manager") return

    const endpointPrefix = userRole === "manager" ? "/api/manager" : "/api/admin"

    try {
      // Fetch users
      const usersRes = await axios.get(`${API_BASE_URL}${endpointPrefix}/users`, {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      if (usersRes.data?.success && Array.isArray(usersRes.data.users)) {
        setAdminUsers(usersRes.data.users)
        localStorage.setItem("zitouna_admin_users", JSON.stringify(usersRes.data.users))
      }

      // Fetch appointments
      const aptsRes = await axios.get(`${API_BASE_URL}${endpointPrefix}/appointments`, {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      if (aptsRes.data?.success && Array.isArray(aptsRes.data.appointments)) {
        setAdminAppointments(aptsRes.data.appointments)
        localStorage.setItem("zitouna_admin_appointments", JSON.stringify(aptsRes.data.appointments))
      }
    } catch (err) {
      console.error("[DataContext] Error fetching admin/manager dataset:", err)
    }
  }, [token, userData])

  // Fetch all on mount or token change
  useEffect(() => {
    fetchBranches()
    if (token) {
      fetchUserData()
      fetchAdminData()
    }
  }, [token, fetchUserData, fetchBranches, fetchAdminData])

  return (
    <DataContext.Provider
      value={{
        account,
        transactions,
        userAppointments,
        branches,
        adminUsers,
        adminAppointments,
        loading,
        setAccount,
        setTransactions,
        setUserAppointments,
        setBranches,
        setAdminUsers,
        setAdminAppointments,
        fetchUserData,
        fetchBranches,
        fetchAdminData,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export const dotData = () => useContext(DataContext)
