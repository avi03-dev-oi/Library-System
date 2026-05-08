import React, { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function AdminHome() {
  const [totalBooks, setTotalBooks] = useState(0);

  const categories = [
    { from: "SC(B/M)000001", to: "SC(B/M)000004", name: "Science" },
    { from: "EC(B/M)000001", to: "EC(B/M)000004", name: "Economics" },
    { from: "FC(B/M)000001", to: "FC(B/M)000004", name: "Fiction" },
    { from: "CH(B/M)000001", to: "CH(B/M)000004", name: "Children" },
    { from: "PD(B/M)000001", to: "PD(B/M)000004", name: "Personal Development" }
  ];

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`${API_BASE}/api/books/count`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setTotalBooks(res.data.total_books))
      .catch(() => setTotalBooks(0));
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <BookOpen className="w-8 h-8 text-indigo-600" />
        <h1 className="text-3xl font-bold text-gray-800">Admin Home Page</h1>
      </div>
      
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-3">
          Product Details
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code No From
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code No To
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categories.map((category, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {category.from}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {category.to}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {category.name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h3 className="text-4xl font-bold text-indigo-600 mb-2">5</h3>
          <p className="text-gray-600">Book Categories</p>
        </div>

        {/* ✅ DYNAMIC COUNT */}
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h3 className="text-4xl font-bold text-green-600 mb-2">
            {totalBooks}
          </h3>
          <p className="text-gray-600">Total Books</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h3 className="text-4xl font-bold text-orange-600 mb-2">Active</h3>
          <p className="text-gray-600">System Status</p>
        </div>
      </div>
    </div>
  );
}
