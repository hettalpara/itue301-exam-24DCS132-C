import { Link } from "react-router-dom";

function HomePage() {
  return (
    <div className="home-page">
      <h2 className="page-title">Welcome to Library Book Management System</h2>
      <p className="home-description">
        A simple system to manage books, members, and borrowing records for the university library.
      </p>

      <div className="stats-row">
        <div className="stat-card">
          <h3>📖 3</h3>
          <p>Total Books</p>
        </div>
        <div className="stat-card">
          <h3>👥 1</h3>
          <p>Members</p>
        </div>
        <div className="stat-card">
          <h3>📋 0</h3>
          <p>Borrowings</p>
        </div>
      </div>

      <Link to="/books" className="view-books-btn">View Books →</Link>
    </div>
  );
}

export default HomePage;
