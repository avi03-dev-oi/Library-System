import React, { useState, useEffect } from "react";
import { BookOpen, TrendingUp, CheckCircle, XCircle } from "lucide-react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function UserHome({ setActiveView }) {
  const [membershipStatus, setMembershipStatus] = useState(null);
  const [borrowedCount, setBorrowedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    contact_name: "",
    contact_address: "",
    aadhar_card_no: "",
    start_date: "",
    end_date: "",
    membership_type: "Annual"
  });

  const categories = [
    { from: "SC(B/M)000001", to: "SC(B/M)000004", name: "Science" },
    { from: "EC(B/M)000001", to: "EC(B/M)000004", name: "Economics" },
    { from: "FC(B/M)000001", to: "FC(B/M)000004", name: "Fiction" },
    { from: "CH(B/M)000001", to: "CH(B/M)000004", name: "Children" },
    { from: "PD(B/M)000001", to: "PD(B/M)000004", name: "Personal Development" }
  ];

  useEffect(() => {
    checkMembershipStatus();
    loadBorrowedBooks();
  }, []);

  const checkMembershipStatus = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(`${API_BASE}/api/checkmembershipstatus`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMembershipStatus(res.data.is_active);
    } catch {
      setMembershipStatus(null);
    } finally {
      setLoading(false);
    }
  };

  const loadBorrowedBooks = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(`${API_BASE}/api/borrowed`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBorrowedCount(res.data?.length || 0);
    } catch {}
  };

  const submitMembershipRequest = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      await axios.post(
        `${API_BASE}/api/sendmembershiprequest`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Membership request sent");
      setMembershipStatus(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to send request");
    }
  };

  return (
    <div className="max-w-7xl mx-auto">

      {/* HEADER */}
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-8 h-8 text-indigo-600" />
        <h1 className="text-3xl font-bold">User Home Page</h1>
      </div>

      {/* WELCOME */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-lg text-white mb-6">
        <h2 className="text-xl font-bold">Welcome to the Library!</h2>
        <p>Browse our collection and manage your borrowed books</p>
      </div>

      {/* MEMBERSHIP STATUS */}
      {!loading && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
          membershipStatus === null
            ? "bg-yellow-50 border border-yellow-200"
            : membershipStatus
              ? "bg-green-50 border border-green-200"
              : "bg-red-50 border border-red-200"
        }`}>
          {membershipStatus === null && (
            <>
              <XCircle className="text-yellow-600" />
              <div>
                <p className="font-semibold">No Membership Found</p>
                <p className="text-sm">Apply below</p>
              </div>
            </>
          )}
          {membershipStatus === true && (
            <>
              <CheckCircle className="text-green-600" />
              <div>
                <p className="font-semibold">Active Membership</p>
                <p className="text-sm">You can issue books</p>
              </div>
            </>
          )}
          {membershipStatus === false && (
            <>
              <XCircle className="text-red-600" />
              <div>
                <p className="font-semibold">Membership Pending</p>
                <p className="text-sm">Awaiting admin approval</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* MEMBERSHIP REQUEST FORM */}
      {membershipStatus === null && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Send Membership Request</h2>

          <form onSubmit={submitMembershipRequest} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["First Name", "first_name"],
              ["Last Name", "last_name"],
              ["Contact Name", "contact_name"],
              ["Contact Address", "contact_address"],
              ["Aadhar Card No", "aadhar_card_no"]
            ].map(([label, key]) => (
              <input
                key={key}
                required
                placeholder={label}
                className="border p-2 rounded"
                onChange={e => setForm({ ...form, [key]: e.target.value })}
              />
            ))}

            <input type="date" required className="border p-2 rounded"
              onChange={e => setForm({ ...form, start_date: e.target.value })} />
            <input type="date" required className="border p-2 rounded"
              onChange={e => setForm({ ...form, end_date: e.target.value })} />

            <select className="border p-2 rounded"
              onChange={e => setForm({ ...form, membership_type: e.target.value })}>
              <option>Annual</option>
              <option>Monthly</option>
            </select>

            <button className="md:col-span-2 bg-indigo-600 text-white py-2 rounded">
              Send Membership Request
            </button>
          </form>
        </div>
      )}

      {/* CATEGORY LIST */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Product Details</h2>
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Code No From</th>
              <th className="border p-2">Code No To</th>
              <th className="border p-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c, i) => (
              <tr key={i}>
                <td className="border p-2">{c.from}</td>
                <td className="border p-2">{c.to}</td>
                <td className="border p-2 font-semibold">{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* QUICK ACTIONS */}
      {membershipStatus === true && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp /> Quick Actions
          </h3>
          <ul className="space-y-3">
            <li
              className="cursor-pointer text-indigo-600 hover:underline"
              onClick={() => setActiveView("issue_request")}
            >
              → Request to Issue Book
            </li>
            <li
              className="cursor-pointer text-indigo-600 hover:underline"
              onClick={() => setActiveView("transactions")}
            >
              → View Transactions ({borrowedCount})
            </li>

            {/* ✅ ADDED: RETURN BOOK */}
            <li
              className="cursor-pointer text-indigo-600 hover:underline"
              onClick={() => setActiveView("return")}
            >
              → Return Book
            </li>
          </ul>
        </div>
      )}

    </div>
  );
}
