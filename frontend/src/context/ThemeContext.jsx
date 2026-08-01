import { createContext, useContext, useMemo, useState } from "react";
import { getTheme } from "../theme/theme";

const ThemeContext = createContext()

export const ThemeProvider = ({children}) => {
  const [mode, setMode] = useState(() => localStorage.getItem("mode") || "dark")
  const theme = useMemo(() => getTheme(mode), [mode])
    return(
      <ThemeContext.Provider value={{mode, setMode, theme}}>
        {children}
      </ThemeContext.Provider>
    )
}

export const dotTheme = () => useContext(ThemeContext) 