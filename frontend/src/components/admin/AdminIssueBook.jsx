import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

const CATEGORIES = [
  "Science",
  "Economics",
  "Fiction",
  "Children",
  "Personal Development",
];

export default function AdminIssueBook() {
  /* ---------------- SEARCH & FILTER ---------------- */
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  /* ---------------- ISSUE FORM ---------------- */
  const [membershipNumber, setMembershipNumber] = useState("");
  const [userValid, setUserValid] = useState(false);
  const [userName, setUserName] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [remarks, setRemarks] = useState("");

  /* ---------- RESET WHEN CATEGORY CHANGES ---------- */
  useEffect(() => {
    setQuery("");
    setSuggestions([]);
    setResults([]);
    setSelectedBook(null);
  }, [category]);

  /* ---------------- LIVE SEARCH ---------------- */
  const handleSearchInput = async (value) => {
    setQuery(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await axios.get(`${API_BASE}/api/public/search`, {
        params: { q: value }
      });

      setSuggestions(res.data.results || []);
    } catch (error) {
      console.error("Live search failed:", error);
    }
  };

  /* ---------------- FINAL SEARCH ---------------- */
  const handleFinalSearch = async () => {
    if (!query.trim()) {
      alert("Please enter a search query");
      return;
    }

    try {
      const res = await axios.get(`${API_BASE}/api/public/search`, {
        params: { q: query }
      });

      setResults(res.data.results || []);
      setSuggestions([]); // Clear suggestions after search
      
      if (res.data.results?.length === 0) {
        alert("No books found matching your search");
      }
    } catch (error) {
      console.error("Search failed:", error);
      alert("Failed to search books");
    }
  };

  /* ---------------- USER VALIDATION ---------------- */
  const validateUserId = async () => {
    if (!membershipNumber.trim()) {
      alert("Please enter a membership number");
      return;
    }

    setUserValid(false);
    setUserMessage("Validating...");

    try {
      const res = await axios.get(`${API_BASE}/api/validate-user/${membershipNumber}`);
      
      if (res.data.valid) {
        setUserValid(true);
        setUserName(res.data.name || "User");
        setUserMessage(`✔ Valid User: ${res.data.name || "User"}`);
      } else {
        setUserValid(false);
        setUserName("");
        setUserMessage("❌ Invalid Membership Number");
      }
    } catch (error) {
      setUserValid(false);
      setUserName("");
      setUserMessage("❌ Invalid Membership Number");
      console.error("Validation failed:", error);
    }
  };

  /* ---------------- ISSUE BOOK ---------------- */
  const handleIssueBook = async () => {
    if (!userValid || !selectedBook) {
      alert("Please validate user and select a book");
      return;
    }

    if (!issueDate || !returnDate) {
      alert("Issue date and return date are required");
      return;
    }

    // Validate dates
    const issueDateObj = new Date(issueDate);
    const returnDateObj = new Date(returnDate);
    
    if (returnDateObj <= issueDateObj) {
      alert("Return date must be after issue date");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/api/issue-book`,
        null,
        {
          params: {
            membership_number: membershipNumber,
            book_id: selectedBook.id,
            issue_date: issueDate,
            return_date: returnDate,
            remarks: remarks || ""
          }
        }
      );

      if (res.data.error) {
        alert(res.data.error);
      } else {
        alert(res.data.message || "Book issued successfully!");

        /* RESET FORM */
        setSelectedBook(null);
        setMembershipNumber("");
        setUserValid(false);
        setUserName("");
        setUserMessage("");
        setIssueDate("");
        setReturnDate("");
        setRemarks("");
        setResults([]);
        setQuery("");
        
        // Refresh the search to update availability
        if (query) {
          handleFinalSearch();
        }
      }
    } catch (error) {
      console.error("Issue book failed:", error);
      alert(error.response?.data?.detail || error.response?.data?.error || "Failed to issue book");
    }
  };

  /* ---------------- CANCEL SELECTION ---------------- */
  const handleCancel = () => {
    setSelectedBook(null);
    setMembershipNumber("");
    setUserValid(false);
    setUserName("");
    setUserMessage("");
    setIssueDate("");
    setReturnDate("");
    setRemarks("");
  };

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-6">Issue Book (Admin)</h2>

      {/* ---------------- CATEGORY FILTER ---------------- */}
      <div className="mb-4">
        <label className="block font-semibold mb-2">Filter by Category</label>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded border transition ${
                category === cat
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => setCategory("")}
            className={`px-4 py-2 rounded border transition ${
              category === ""
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            All Categories
          </button>
        </div>
      </div>

      {/* ---------------- SEARCH BAR ---------------- */}
      <div className="mb-4">
        <label className="block font-semibold mb-2">Search Books</label>
        <div className="relative">
          <input
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder={`Search by title or author${category ? ` in ${category}` : ""}`}
            value={query}
            onChange={(e) => handleSearchInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleFinalSearch()}
          />

          {suggestions.length > 0 && (
            <div className="absolute w-full bg-white border shadow-lg z-10 max-h-48 overflow-auto rounded mt-1">
              {suggestions.map((b) => (
                <div
                  key={b.id}
                  className="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                  onClick={() => {
                    setQuery(b.title);
                    setSuggestions([]);
                    handleFinalSearch();
                  }}
                >
                  <div className="font-semibold">{b.title}</div>
                  <div className="text-sm text-gray-600">{b.author}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={handleFinalSearch}
        className="bg-blue-600 text-white px-6 py-2 rounded mb-6 hover:bg-blue-700 transition"
      >
        Search Books
      </button>

      {/* ---------------- RESULTS TABLE ---------------- */}
      {results.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3 text-lg">Search Results ({results.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-3 text-left">Title</th>
                  <th className="border p-3 text-left">Author</th>
                  <th className="border p-3 text-left">Serial No</th>
                  <th className="border p-3 text-center">Available</th>
                  <th className="border p-3 text-center">Select</th>
                </tr>
              </thead>
              <tbody>
                {results.map((b) => (
                  <tr 
                    key={b.id} 
                    className={`hover:bg-gray-50 ${selectedBook?.id === b.id ? 'bg-blue-50' : ''}`}
                  >
                    <td className="border p-3">{b.title}</td>
                    <td className="border p-3">{b.author}</td>
                    <td className="border p-3">{b.serial_no || "N/A"}</td>
                    <td className="border p-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        b.available 
                          ? "bg-green-100 text-green-800" 
                          : "bg-red-100 text-red-800"
                      }`}>
                        {b.available ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="border p-3 text-center">
                      {b.available ? (
                        <input
                          type="radio"
                          name="selectedBook"
                          checked={selectedBook?.id === b.id}
                          onChange={() => setSelectedBook(b)}
                          className="cursor-pointer w-4 h-4"
                        />
                      ) : (
                        <span className="text-gray-400 text-sm">Not available</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- ISSUE FORM ---------------- */}
      {selectedBook && (
        <div className="mt-6 p-6 border-2 border-blue-200 rounded-lg bg-blue-50">
          <h3 className="text-xl font-semibold mb-4 text-blue-900">
            Issue Book: <span className="text-blue-700">{selectedBook.title}</span>
          </h3>

          {/* USER ID VALIDATION */}
          <div className="mb-4">
            <label className="font-semibold block mb-2">
              Membership Number <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                className="border p-2 flex-1 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="Enter membership number (e.g., MEM000001)"
                value={membershipNumber}
                onChange={(e) => {
                  setMembershipNumber(e.target.value);
                  setUserValid(false);
                  setUserMessage("");
                }}
              />
              <button
                onClick={validateUserId}
                className="bg-green-600 text-white px-6 rounded hover:bg-green-700 transition font-semibold"
              >
                Validate
              </button>
            </div>
            {userMessage && (
              <p className={`text-sm mt-2 font-medium ${
                userValid ? "text-green-700" : "text-red-700"
              }`}>
                {userMessage}
              </p>
            )}
          </div>

          {/* DATES */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="font-semibold block mb-2">
                Issue Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-2">
                Return Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                min={issueDate}
              />
            </div>
          </div>

          {/* REMARKS */}
          <div className="mb-4">
            <label className="font-semibold block mb-2">Remarks (Optional)</label>
            <textarea
              className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500"
              placeholder="Add any remarks or notes"
              rows="3"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex gap-3">
            <button
              disabled={!userValid}
              onClick={handleIssueBook}
              className={`px-6 py-3 rounded font-semibold transition ${
                userValid
                  ? "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
            >
              Issue Book
            </button>
            <button
              onClick={handleCancel}
              className="bg-red-600 text-white px-6 py-3 rounded hover:bg-red-700 transition font-semibold"
            >
              Cancel
            </button>
          </div>

          {!userValid && membershipNumber && (
            <p className="text-sm text-orange-600 mt-3">
              ⚠ Please validate the membership number before issuing the book
            </p>
          )}
        </div>
      )}

      {/* HELP TEXT */}
      {!selectedBook && results.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-gray-600">
            Search for a book using the search bar above, then select it to issue to a member
          </p>
        </div>
      )}
    </div>
  );
}