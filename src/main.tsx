import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { UserProvider } from './shared/context/UserContext.tsx'
import { ThemeProvider } from './shared/context/ThemeContext.tsx'
import { LanguageProvider } from './shared/context/LanguageContext.tsx'
import { BrowserRouter } from 'react-router-dom'
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <ThemeProvider>
      <LanguageProvider>
        <UserProvider>
          <App />
        </UserProvider>
      </LanguageProvider>
    </ThemeProvider>
  </BrowserRouter>
)
