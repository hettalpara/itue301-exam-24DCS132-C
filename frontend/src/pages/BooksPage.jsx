import BookCard from '../components/BookCard'

function BooksPage() {
  return (
    <section className="page">
      <h2>Books</h2>
      <div className="book-list">
        <BookCard
          title="The Alchemist"
          author="Paulo Coelho"
          category="Fiction"
          available={true}
        />
        <BookCard
          title="Clean Code"
          author="Robert C. Martin"
          category="Programming"
          available={false}
        />
        <BookCard
          title="Wings of Fire"
          author="A. P. J. Abdul Kalam"
          category="Biography"
          available={true}
        />
      </div>
    </section>
  )
}

export default BooksPage
