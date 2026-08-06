import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { UserProvider } from './context/UserContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
   <BrowserRouter>
    <ThemeProvider>
      <UserProvider>
       <App />
      </UserProvider>
    </ThemeProvider>
   </BrowserRouter>
  </StrictMode>,
)
