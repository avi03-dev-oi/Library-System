import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Book,
  Film,
  Users,
  AlertCircle,
  Clock,
  FileCheck,
  UserCheck
} from "lucide-react";

import {
  fetchBooksAPI,
  fetchMoviesAPI,
  fetchMembershipsAPI,
  fetchActiveIssuesAPI,
  fetchOverdueReturnsAPI,
  fetchIssueRequestsAPI,
  fetchMembershipRequestsAPI,
  approveMembershipAPI,
  rejectMembershipAPI
} from "../../api";

export default function Reports({ token }) {
  const [view, setView] = useState("menu");

  /* ================= MENU ================= */
  if (view === "menu") {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Available Reports
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          <button onClick={() => setView("books")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <Book className="w-12 h-12 mx-auto mb-4 text-indigo-600" />
            <h3 className="text-lg font-semibold text-center">Master List of Books</h3>
          </button>

          <button onClick={() => setView("movies")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <Film className="w-12 h-12 mx-auto mb-4 text-purple-600" />
            <h3 className="text-lg font-semibold text-center">Master List of Movies</h3>
          </button>

          <button onClick={() => setView("memberships")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <Users className="w-12 h-12 mx-auto mb-4 text-green-600" />
            <h3 className="text-lg font-semibold text-center">Master List of Memberships</h3>
          </button>

          <button onClick={() => setView("active")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <Clock className="w-12 h-12 mx-auto mb-4 text-blue-600" />
            <h3 className="text-lg font-semibold text-center">Active Issues</h3>
          </button>

          <button onClick={() => setView("overdue")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-600" />
            <h3 className="text-lg font-semibold text-center">Overdue Returns</h3>
          </button>

          <button onClick={() => setView("requests")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <FileCheck className="w-12 h-12 mx-auto mb-4 text-orange-600" />
            <h3 className="text-lg font-semibold text-center">Pending Issue Requests</h3>
          </button>

          <button onClick={() => setView("membershipRequests")} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl">
            <UserCheck className="w-12 h-12 mx-auto mb-4 text-teal-600" />
            <h3 className="text-lg font-semibold text-center">Membership Requests</h3>
          </button>

        </div>
      </div>
    );
  }

  if (view === "books") return <MasterListBooks onBack={() => setView("menu")} />;
  if (view === "movies") return <MasterListMovies onBack={() => setView("menu")} />;
  if (view === "memberships") return <MasterListMemberships onBack={() => setView("menu")} />;
  if (view === "active") return <ActiveIssues onBack={() => setView("menu")} />;
  if (view === "overdue") return <OverdueReturns onBack={() => setView("menu")} />;
  if (view === "requests") return <IssueRequests onBack={() => setView("menu")} />;
  if (view === "membershipRequests") return <MembershipRequests onBack={() => setView("menu")} />;

  return null;
}

/* ================= BOOKS ================= */
function MasterListBooks({ onBack }) {
  const [books, setBooks] = useState([]);
  useEffect(() => { fetchBooksAPI().then(r => r.ok && setBooks(r.data)); }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Master List of Books</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Serial</th>
            <th className="border px-4 py-2">Title</th>
            <th className="border px-4 py-2">Author</th>
            <th className="border px-4 py-2">Category</th>
            <th className="border px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {books.map(b => (
            <tr key={b.id}>
              <td className="border px-4 py-2">{b.serial_no}</td>
              <td className="border px-4 py-2">{b.title}</td>
              <td className="border px-4 py-2">{b.author}</td>
              <td className="border px-4 py-2">{b.category}</td>
              <td className="border px-4 py-2">{b.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= MOVIES ================= */
function MasterListMovies({ onBack }) {
  const [movies, setMovies] = useState([]);
  useEffect(() => { fetchMoviesAPI().then(r => r.ok && setMovies(r.data)); }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Master List of Movies</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Title</th>
            <th className="border px-4 py-2">Director</th>
            <th className="border px-4 py-2">Genre</th>
            <th className="border px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {movies.map(m => (
            <tr key={m.id}>
              <td className="border px-4 py-2">{m.title}</td>
              <td className="border px-4 py-2">{m.director}</td>
              <td className="border px-4 py-2">{m.genre}</td>
              <td className="border px-4 py-2">{m.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= MEMBERSHIPS ================= */
function MasterListMemberships({ onBack }) {
  const [memberships, setMemberships] = useState([]);
  useEffect(() => { fetchMembershipsAPI().then(r => r.ok && setMemberships(r.data)); }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Master List of Memberships</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Membership No</th>
            <th className="border px-4 py-2">Name</th>
            <th className="border px-4 py-2">Type</th>
            <th className="border px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {memberships.map(m => (
            <tr key={m.id}>
              <td className="border px-4 py-2">{m.membership_number}</td>
              <td className="border px-4 py-2">{m.first_name} {m.last_name}</td>
              <td className="border px-4 py-2">{m.membership_type}</td>
              <td className="border px-4 py-2">{m.is_active ? "Active" : "Inactive"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= ACTIVE ISSUES ================= */
function ActiveIssues({ onBack }) {
  const [issues, setIssues] = useState([]);
  useEffect(() => { fetchActiveIssuesAPI().then(r => r.ok && setIssues(r.data)); }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Active Issues</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">User</th>
            <th className="border px-4 py-2">Book</th>
            <th className="border px-4 py-2">Due Date</th>
          </tr>
        </thead>
        <tbody>
          {issues.length === 0 ? (
            <tr>
              <td colSpan="3" className="text-center py-6 text-gray-500 border">
                No active issues
              </td>
            </tr>
          ) : (
            issues.map(i => (
              <tr key={i.id}>
                <td className="border px-4 py-2">{i.user_id}</td>
                <td className="border px-4 py-2">{i.book_id}</td>
                <td className="border px-4 py-2">{new Date(i.due_date).toLocaleDateString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ================= OVERDUE ================= */
function OverdueReturns({ onBack }) {
  const [overdue, setOverdue] = useState([]);

  useEffect(() => {
    fetchOverdueReturnsAPI().then(r => {
      if (r.ok) setOverdue(r.data);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Overdue Returns (Fines)</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">User ID</th>
            <th className="border px-4 py-2">Book ID</th>
            <th className="border px-4 py-2">Borrow Date</th>
            <th className="border px-4 py-2">Due Date</th>
            <th className="border px-4 py-2">Returned On</th>
            <th className="border px-4 py-2">Fine (₹)</th>
            <th className="border px-4 py-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {overdue.length === 0 ? (
            <tr>
              <td colSpan="7" className="text-center py-6 text-gray-500 border">
                No overdue returns
              </td>
            </tr>
          ) : (
            overdue.map((o, i) => (
              <tr key={i}>
                <td className="border px-4 py-2">{o.user_id}</td>
                <td className="border px-4 py-2">{o.book_id}</td>

                <td className="border px-4 py-2">
                  {new Date(o.borrow_date).toLocaleDateString()}
                </td>

                <td className="border px-4 py-2">
                  {new Date(o.due_date).toLocaleDateString()}
                </td>

                <td className="border px-4 py-2">
                  {o.return_date
                    ? new Date(o.return_date).toLocaleDateString()
                    : "Not Returned"}
                </td>

                <td className="border px-4 py-2 text-red-600 font-semibold">
                  ₹{o.fine}
                </td>

                <td className="border px-4 py-2">
                  <span className="text-red-600 font-medium">
                    Unpaid
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ================= ISSUE REQUESTS ================= */
function IssueRequests({ onBack }) {
  const [requests, setRequests] = useState([]);

  useEffect(() => { 
    fetchIssueRequestsAPI().then(r => {
      if (r.ok) {
        setRequests(r.data);
      }
    }); 
  }, []);

  const handleAction = async (id, action) => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(
        `http://localhost:8000/api/issue-requests/${id}/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();
      alert(data.message);

      // update table immediately
      setRequests(prev =>
        prev.map(r =>
          r.id === id
            ? { ...r, status: action === "approve" ? "approved" : "rejected" }
            : r
        )
      );
    } catch {
      alert("Action failed");
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Pending Issue Requests</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Membership No</th>
            <th className="border px-4 py-2">Book Name</th>
            <th className="border px-4 py-2">Requested Date</th>
            <th className="border px-4 py-2">Status</th>
            <th className="border px-4 py-2">Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center py-6 text-gray-500 border">
                No issue requests found
              </td>
            </tr>
          ) : (
            requests.map(r => (
              <tr key={r.id}>
                <td className="border px-4 py-2">{r.membership_id}</td>
                <td className="border px-4 py-2">{r.book_name}</td>
                <td className="border px-4 py-2">{r.requested_date}</td>

                <td className="border px-4 py-2">
                  <span className={`px-2 py-1 rounded text-sm ${
                    r.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : r.status === "approved"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}>
                    {r.status}
                  </span>
                </td>

                <td className="border px-4 py-2">
                  {/* ✅ FIX HERE */}
                  {r.status.toLowerCase() === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAction(r.id, "approve")}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Accept
                      </button>

                      <button
                        onClick={() => handleAction(r.id, "reject")}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}


/* ================= MEMBERSHIP REQUESTS (NEW) ================= */
function MembershipRequests({ onBack }) {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchMembershipRequestsAPI().then((r) => {
      if (r.ok) {
        setRequests(r.data);
      }
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton onBack={onBack} />
      <h1 className="text-3xl font-bold mb-6">Membership Requests</h1>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Name</th>
            <th className="border px-4 py-2">Email</th>
            <th className="border px-4 py-2">Type</th>
            <th className="border px-4 py-2">Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center py-6 text-gray-500">
                No pending membership requests
              </td>
            </tr>
          ) : (
            requests.map((r) => (
              <tr key={r.id}>
                <td className="border px-4 py-2">
                  {r.first_name} {r.last_name}
                </td>
                <td className="border px-4 py-2">{r.email}</td>
                <td className="border px-4 py-2">{r.membership_type}</td>
                <td className="border px-4 py-2 flex gap-2">
                  <button
                    onClick={() => approveMembershipAPI(r.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => rejectMembershipAPI(r.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ================= BACK BUTTON ================= */
function BackButton({ onBack }) {
  return (
    <button onClick={onBack} className="mb-4 flex items-center gap-2 text-indigo-600">
      <ArrowLeft /> Back
    </button>
  );
}