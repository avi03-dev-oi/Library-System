import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8000";

export default function IssueBookRequest() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [membershipId, setMembershipId] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ✅ Load active membership */
  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`${API_BASE}/api/checkmembershipstatus`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (!res.data.is_active) {
          alert("No active membership found");
          navigate("/");
        }
        setMembershipId(res.data.membership_number);
      })
      .catch(() => {
        alert("No active membership found");
        navigate("/");
      });
  }, [navigate]);

  /* 🔍 Search books */
  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/public/search`, {
        params: { q: query },
      });
      setResults(res.data.results || []);
    } catch {
      alert("Search failed");
    } finally {
      setLoading(false);
    }
  };

  /* ✅ Submit issue request */
 const handleSubmit = async () => {
  if (!selectedBook) return;

  const token = localStorage.getItem("token");

  try {
    const res = await axios.post(
  `${API_BASE}/api/issue-book-request`,
  { book_name: selectedBook.title },
  { headers: { Authorization: `Bearer ${token}` } }
);

    console.log("Selected book:", selectedBook);
    alert(res.data.message || "Request submitted");
    navigate("/");
  } catch (err) {
    alert(err.response?.data?.detail || "Request failed");
  }
};

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Issue Book Request</h2>

      <div className="flex gap-2 mb-4">
        <input
          className="border p-2 flex-1"
          placeholder="Search by title / author"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-indigo-600 text-white px-4 rounded"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {results.length > 0 && (
        <table className="w-full border mb-4">
          <thead className="bg-gray-100">
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Serial</th>
              <th>Available</th>
              <th>Select</th>
            </tr>
          </thead>
          <tbody>
            {results.map((b) => (
              <tr key={b.id}>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.serial_no}</td>
                <td>{b.available ? "Yes" : "No"}</td>
                <td>
                  <input
                    type="radio"
                    checked={selectedBook?.id === b.id}
                    onChange={() => setSelectedBook(b)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    <div className="flex gap-3 mt-4">
  <button
    type="button"
    onClick={handleSubmit}
    disabled={!selectedBook}
    className={`px-4 py-2 rounded text-white ${
      selectedBook
        ? "bg-green-600 hover:bg-green-700"
        : "bg-gray-400 cursor-not-allowed"
    }`}
  >
    Submit Request
  </button>

  <button
    type="button"
    onClick={() => navigate("/")}
    className="bg-gray-700 text-white px-4 py-2 rounded"
  >
    Cancel
  </button>
</div>
    </div>
  );
}
