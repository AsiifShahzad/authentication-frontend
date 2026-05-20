import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import "antd/dist/reset.css";
import './index.css'
import App from './App.jsx'
import { ErrorBoundary } from './components/common/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ErrorBoundary>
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
        <App />
      </ConfigProvider>
    </ErrorBoundary>
  </BrowserRouter>
)