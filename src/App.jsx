import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './Components/navbar'
import LandingPage from './Pages/LandingPage'
import FilmsPage from './Pages/FilmsPage'
import CustomersPage from './pages/CustomersPage'
import './app.css'

function App() {
  return (
    <Router>
      <Navbar />
      <div className="page-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/films" element={<FilmsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App