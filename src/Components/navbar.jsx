import { Link } from 'react-router-dom'
import { PopcornIcon } from 'lucide-react'

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <PopcornIcon></PopcornIcon>
        <Link to="/">IBurnDVDs</Link>
      </div>
      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/films">Films</Link></li>
        <li><Link to="/customers">Customers</Link></li>
      </ul>
    </nav>
  )
}

export default Navbar