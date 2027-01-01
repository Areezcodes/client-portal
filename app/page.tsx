"use client";

import { useEffect, useMemo, useState } from "react";
import { initialLeads, Lead, LeadStatus } from "@/data/leads";

const STORAGE_KEY = "client_portal_leads_v1";

export default function HomePage() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [isLoaded, setIsLoaded] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<LeadStatus>("New");
  const [note, setNote] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | LeadStatus>("All");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editStatus, setEditStatus] = useState<LeadStatus>("New");
  const [editNote, setEditNote] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Lead[];
        if (Array.isArray(parsed)) {
          setLeads(parsed);
        }
      }
    } catch {
      // Agar corrupt data ho to default leads hi rehne do
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  }, [leads, isLoaded]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return leads.filter((lead) => {
      const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
      const matchesQuery =
        !q ||
        (lead.name ?? "").toLowerCase().includes(q) ||
        (lead.phone ?? "").toLowerCase().includes(q) ||
        (lead.note ?? "").toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [leads, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => l.status === "New").length;
    const contactedCount = leads.filter((l) => l.status === "Contacted").length;
    const wonCount = leads.filter((l) => l.status === "Won").length;
    return { total, newCount, contactedCount, wonCount };
  }, [leads]);

  function handleAddLead(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const newLead: Lead = {
      id: String(Date.now()),
      name: name.trim(),
      phone: phone.trim(),
      status,
      note: note.trim(),
    };

    setLeads((prev) => [newLead, ...prev]);
    setName("");
    setPhone("");
    setStatus("New");
    setNote("");
  }

  function handleStatusChange(id: string, nextStatus: LeadStatus) {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === id ? { ...lead, status: nextStatus } : lead))
    );
  }

  function startEditing(lead: Lead) {
    setEditingId(lead.id);
    setEditName(lead.name);
    setEditPhone(lead.phone);
    setEditStatus(lead.status);
    setEditNote(lead.note);
  }

  function cancelEditing() {
    setEditingId(null);
  }

  function handleSaveEdit(id: string) {
    if (!editName.trim() || !editPhone.trim()) return;

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === id
          ? {
              ...lead,
              name: editName.trim(),
              phone: editPhone.trim(),
              status: editStatus,
              note: editNote.trim(),
            }
          : lead
      )
    );
    setEditingId(null);
  }

  function handleDeleteLead(id: string) {
    setLeads((prev) => prev.filter((lead) => lead.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Client Lead Portal</h1>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded border p-3 text-center">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-xs opacity-75">Total Leads</div>
        </div>
        <div className="rounded border p-3 text-center">
          <div className="text-2xl font-bold">{stats.newCount}</div>
          <div className="text-xs opacity-75">New</div>
        </div>
        <div className="rounded border p-3 text-center">
          <div className="text-2xl font-bold">{stats.contactedCount}</div>
          <div className="text-xs opacity-75">Contacted</div>
        </div>
        <div className="rounded border p-3 text-center">
          <div className="text-2xl font-bold">{stats.wonCount}</div>
          <div className="text-xs opacity-75">Won</div>
        </div>
      </div>

      <form onSubmit={handleAddLead} className="grid gap-3 rounded border p-4">
        <input
          className="rounded border bg-white p-2 text-black placeholder:text-gray-500"
          placeholder="Client Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="rounded border bg-white p-2 text-black placeholder:text-gray-500"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <select
          className="rounded border bg-white p-2 text-black"
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus)}
        >
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Won">Won</option>
        </select>
        <input
          className="rounded border bg-white p-2 text-black placeholder:text-gray-500"
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button className="rounded bg-white px-4 py-2 font-medium text-black" type="submit">
          Add Lead
        </button>
      </form>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 gap-2">
          <input
            className="flex-1 rounded border bg-white p-2 text-black placeholder:text-gray-500"
            placeholder="Search name, phone, note..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="rounded border px-3 py-2 text-sm"
            >
              Clear
            </button>
          )}
        </div>
        <select
          className="rounded border bg-white p-2 text-black"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "All" | LeadStatus)}
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Won">Won</option>
        </select>
      </div>

      <div className="space-y-2">
        {filteredLeads.length === 0 ? (
          <div className="rounded border p-4 text-sm opacity-80">
            Koi matching lead nahi mila.
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <div key={lead.id} className="rounded border p-3">
              {editingId === lead.id ? (
                <div className="grid gap-2">
                  <input
                    className="rounded border bg-white p-2 text-black"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Client Name"
                  />
                  <input
                    className="rounded border bg-white p-2 text-black"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Phone"
                  />
                  <select
                    className="rounded border bg-white p-2 text-black"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Won">Won</option>
                  </select>
                  <input
                    className="rounded border bg-white p-2 text-black"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Note"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(lead.id)}
                      className="rounded bg-white px-3 py-1 text-sm font-medium text-black"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="rounded border px-3 py-1 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold">
                      {lead.name} — {lead.status}
                    </div>
                    <div className="text-sm opacity-80">{lead.phone}</div>
                    {lead.note && <div className="text-sm mt-1">{lead.note}</div>}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      className="rounded border bg-white p-1 text-sm text-black"
                      value={lead.status}
                      onChange={(e) =>
                        handleStatusChange(lead.id, e.target.value as LeadStatus)
                      }
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Won">Won</option>
                    </select>
                    <button
                      className="rounded border px-2 py-1 text-sm"
                      onClick={() => startEditing(lead)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="rounded border px-2 py-1 text-sm"
                      onClick={() => handleDeleteLead(lead.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </main>
  );
}