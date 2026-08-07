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
const [Formstep, setFormStep] = useState(() => localStorage.getItem("form_step") || "form")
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

const logout = () => {
    navigate("/signin")
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUserData(null)
    setToken(null)
}

    return(
      <UserContext.Provider value={{register, signin, userData, setUserData, diviceID, verifyToken, setDiviseID, Formstep, setFormStep, token, setToken, logout, AuthError, setAuthError}}>
        {children}
      </UserContext.Provider>
    )
}

export const dotUser = () => useContext(UserContext)