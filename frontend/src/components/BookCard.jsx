function BookCard({ title, author, category, available }) {
  return (
    <div className="book-card">
      <h3>{title}</h3>
      <p><strong>Author:</strong> {author}</p>
      <p><strong>Category:</strong> {category}</p>
      <span className={available ? "badge available" : "badge not-available"}>
        {available ? "Available" : "Not Available"}
      </span>
    </div>
  );
}

export default BookCard;
