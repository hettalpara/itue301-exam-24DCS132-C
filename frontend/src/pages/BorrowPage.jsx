import { useState } from 'react'

function BorrowPage() {
  const [borrowDetails, setBorrowDetails] = useState({
    memberName: '',
    bookTitle: '',
    borrowDate: '',
    returnDate: '',
  })

  function handleChange(event) {
    const { name, value } = event.target

    setBorrowDetails({
      ...borrowDetails,
      [name]: value,
    })
  }

  return (
    <section className="page">
      <h2>Borrow a Book</h2>
      <form className="borrow-form">
        <label>
          Member name
          <input
            type="text"
            name="memberName"
            value={borrowDetails.memberName}
            onChange={handleChange}
          />
        </label>

        <label>
          Book title
          <input
            type="text"
            name="bookTitle"
            value={borrowDetails.bookTitle}
            onChange={handleChange}
          />
        </label>

        <label>
          Borrow date
          <input
            type="date"
            name="borrowDate"
            value={borrowDetails.borrowDate}
            onChange={handleChange}
          />
        </label>

        <label>
          Return date
          <input
            type="date"
            name="returnDate"
            value={borrowDetails.returnDate}
            onChange={handleChange}
          />
        </label>
      </form>

      <div className="borrow-summary">
        <p>Member name: {borrowDetails.memberName}</p>
        <p>Book title: {borrowDetails.bookTitle}</p>
      </div>
    </section>
  )
}

export default BorrowPage
