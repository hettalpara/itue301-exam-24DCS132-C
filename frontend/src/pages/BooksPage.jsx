import { useState, useEffect } from "react";
import BookCard from "../components/BookCard";

function BooksPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/v1/books")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch books");
        }
        return response.json();
      })
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p className="loading-text">Loading books...</p>;
  }

  if (error) {
    return (
      <div className="error-text">
        <p>Unable to load books.</p>
        <p>Please make sure the backend is running.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="page-title">Books Collection</h2>
      <div className="books-grid">
        {data.map((book) => (
          <BookCard
            key={book.id}
            title={book.title}
            author={book.author}
            category={book.category}
            available={book.available}
          />
        ))}
      </div>
    </div>
  );
}

export default BooksPage;
