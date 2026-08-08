import { useEffect } from 'react'
import './App.css'
import Header from './components/header'
import { dotTheme } from './context/ThemeContext'
import { ThemeProvider } from '@mui/material/styles'
import WebsiteInterface from './website-interface'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import Register from './Login/Register'
import Signin from './Login/Signin'
import { dotUser } from './context/UserContext'
import VerifyAccunt from './Login/verifyAccunt'
import User_iterfase from './user-interface'
import useTokens from './hocks/themeToken'

function App() {
  const { mode, theme } = dotTheme()
  const { background, text, border } = useTokens()
  const { userData, token, setFormStep, Formstep, setTime, setDiviseID, diviceID} = dotUser()
  const navigate = useNavigate()
  useEffect(() => {
    localStorage.setItem('mode', mode)
  }, [mode])

  useEffect(() => {
    console.log('mode:', mode)
  }, [mode])

  useEffect(() => {
    document.body.style.backgroundColor = theme.palette.background.default || ''
    document.body.style.color = theme.palette.text.primary || ''
  }, [theme])


  const LoginPageAuth = ({children}) => {
   if(token) return <Navigate to="/" replace />
    return children;
  }

  const UserInterfaceAccess = ({children}) => {
   if(!token || !userData) return <Navigate to="/signin" replace />
    return children;
  }
  useEffect(() => {
    console.log('User:', userData)
}, [userData])
  useEffect(() => {
    console.log('Token:', token)
}, [token])

useEffect(() => {
  console.log("Formstep", Formstep)
}, [Formstep])

  useEffect(() => {
    try {
      const storedId = localStorage.getItem("deviceID")

      if (storedId) {
        setDiviseID(storedId)
        return
      }

      const generatedId = (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
        ? crypto.randomUUID()
        : "dev-" + Math.random().toString(36).substring(2, 11) + "-" + Date.now().toString(36);

      localStorage.setItem("deviceID", generatedId)
      setDiviseID(generatedId)
    } catch (error) {
      console.error("Failed to initialize device ID", error)
    }
  }, [diviceID])

   useEffect(() => {
    console.log("diviceID", diviceID)
   }, [diviceID])

  return (
    <div
      style={{
        ['--autofill-bg']: background.input || '#ffffff',
        ['--autofill-text']: text.primary || '#0d1a0b',
        ['--autofill-border']: border.strong || '#c2daba',
      }}
    >
      <ThemeProvider theme={theme}>
          <Header />
          <Routes>
            <Route path='/' element={<WebsiteInterface />}></Route>
              <Route path='/register' element={<LoginPageAuth>
                <Register />
              </LoginPageAuth>} />
              <Route path='/signin' element={<LoginPageAuth>
                <Signin />
              </LoginPageAuth>} />
              <Route path="/UserIterfase" element={
                <UserInterfaceAccess>
                    <User_iterfase/>
                </UserInterfaceAccess>
              }></Route>
          </Routes>
      </ThemeProvider>
    </div>
  )
}

export default App;