import React, { useState } from "react";
import { registerAPI, loginAPI } from "../api";

export default function AuthForm({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (isLogin) {
        const res = await loginAPI({ email, password });
        if (res.ok) {
          onLogin(res.data.token, res.data.user);
        } else {
          alert(res.data.detail || "Login failed");
        }
      } else {
        const res = await registerAPI({ email, password, name });
        if (res.ok) {
          alert("Registered OK. Please login.");
          setIsLogin(true);
        } else {
          alert(res.data.detail || "Register failed");
        }
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  }

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">{isLogin ? "Login" : "Register"}</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border px-3 py-2 rounded" required />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border px-3 py-2 rounded" type="email" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border px-3 py-2 rounded" type="password" required />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">
            {isLogin ? "Login" : "Register"}
          </button>
          <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 underline">
            {isLogin ? "Need an account? Register" : "Have an account? Login"}
          </button>
        </div>
      </form>
    </div>
  );
}
