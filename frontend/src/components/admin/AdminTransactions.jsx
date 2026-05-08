import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminIssueBook from "./AdminIssueBook";

const API = "http://localhost:8000";

export default function AdminTransactions({ token }) {
  const [view, setView] = useState("main");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const authHeader = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/history`, authHeader);
      setHistory(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load transaction history");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (view === "main") loadHistory();
  }, [view]);

  /* ================= ISSUE BOOK VIEW ================= */
  if (view === "issue-book") {
    return (
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => setView("main")}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Back to Transactions
        </button>

        <AdminIssueBook token={token} />
      </div>
    );
  }

  /* ================= MAIN VIEW ================= */
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Transactions</h1>

        <button
          onClick={() => setView("issue-book")}
          className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700"
        >
          Issue Book
        </button>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left">Record ID</th>
              <th className="px-6 py-3 text-left">Book</th>
              <th className="px-6 py-3 text-left">Borrow Date</th>
              <th className="px-6 py-3 text-left">Return Date</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-6">Loading…</td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-6">
                  No transactions
                </td>
              </tr>
            ) : (
              history.map((h) => (
                <tr key={h.id} className="border-t">
                  <td className="px-6 py-3">{h.id}</td>
                  <td className="px-6 py-3">{h.book_id}</td>
                  <td className="px-6 py-3">
                    {new Date(h.borrow_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3">
                    {h.return_date
                      ? new Date(h.return_date).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
