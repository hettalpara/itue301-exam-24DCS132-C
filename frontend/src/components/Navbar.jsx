import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">📚 Library Management</div>
        <nav className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/books">Books</Link>
          <Link to="/borrow">Borrow</Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
