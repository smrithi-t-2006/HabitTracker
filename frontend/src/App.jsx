import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/common/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import HabitsPage from './pages/HabitsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import InsightsPage from './pages/InsightsPage'
import CategoriesPage from './pages/CategoriesPage'
import TemplatesPage from './pages/TemplatesPage'
import GoalsPage from './pages/GoalsPage'
import BadgesPage from './pages/BadgesPage'
import JournalPage from './pages/JournalPage'
import StatisticsPage from './pages/StatisticsPage'
import ProfilePage from './pages/ProfilePage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const hasToken = Boolean(localStorage.getItem('token'))
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>
  return user && hasToken ? children : <Navigate to="/login" />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="habits" element={<HabitsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="badges" element={<BadgesPage />} />
        <Route path="journal" element={<JournalPage />} />
        <Route path="statistics" element={<StatisticsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="insights" element={<InsightsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
