import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div className="navbar">
      <h2>OIP Portal</h2>

      <div className="nav-links">
        <Link to="/">Dashboard</Link>
        <Link to="/errors">Errors</Link>
        <Link to="/profile">Profile</Link>
      </div>
    </div>
  );
}

export default Navbar;