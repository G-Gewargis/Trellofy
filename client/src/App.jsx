import { Link, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'
import BoardsPage from './pages/BoardsPage'
import BoardPage from './pages/BoardPage'

function App() {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route index element={<Navigate to="/boards" replace />} />
          <Route
            path="/boards"
            element={
              <ProtectedRoute>
                <BoardsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/boards/:boardId"
            element={
              <ProtectedRoute>
                <BoardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/auth/:mode" element={<AuthPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  )
}

// Simple 404 page
function NotFoundPage() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="text-center bg-white dark:bg-slate-800 rounded-xl p-10 shadow-sm border border-slate-200 dark:border-slate-700">
        <h1 className="mb-4 text-5xl font-bold text-slate-900 dark:text-white">404</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg mb-6">Page not found</p>
        <Link to="/boards" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors cursor-pointer">
          ← Go to boards
        </Link>
      </div>
    </div>
  )
}

export default App
