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

  function handleDeleteLead(id: string) {
    setLeads((prev) => prev.filter((lead) => lead.id !== id));
  }

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Client Lead Portal</h1>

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
        <input
          className="flex-1 rounded border bg-white p-2 text-black placeholder:text-gray-500"
          placeholder="Search name, phone, note..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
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
            <div key={lead.id} className="flex items-start justify-between gap-4 rounded border p-3">
              <div>
                <div className="font-semibold">{lead.name} — {lead.status}</div>
                <div className="text-sm opacity-80">{lead.phone}</div>
                {lead.note && <div className="text-sm mt-1">{lead.note}</div>}
              </div>

              <div className="flex items-center gap-2">
                <select
                  className="rounded border bg-white p-1 text-sm text-black"
                  value={lead.status}
                  onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Won">Won</option>
                </select>
                <button
                  className="rounded border px-2 py-1 text-sm"
                  onClick={() => handleDeleteLead(lead.id)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}