"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { Plus, Trash2 } from "lucide-react";

const INITIAL_USERS = [
  { id: 1, name: "Administrator", username: "admin", email: "admin@hikerbest.id", role: "admin", status: "active" },
  { id: 2, name: "Muhammad Khairul Ihdhar", username: "arull", email: "arull@gmail.com", role: "user", status: "active" },
  { id: 3, name: "Pendaki Bandung", username: "bandung_hiker", email: "hiker@hikerbest.id", role: "user", status: "inactive" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  function addUser(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email) return;
    setUsers([...users, { id: Date.now(), name, username: name.toLowerCase().replace(/\s+/g, ""), email, role: "user", status: "active" }]);
    setName("");
    setEmail("");
  }

  function toggleStatus(id: number) {
    setUsers(users.map((u) => u.id === id ? { ...u, status: u.status === "active" ? "inactive" : "active" } : u));
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Kelola Pengguna</h1>
        </div>

        <form onSubmit={addUser} className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-wrap gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Lengkap" className="input input-bordered input-sm rounded-xl bg-white flex-1 min-w-[180px]" required />
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="input input-bordered input-sm rounded-xl bg-white flex-1 min-w-[180px]" required />
          <button className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none"><Plus className="h-4 w-4" /> Tambah User</button>
        </form>

        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-bold">{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-outline">{u.role}</span></td>
                  <td>
                    <button onClick={() => toggleStatus(u.id)} className={`badge cursor-pointer ${u.status === "active" ? "badge-success badge-soft" : "badge-error badge-soft"}`}>
                      {u.status}
                    </button>
                  </td>
                  <td>
                    <button onClick={() => setUsers(users.filter((x) => x.id !== u.id))} className="btn btn-xs btn-ghost text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UnifiedSidebar>
  );
}