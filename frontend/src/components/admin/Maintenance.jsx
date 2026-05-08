import React, { useState, useEffect } from "react";
import { Users, BookOpen, UserCog, ArrowLeft, Plus, Edit } from "lucide-react";
import { createMembershipAPI, fetchMembershipsAPI, updateMembershipAPI, addBookAPI, updateBookAPI, fetchBooksAPI, createMovieAPI, fetchMoviesAPI } from "../../api";

export default function Maintenance({ token }) {
  const [view, setView] = useState("menu");
  const [subView, setSubView] = useState(null);

  if (view === "menu") {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Housekeeping / Maintenance</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <Users className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Membership</h3>
            <div className="space-y-2">
              <button
                onClick={() => { setView("membership"); setSubView("add"); }}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="inline-block w-4 h-4 mr-2" />
                Add
              </button>
              <button
                onClick={() => { setView("membership"); setSubView("update"); }}
                className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition"
              >
                <Edit className="inline-block w-4 h-4 mr-2" />
                Update
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <BookOpen className="w-12 h-12 text-green-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Books/Movies</h3>
            <div className="space-y-2">
              <button
                onClick={() => { setView("books"); setSubView("add"); }}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="inline-block w-4 h-4 mr-2" />
                Add
              </button>
              <button
                onClick={() => { setView("books"); setSubView("update"); }}
                className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition"
              >
                <Edit className="inline-block w-4 h-4 mr-2" />
                Update
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <UserCog className="w-12 h-12 text-purple-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-4">User Management</h3>
            <div className="space-y-2">
              <button
                onClick={() => { setView("users"); setSubView("add"); }}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="inline-block w-4 h-4 mr-2" />
                Add
              </button>
              <button
                onClick={() => { setView("users"); setSubView("update"); }}
                className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition"
              >
                <Edit className="inline-block w-4 h-4 mr-2" />
                Update
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "membership") {
    return <MembershipManagement subView={subView} onBack={() => setView("menu")} />;
  }

  if (view === "books") {
    return <BooksMoviesManagement subView={subView} onBack={() => setView("menu")} />;
  }

  if (view === "users") {
    return <UserManagement subView={subView} onBack={() => setView("menu")} />;
  }

  return null;
}

// Membership Management
function MembershipManagement({ subView, onBack }) {
  const [memberships, setMemberships] = useState([]);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    contact_name: "",
    contact_address: "",
    aadhar_card_no: "",
    start_date: "",
    end_date: "",
    membership_type: "6months"
  });

  const [updateData, setUpdateData] = useState({
    membership_number: "",
    start_date: "",
    end_date: "",
    extension_type: "",
    remove: false
  });

  useEffect(() => {
    loadMemberships();
  }, []);

  const loadMemberships = async () => {
    const res = await fetchMembershipsAPI();
    if (res.ok) setMemberships(res.data);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const res = await createMembershipAPI(formData);
    if (res.ok) {
      alert("Membership added successfully!");
      setFormData({
        first_name: "",
        last_name: "",
        contact_name: "",
        contact_address: "",
        aadhar_card_no: "",
        start_date: "",
        end_date: "",
        membership_type: "6months"
      });
      loadMemberships();
    } else {
      alert(res.data.detail || "Failed to add membership");
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    const membership = memberships.find(m => m.membership_number === updateData.membership_number);
    if (!membership) {
      alert("Membership not found");
      return;
    }

    const res = await updateMembershipAPI(membership.id, updateData);
    if (res.ok) {
      alert("Membership updated successfully!");
      setUpdateData({
        membership_number: "",
        start_date: "",
        end_date: "",
        extension_type: "",
        remove: false
      });
      loadMemberships();
    } else {
      alert("Failed to update membership");
    }
  };

  if (subView === "add") {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Add Membership</h1>

        <form onSubmit={handleAddSubmit} className="bg-white rounded-lg shadow-lg p-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                <input
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                <input
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Name *</label>
              <input
                type="text"
                required
                value={formData.contact_name}
                onChange={(e) => setFormData({...formData, contact_name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Address *</label>
              <input
                type="text"
                required
                value={formData.contact_address}
                onChange={(e) => setFormData({...formData, contact_address: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Aadhar Card No *</label>
              <input
                type="text"
                required
                value={formData.aadhar_card_no}
                onChange={(e) => setFormData({...formData, aadhar_card_no: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                <input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date *</label>
                <input
                  type="date"
                  required
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Membership Type *</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="membership_type"
                    value="6months"
                    checked={formData.membership_type === "6months"}
                    onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                    className="mr-2"
                  />
                  Six Months
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="membership_type"
                    value="1year"
                    checked={formData.membership_type === "1year"}
                    onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                    className="mr-2"
                  />
                  One Year
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="membership_type"
                    value="2years"
                    checked={formData.membership_type === "2years"}
                    onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                    className="mr-2"
                  />
                  Two Years
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold"
            >
              Add Membership
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (subView === "update") {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Update Membership</h1>

        <form onSubmit={handleUpdateSubmit} className="bg-white rounded-lg shadow-lg p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Membership Number *</label>
              <select
                required
                value={updateData.membership_number}
                onChange={(e) => setUpdateData({...updateData, membership_number: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select membership</option>
                {memberships.map(m => (
                  <option key={m.id} value={m.membership_number}>
                    {m.membership_number} - {m.first_name} {m.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={updateData.start_date}
                  onChange={(e) => setUpdateData({...updateData, start_date: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={updateData.end_date}
                  onChange={(e) => setUpdateData({...updateData, end_date: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Membership Extension</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="extension_type"
                    value="6months"
                    checked={updateData.extension_type === "6months"}
                    onChange={(e) => setUpdateData({...updateData, extension_type: e.target.value})}
                    className="mr-2"
                  />
                  Six Months
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="extension_type"
                    value="1year"
                    checked={updateData.extension_type === "1year"}
                    onChange={(e) => setUpdateData({...updateData, extension_type: e.target.value})}
                    className="mr-2"
                  />
                  One Year
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="extension_type"
                    value="2years"
                    checked={updateData.extension_type === "2years"}
                    onChange={(e) => setUpdateData({...updateData, extension_type: e.target.value})}
                    className="mr-2"
                  />
                  Two Years
                </label>
              </div>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={updateData.remove}
                  onChange={(e) => setUpdateData({...updateData, remove: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm font-medium text-gray-700">Remove/Deactivate Membership</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition font-semibold"
            >
              Update Membership
            </button>
          </div>
        </form>
      </div>
    );
  }

  return null;
}

// Books/Movies Management
function BooksMoviesManagement({ subView, onBack }) {
  const [itemType, setItemType] = useState("book");
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    genre: "",
    serial_no: "",
    category: "",
    procurement_date: "",
    total_copies: 1,
    cost: 0,
    year: new Date().getFullYear()
  });

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    const res = await fetchBooksAPI();
    if (res.ok) setBooks(res.data);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (itemType === "book") {
      const res = await addBookAPI(formData);
      if (res.ok) {
        alert("Book added successfully!");
        setFormData({
          title: "",
          author: "",
          genre: "",
          serial_no: "",
          category: "",
          procurement_date: "",
          total_copies: 1,
          cost: 0,
          year: new Date().getFullYear()
        });
        loadBooks();
      } else {
        alert(res.data.detail || "Failed to add book");
      }
    } else {
      const res = await createMovieAPI({
        title: formData.title,
        director: formData.author,
        genre: formData.genre,
        serial_no: formData.serial_no,
        procurement_date: formData.procurement_date,
        year: formData.year
      });
      if (res.ok) {
        alert("Movie added successfully!");
      }
    }
  };

  if (subView === "add") {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Add Book/Movie</h1>

        <form onSubmit={handleAddSubmit} className="bg-white rounded-lg shadow-lg p-6">
          <div className="space-y-4">
            <div className="flex gap-6 mb-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="itemType"
                  value="book"
                  checked={itemType === "book"}
                  onChange={(e) => setItemType(e.target.value)}
                  className="mr-2"
                />
                Book
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="itemType"
                  value="movie"
                  checked={itemType === "movie"}
                  onChange={(e) => setItemType(e.target.value)}
                  className="mr-2"
                />
                Movie
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {itemType === "book" ? "Book" : "Movie"} Name *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {itemType === "book" ? "Author" : "Director"}
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({...formData, author: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
              <input
                type="text"
                value={formData.genre}
                onChange={(e) => setFormData({...formData, genre: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Serial No</label>
              <input
                type="text"
                value={formData.serial_no}
                onChange={(e) => setFormData({...formData, serial_no: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {itemType === "book" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select category</option>
                    <option value="Science">Science</option>
                    <option value="Economics">Economics</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Children">Children</option>
                    <option value="Personal Development">Personal Development</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity/Copies (by default 1)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.total_copies}
                    onChange={(e) => setFormData({...formData, total_copies: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date of Procurement</label>
              <input
                type="date"
                value={formData.procurement_date}
                onChange={(e) => setFormData({...formData, procurement_date: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold"
            >
              Add {itemType === "book" ? "Book" : "Movie"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (subView === "update") {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Update Book/Movie</h1>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-gray-600">Select a book/movie from the list to update its status.</p>
          
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Serial No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {books.map(book => (
                  <tr key={book.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{book.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{book.serial_no || "N/A"}</td>
                    <td className="px-6 py-4 text-sm">
                      <select
  value={book.status === "Available" ? "Available" : "Not Available"}
  onChange={async (e) => {
    const newStatus = e.target.value === "Available"
      ? "Available"
      : "Not Available";

    const res = await updateBookAPI(book.id, { status: newStatus });
    if (res.ok) {
      alert("Status updated!");
      loadBooks();
    }
  }}
  className="px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
>
  <option value="Available">Available</option>
  <option value="Not Available">Not Available</option>
</select>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// User Management
function UserManagement({ subView, onBack }) {
  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={onBack} className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
        <ArrowLeft className="w-5 h-5" /> Back
      </button>

      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        {subView === "add" ? "Add User" : "Update User"}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-600 mb-4">
          User management functionality. Users can register through the registration page.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> New users can create accounts through the registration form.
            Admin privileges need to be assigned through the database.
          </p>
        </div>
      </div>
    </div>
  );
}