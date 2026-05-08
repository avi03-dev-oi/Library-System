import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminIssueBook from "./AdminIssueBook";

const API = "http://localhost:8000";

export default function AdminTransactions() {
  const [view, setView] = useState("main");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const authHeader = {
    headers: { Authorization: `Bearer ${token}` }
  };

  /* ================= LOAD TRANSACTION HISTORY ================= */
  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/history`, authHeader);
      setHistory(res.data || []);
    } catch (err) {
      console.error("Failed to load history:", err);
      alert("Failed to load transaction history");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (view === "main") {
      loadHistory();
    }
  }, [view]);

  /* ================= ISSUE BOOK VIEW ================= */
  if (view === "issue-book") {
    return (
      <div>
        <button
          onClick={() => setView("main")}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          ← Back to Transactions
        </button>
        <AdminIssueBook />
      </div>
    );
  }

  /* ================= MAIN TRANSACTIONS VIEW ================= */
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Transactions</h1>
        <button
          onClick={() => setView("issue-book")}
          className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition font-semibold"
        >
          Issue Book
        </button>
      </div>

      {/* ================= ACTIVE BORROWS ================= */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Active Borrowed Books</h2>
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Record ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    User/Member ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Book ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Borrow Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Due Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {history.filter(h => !h.return_date).length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No active borrowed books
                    </td>
                  </tr>
                ) : (
                  history
                    .filter(h => !h.return_date)
                    .map((record) => {
                      const dueDate = new Date(record.due_date);
                      const today = new Date();
                      const isOverdue = dueDate < today;

                      return (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {record.id}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {record.user_id}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {record.book_id}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(record.borrow_date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {dueDate.toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded ${
                                isOverdue
                                  ? "bg-red-100 text-red-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {isOverdue ? "Overdue" : "Active"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= TRANSACTION HISTORY ================= */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Transaction History</h2>
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Record ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    User/Member ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Book ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Borrow Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Return Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No transaction history
                    </td>
                  </tr>
                ) : (
                  history.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {record.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {record.user_id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {record.book_id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(record.borrow_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {record.return_date ? (
                          new Date(record.return_date).toLocaleDateString()
                        ) : (
                          <span className="text-orange-600 font-semibold">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}