import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import BudgetPage from './pages/BudgetPage'
import TeamEventPage from './pages/TeamEventPage'
import EquipmentPage from './pages/EquipmentPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="team-events" element={<TeamEventPage />} />
          <Route path="equipment" element={<EquipmentPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
