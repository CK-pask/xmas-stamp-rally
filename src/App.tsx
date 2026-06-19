import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import TopPage from './pages/TopPage'
import CardPage from './pages/CardPage'
import SpotPage from './pages/SpotPage'
import CompletePage from './pages/CompletePage'
import QrListPage from './pages/QrListPage'

// HashRouter:
// QRで配るデモでは、どんな静的ホスティングでも 404 にならず深いURLを開ける。
// 本番でクリーンな /stamp/:id にしたい場合は BrowserRouter + SPA フォールバックへ。
export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/stamprally" replace />} />
          <Route path="/stamprally" element={<TopPage />} />
          <Route path="/stamprally/card" element={<CardPage />} />
          <Route path="/stamprally/complete" element={<CompletePage />} />
          <Route path="/stamprally/qr" element={<QrListPage />} />
          <Route path="/stamp/:id" element={<SpotPage />} />
          <Route path="*" element={<Navigate to="/stamprally" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  )
}
