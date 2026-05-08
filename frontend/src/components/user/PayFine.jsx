import React, { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function PayFine() {
  const [formData, setFormData] = useState({
    book_name: "",
    author: "",
    serial_no: "",
    issue_date: "",
    return_date: "",
    actual_return_date: "",
    fine_calculated: 0,
    fine_paid: false,
    remarks: ""
  });

  const calculateFine = () => {
    if (formData.return_date && formData.actual_return_date) {
      const returnDate = new Date(formData.return_date);
      const actualDate = new Date(formData.actual_return_date);
      
      if (actualDate > returnDate) {
        const daysLate = Math.floor((actualDate - returnDate) / (1000 * 60 * 60 * 24));
        const fine = daysLate * 10; // $10 per day
        setFormData({ ...formData, fine_calculated: fine });
      } else {
        setFormData({ ...formData, fine_calculated: 0 });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/api/fines`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(res.data.message || "Fine recorded successfully!");
      
      // Reset form
      setFormData({
        book_name: "",
        author: "",
        serial_no: "",
        issue_date: "",
        return_date: "",
        actual_return_date: "",
        fine_calculated: 0,
        fine_paid: false,
        remarks: ""
      });
    } catch (error) {
      console.error("Failed to record fine:", error);
      alert(error.response?.data?.detail || "Failed to record fine");
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Pay Fine</h2>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-semibold block mb-2">Enter Book Name *</label>
            <input
              required
              className="border p-2 w-full"
              value={formData.book_name}
              onChange={(e) => setFormData({ ...formData, book_name: e.target.value })}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Enter Author *</label>
            <input
              required
              className="border p-2 w-full"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Serial No *</label>
            <input
              required
              className="border p-2 w-full"
              value={formData.serial_no}
              onChange={(e) => setFormData({ ...formData, serial_no: e.target.value })}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Issue Date *</label>
            <input
              required
              type="date"
              className="border p-2 w-full"
              value={formData.issue_date}
              onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Return Date *</label>
            <input
              required
              type="date"
              className="border p-2 w-full"
              value={formData.return_date}
              onChange={(e) => {
                setFormData({ ...formData, return_date: e.target.value });
                setTimeout(calculateFine, 100);
              }}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Actual Return Date *</label>
            <input
              required
              type="date"
              className="border p-2 w-full"
              value={formData.actual_return_date}
              onChange={(e) => {
                setFormData({ ...formData, actual_return_date: e.target.value });
                setTimeout(calculateFine, 100);
              }}
            />
          </div>

          <div>
            <label className="font-semibold block mb-2">Fine Calculated</label>
            <input
              className="border p-2 w-full bg-gray-100"
              value={`$${formData.fine_calculated}`}
              readOnly
            />
          </div>

          <div className="flex items-center">
            <label className="font-semibold flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.fine_paid}
                onChange={(e) => setFormData({ ...formData, fine_paid: e.target.checked })}
              />
              Fine Paid
            </label>
          </div>

          <div className="col-span-2">
            <label className="font-semibold block mb-2">Remarks</label>
            <textarea
              className="border p-2 w-full"
              rows="3"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            ></textarea>
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => setFormData({
              book_name: "",
              author: "",
              serial_no: "",
              issue_date: "",
              return_date: "",
              actual_return_date: "",
              fine_calculated: 0,
              fine_paid: false,
              remarks: ""
            })}
            className="bg-red-600 text-white px-5 py-2 rounded hover:bg-red-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}