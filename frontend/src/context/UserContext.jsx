import { useEffect, useState } from "react";
import { useContext } from "react";
import { createContext } from "react";
import axios from "axios"
import { useNavigate } from "react-router-dom";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 35000,
})

const getErrorMessage = (err) => {
  if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
    return "Server connection timed out. The server might be waking up. Please try again."
  }
  if (!err.response) {
    return "Network error. Unable to connect to the backend server."
  }
  return err.response?.data?.message || err.message || "An unexpected error occurred"
}

const UserContext = createContext()
export const UserProvider = ({children}) => {
const [userData, setUserData] = useState(() => {
    try{
     const saved = localStorage.getItem("user")
     return saved ? JSON.parse(saved) : null
    }catch(e){
     return null
    }
})

  const [diviceID, setDiviseID] = useState(() => {
    try {
      return localStorage.getItem("deviceID") || null;
    } catch {
      return null;
    }
  });

const [token, setToken] = useState(() => localStorage.getItem("token") || null)
const [AuthError, setAuthError] = useState()
const [sossionsUser, setSossionsUser] = useState(() => {
  try {
    const saved = localStorage.getItem("sossionsUser")
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
})

const [Formstep, setFormStep] = useState(() => {
  const savedStep = localStorage.getItem("form_step")
  if (savedStep) return savedStep
  try {
    const savedSessions = localStorage.getItem("sossionsUser")
    if (savedSessions && JSON.parse(savedSessions).length > 0) {
      return "switchAccunt"
    }
  } catch (e) {}
  return "form"
})

useEffect(() => {
  const fetchSavedAccounts = async () => {
    try {
      const res = await api.get(`/auth/savedaccunts`, {
        headers: {
          "X-Device-Id": diviceID
        }
      })
      const accounts = res?.data?.data ?? []
      setSossionsUser(accounts)
      localStorage.setItem("sossionsUser", JSON.stringify(accounts))
    } catch (err) {
      console.error("Error fetching saved accounts:", err)
    }
  }

  if (diviceID) {
    fetchSavedAccounts()
  }
}, [diviceID])

const navigate = useNavigate()

const register = async (data) => {
  try {
    const res = await api.post(`/auth/register`, data)
    localStorage.setItem("user", JSON.stringify(res.data.user))
    setUserData(res.data.user)
    localStorage.removeItem("Auth_code_time")
    setFormStep("auth")
    return res.data
  } catch (err) {
    const msg = getErrorMessage(err)
    setAuthError(msg)
    console.error("Register error:", msg, err)
    throw err
  }
}

const signin = async (data) => {
  try{
    const res = await api.post(`/auth/signin`, data)
    const userPayload = { ...res.data.user, isSignin: true }
    localStorage.setItem("user", JSON.stringify(userPayload))
    setUserData(userPayload)
    localStorage.removeItem("Auth_code_time")
    setFormStep("auth")
    return res.data
  }catch(err){
    const msg = getErrorMessage(err)
    setAuthError(msg)
    console.error("Signin error:", msg, err)
    throw err
  }
}

const verifyToken = async (data) => {
  try{
    const isSignin = data?.isSignin || userData?.isSignin || window.location.pathname.includes("/signin")
    const endpoint = isSignin ? `/auth/verifysignin` : `/auth/verifyaccunt`
    
    const res = await api.post(endpoint, data)
    localStorage.setItem("user", JSON.stringify(res.data.user))
    setUserData(res.data.user)
    if (res.data.access_token) {
      localStorage.setItem("token", res.data.access_token)
      setToken(res.data.access_token)
      navigate("/UserIterfase")
      setFormStep("form")
    }
    localStorage.removeItem("Auth_code_time")
    return res.data
  }catch(err){
    const msg = getErrorMessage(err)
    setAuthError(msg)
    console.error("VerifyToken error:", msg, err)
    throw err
  }
}

const switchAccount = async (sessionId, password) => {
  try {
    const res = await api.post(`/auth/savedaccunts`, {
      sessions: sessionId,
      password
    }, {
      headers: {
        "X-Device-Id": diviceID
      }
    })

    // Password required (no active session)
    if (res.data && res.data.passwordRequired) {
      return res.data
    }

    // OTP required after password/SSO verification
    if (res.data && res.data.otpRequired) {
      return res.data
    }

    // Direct login (should not happen anymore, but keep as fallback)
    if (res.data.accessToken) {
      localStorage.setItem("user", JSON.stringify(res.data.user))
      setUserData(res.data.user)
      localStorage.setItem("token", res.data.accessToken)
      setToken(res.data.accessToken)
      navigate("/UserIterfase")
      setFormStep("form")
    }
    setAuthError(null)
    return res.data
  } catch (err) {
    const msg = getErrorMessage(err)
    setAuthError(msg)
    throw err
  }
}

const verifySwitchOtp = async (userId, sessionId, code) => {
  try {
    const res = await api.post(`/auth/verifyswitchaccunt`, {
      userId,
      sessionId,
      code
    }, {
      headers: {
        "X-Device-Id": diviceID
      }
    })

    if (res.data.accessToken) {
      localStorage.setItem("user", JSON.stringify(res.data.user))
      setUserData(res.data.user)
      localStorage.setItem("token", res.data.accessToken)
      setToken(res.data.accessToken)
      navigate("/UserIterfase")
      setFormStep("form")
    }
    setAuthError(null)
    return res.data
  } catch (err) {
    const msg = getErrorMessage(err)
    setAuthError(msg)
    throw err
  }
}

const deleteSavedSession = async (sessionId) => {
  try {
    await api.delete(`/auth/logout/users/${sessionId}`, {
      headers: {
        "X-Device-Id": diviceID
      }
    })

    const updated = sossionsUser.filter(session => session._id !== sessionId)
    setSossionsUser(updated)
    localStorage.setItem("sossionsUser", JSON.stringify(updated))
  } catch (err) {
    console.error("Failed to delete saved session:", err)
    throw err
  }
}

const logout = () => {
    navigate("/signin")
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    const initialStep = (sossionsUser && sossionsUser.length > 0) ? "switchAccunt" : "form";
    localStorage.setItem("form_step", initialStep);
    setFormStep(initialStep);
    setUserData(null)
    setToken(null)
}

    return(
      <UserContext.Provider value={{register, signin, userData, setUserData, diviceID, verifyToken, setDiviseID, Formstep, setFormStep, token, setToken, logout, AuthError, setAuthError, sossionsUser, setSossionsUser, switchAccount, verifySwitchOtp, deleteSavedSession}}>
        {children}
      </UserContext.Provider>
    )
}

export const dotUser = () => useContext(UserContext)