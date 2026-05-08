import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function IssueBook() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [membershipNumber, setMembershipNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  // Live search
  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/public/search`, {
        params: { q: query }
      });
      setResults(res.data.results || []);
    } catch (error) {
      console.error("Search failed:", error);
      alert("Failed to search books");
    } finally {
      setLoading(false);
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    
    if (!selectedBook || !membershipNumber || !issueDate || !returnDate) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/api/issue-book`, null, {
        params: {
          membership_number: membershipNumber,
          book_id: selectedBook.id,
          issue_date: issueDate,
          return_date: returnDate,
          remarks: remarks
        }
      });

      if (res.data.error) {
        alert(res.data.error);
      } else {
        alert(res.data.message || "Book issued successfully!");
        // Reset form
        setSelectedBook(null);
        setMembershipNumber("");
        setIssueDate("");
        setReturnDate("");
        setRemarks("");
        setResults([]);
        setQuery("");
      }
    } catch (error) {
      console.error("Issue book failed:", error);
      alert(error.response?.data?.detail || "Failed to issue book");
    }
  };

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Issue Book</h2>

      {/* Search Section */}
      <div className="mb-6">
        <label className="block font-semibold mb-2">Search Book</label>
        <div className="flex gap-2">
          <input
            type="text"
            className="border p-2 flex-1"
            placeholder="Search by title or author..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="mb-6">
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Book Name</th>
                <th className="border p-2">Author</th>
                <th className="border p-2">Serial No</th>
                <th className="border p-2">Available</th>
                <th className="border p-2">Select</th>
              </tr>
            </thead>
            <tbody>
              {results.map((book) => (
                <tr key={book.id}>
                  <td className="border p-2">{book.title}</td>
                  <td className="border p-2">{book.author}</td>
                  <td className="border p-2">{book.serial_no || "N/A"}</td>
                  <td className="border p-2">{book.available ? "Yes" : "No"}</td>
                  <td className="border p-2 text-center">
                    {book.available && (
                      <input
                        type="radio"
                        name="selectedBook"
                        checked={selectedBook?.id === book.id}
                        onChange={() => setSelectedBook(book)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Issue Form */}
      {selectedBook && (
        <form onSubmit={handleIssueBook} className="border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">
            Issue: {selectedBook.title}
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="font-semibold block mb-2">Membership Number *</label>
              <input
                type="text"
                required
                className="border p-2 w-full"
                value={membershipNumber}
                onChange={(e) => setMembershipNumber(e.target.value)}
                placeholder="Enter membership number"
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">Issue Date *</label>
              <input
                type="date"
                required
                className="border p-2 w-full"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">Return Date *</label>
              <input
                type="date"
                required
                className="border p-2 w-full"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">Remarks</label>
              <input
                type="text"
                className="border p-2 w-full"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional remarks"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700"
            >
              Issue Book
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBook(null);
                setMembershipNumber("");
                setIssueDate("");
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
    </div>
  );
}