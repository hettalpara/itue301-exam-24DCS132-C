function BookCard({ title, author, category, available }) {
  return (
    <article className="book-card">
      <h3>{title}</h3>
      <p>Author: {author}</p>
      <p>Category: {category}</p>
      <p className={available ? 'book-status available' : 'book-status unavailable'}>
        {available ? 'Available' : 'Not Available'}
      </p>
    </article>
  )
}

export default BookCard
