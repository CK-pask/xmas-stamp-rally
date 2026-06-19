import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles/app.css'

// StrictMode は意図的に外している:
// デモの画面内「計測ログ」を二重発火で汚さないため。
// （保存・計測ロジック自体は冪等に実装済み）
ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
