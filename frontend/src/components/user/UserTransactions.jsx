import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, IndianRupee } from "lucide-react";
import {
  fetchBorrowedAPI,
  fetchHistoryAPI,
  fetchFinesAPI
} from "../../api";

export default function UserTransactions() {
  const navigate = useNavigate();

  const [borrowed, setBorrowed] = useState([]);
  const [history, setHistory] = useState([]);
  const [fines, setFines] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    loadBorrowed();
    loadHistory();
    loadFines();
  }, []);

  const loadBorrowed = async () => {
    const res = await fetchBorrowedAPI();
    if (res.ok) setBorrowed(res.data || []);
  };

  const loadHistory = async () => {
    const res = await fetchHistoryAPI();
    if (res.ok) setHistory(res.data || []);
  };

  const loadFines = async () => {
    const res = await fetchFinesAPI();
    if (res.ok) setFines(res.data || []);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
        </div>

        {isAdmin && (
          <button
            onClick={() => navigate("/admin/issue-book")}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Issue Book
          </button>
        )}
      </div>

      {/* Borrowed */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Active Borrowed Books</h2>

        {borrowed.length === 0 ? (
          <p className="text-gray-600">No active borrowed books.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Book</th>
                <th className="px-4 py-2">Borrow Date</th>
                <th className="px-4 py-2">Due Date</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {borrowed.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="px-4 py-2">{b.id}</td>
                  <td className="px-4 py-2">{b.book_title}</td>
                  <td className="px-4 py-2">{new Date(b.borrow_date).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{new Date(b.due_date).toLocaleDateString()}</td>
                  <td className="px-4 py-2 text-indigo-600 font-medium">Active</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* History */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Transaction History</h2>

        {history.length === 0 ? (
          <p className="text-gray-600">No history available.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Book</th>
                <th className="px-4 py-2">Borrow Date</th>
                <th className="px-4 py-2">Return Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-t">
                  <td className="px-4 py-2">{h.id}</td>
                  <td className="px-4 py-2">{h.book_title}</td>
                  <td className="px-4 py-2">{new Date(h.borrow_date).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{new Date(h.return_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* FINES SECTION */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <IndianRupee className="w-6 h-6 text-red-600" />
          <h2 className="text-lg font-semibold">Your Fines</h2>
        </div>

        {fines.length === 0 ? (
          <p className="text-gray-600">No fines pending 🎉</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2">Book</th>
                <th className="px-4 py-2">Serial No</th>
                <th className="px-4 py-2">Amount (₹)</th>
                <th className="px-4 py-2">Paid</th>
                <th className="px-4 py-2">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {fines.map((f) => (
                <tr key={f.id} className="border-t">
                  <td className="px-4 py-2">{f.book_name}</td>
                  <td className="px-4 py-2">{f.serial_no}</td>
                  <td className="px-4 py-2 font-semibold text-red-600">
                    ₹{f.fine_calculated}
                  </td>
                  <td className="px-4 py-2">
                    {f.fine_paid ? (
                      <span className="text-green-600 font-medium">Paid</span>
                    ) : (
                      <span className="text-red-600 font-medium">Unpaid</span>
                    )}
                  </td>
                  <td className="px-4 py-2">{f.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
