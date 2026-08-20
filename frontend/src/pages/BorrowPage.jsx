import { useState } from "react";

function BorrowPage() {
  const [memberName, setMemberName] = useState("");
  const [bookTitle, setBookTitle] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [borrowings, setBorrowings] = useState([]);

  function handleSubmit(e) {
    e.preventDefault();

    // 1. Validate all fields
    if (!memberName.trim() || !bookTitle.trim() || !borrowDate || !returnDate) {
      setErrorMessage("Please fill in all four fields.");
      return;
    }

    // 2. Create new borrowing record
    const newBorrowing = {
      id: Date.now(),
      memberName: memberName.trim(),
      bookTitle: bookTitle.trim(),
      borrowDate,
      returnDate,
      status: "borrowed"
    };

    // 3. Update React state
    setBorrowings((prev) => [newBorrowing, ...prev]);

    // Optional API sync with Express in-memory store
    fetch("http://localhost:5000/api/v1/borrowings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBorrowing)
    }).catch(() => {});

    // 4. Clear form and errors
    setMemberName("");
    setBookTitle("");
    setBorrowDate("");
    setReturnDate("");
    setErrorMessage("");
  }

  return (
    <div className="borrow-page">
      <h2 className="page-title">Borrow a Book</h2>

      <form className="borrow-form" onSubmit={handleSubmit}>
        {errorMessage && (
          <div className="form-error-alert">
            {errorMessage}
          </div>
        )}

        <div className="form-group">
          <label>Member Name</label>
          <input
            type="text"
            value={memberName}
            onChange={(e) => {
              setMemberName(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            placeholder="e.g. Het Talpara"
          />
        </div>

        <div className="form-group">
          <label>Book Title</label>
          <input
            type="text"
            value={bookTitle}
            onChange={(e) => {
              setBookTitle(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            placeholder="e.g. Clean Code"
          />
        </div>

        <div className="form-group">
          <label>Borrow Date</label>
          <input
            type="date"
            value={borrowDate}
            onChange={(e) => {
              setBorrowDate(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
          />
        </div>

        <div className="form-group">
          <label>Return Date</label>
          <input
            type="date"
            value={returnDate}
            onChange={(e) => {
              setReturnDate(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
          />
        </div>

        <button type="submit" className="submit-btn">
          Borrow Book
        </button>
      </form>

      {/* Live Form Preview while typing */}
      {(memberName || bookTitle || borrowDate || returnDate) && (
        <div className="form-preview">
          <h3>Live Preview</h3>
          <p><strong>Member Name:</strong> {memberName || "-"}</p>
          <p><strong>Book Title:</strong> {bookTitle || "-"}</p>
          <p><strong>Borrow Date:</strong> {borrowDate || "-"}</p>
          <p><strong>Return Date:</strong> {returnDate || "-"}</p>
        </div>
      )}

      {/* Bottom Section: Recent Borrowing Records from React State */}
      {borrowings.length > 0 && (
        <div className="recent-borrowings-section">
          <h3 className="section-title">Recent Borrowing</h3>
          <div className="borrowings-list">
            {borrowings.map((item) => (
              <div key={item.id} className="borrow-record-card">
                <div className="record-header">
                  <h4>{item.bookTitle}</h4>
                  <span className="badge available">
                    Borrowed
                  </span>
                </div>
                <div className="record-details">
                  <p><strong>Member Name:</strong> {item.memberName}</p>
                  <p><strong>Book Title:</strong> {item.bookTitle}</p>
                  <p><strong>Borrow Date:</strong> {item.borrowDate}</p>
                  <p><strong>Return Date:</strong> {item.returnDate}</p>
                  <p>
                    <strong>Status:</strong>{" "}
                    <span className="status-highlight">Borrowed</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default BorrowPage;
