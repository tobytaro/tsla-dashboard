import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Overview from './pages/Overview'
import Financials from './pages/Financials'
import Technical from './pages/Technical'
import SentimentNews from './pages/SentimentNews'

export default function App() {
  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/financials" element={<Financials />} />
          <Route path="/technical" element={<Technical />} />
          <Route path="/sentiment" element={<SentimentNews />} />
        </Routes>
      </main>
    </div>
  )
}
