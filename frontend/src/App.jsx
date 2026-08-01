import { useEffect } from 'react'
import './App.css'
import Header from './components/header'
import { dotTheme } from './context/ThemeContext'
import { ThemeProvider } from '@mui/material/styles'
import WebsiteInterface from './website-interface'

function App() {
  const { mode, theme } = dotTheme()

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

  return (
    <div>
      <ThemeProvider theme={theme}>
        <Header />
        <WebsiteInterface />
      </ThemeProvider>
    </div>
  )
}

export default App
