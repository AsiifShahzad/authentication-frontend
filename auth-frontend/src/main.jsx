import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import "antd/dist/reset.css";
import './index.css'
import App from './App.jsx'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import AppInitializer from './components/common/AppInitializer'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: "#0066CC",
              colorSuccess: "#00B4A6",
              colorWarning: "#F57C00",
              colorError: "#D32F2F",
              borderRadius: 8,
              fontFamily: "'Segoe UI', 'Helvetica Neue', -apple-system, sans-serif",
            },
          }}
        >
          <AppInitializer>
            <App />
          </AppInitializer>
        </ConfigProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)