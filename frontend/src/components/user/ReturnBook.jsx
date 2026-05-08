import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function ReturnBook() {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [returnDate, setReturnDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBorrowedBooks();
  }, []);

  const loadBorrowedBooks = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/borrowed`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setBorrowedBooks(res.data || []);
    } catch (error) {
      console.error("Failed to load borrowed books:", error);
      alert(error.response?.data?.detail || "Failed to load borrowed books");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();

    if (!selectedBook) {
      alert("Please select a book to return");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/api/return/${selectedBook.book_id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(res.data.message || "Book returned successfully!");
      
      // Reset and reload
      setSelectedBook(null);
      setReturnDate("");
      setRemarks("");
      loadBorrowedBooks();
    } catch (error) {
      console.error("Failed to return book:", error);
      alert(error.response?.data?.detail || "Failed to return book");
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Return Book</h2>

      {loading ? (
        <p className="text-center text-gray-600">Loading borrowed books...</p>
      ) : borrowedBooks.length === 0 ? (
        <p className="text-center text-gray-600">No borrowed books to return</p>
      ) : (
        <>
          {/* Borrowed Books List */}
          <div className="mb-6">
            <label className="font-semibold block mb-2">Select Book to Return</label>
            <div className="border rounded p-4 max-h-64 overflow-y-auto">
              {borrowedBooks.map((book) => (
                <div
                  key={book.id}
                  className={`p-3 mb-2 border rounded cursor-pointer hover:bg-gray-50 ${
                    selectedBook?.id === book.id ? "bg-blue-50 border-blue-500" : ""
                  }`}
                  onClick={() => setSelectedBook(book)}
                >
                  <div className="font-semibold">Book ID: {book.book_id}</div>
                  <div className="text-sm text-gray-600">
                    Borrowed: {new Date(book.borrow_date).toLocaleDateString()}
                  </div>
                  <div className="text-sm text-gray-600">
                    Due: {new Date(book.due_date).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Return Form */}
          {selectedBook && (
            <form onSubmit={handleReturn}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-2">Book ID</label>
                  <input
                    type="text"
                    className="border p-2 w-full bg-gray-100"
                    value={selectedBook.book_id}
                    readOnly
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-2">Issue Date</label>
                  <input
                    type="text"
                    className="border p-2 w-full bg-gray-100"
                    value={new Date(selectedBook.borrow_date).toLocaleDateString()}
                    readOnly
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-2">Due Date</label>
                  <input
                    type="text"
                    className="border p-2 w-full bg-gray-100"
                    value={new Date(selectedBook.due_date).toLocaleDateString()}
                    readOnly
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-2">Return Date</label>
                  <input
                    type="date"
                    className="border p-2 w-full"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                  />
                </div>

                <div className="col-span-2">
                  <label className="font-semibold block mb-2">Remarks</label>
                  <textarea
                    className="border p-2 w-full"
                    rows="3"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className="flex gap-4 mt-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
                >
                  Confirm Return
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBook(null);
                    setReturnDate("");
                    setRemarks("");
                  }}
                  className="bg-red-600 text-white px-5 py-2 rounded hover:bg-red-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}