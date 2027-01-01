"use client";

import { useEffect, useMemo, useState } from "react";
import { initialLeads, Lead, LeadStatus } from "@/data/leads";

const STORAGE_KEY = "client_portal_leads_v1";

const STATUS_BADGE: Record<LeadStatus, string> = {
  New: "border-sky-500/30 bg-sky-500/15 text-sky-300",
  Contacted: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  Won: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
};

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
      // Corrupt JSON par app crash na ho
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
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Client Lead Portal
          </h1>
          <p className="text-sm text-zinc-400">
            Track prospects, follow-up notes, and deal stages in one place.
          </p>
        </header>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Lead summary">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="text-2xl font-bold text-white">{stats.total}</div>
            <div className="mt-1 text-xs text-zinc-400">Total Leads</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="text-2xl font-bold text-sky-300">{stats.newCount}</div>
            <div className="mt-1 text-xs text-zinc-400">New</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="text-2xl font-bold text-amber-300">{stats.contactedCount}</div>
            <div className="mt-1 text-xs text-zinc-400">Contacted</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="text-2xl font-bold text-emerald-300">{stats.wonCount}</div>
            <div className="mt-1 text-xs text-zinc-400">Won</div>
          </div>
        </section>

        <form
          onSubmit={handleAddLead}
          className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:grid-cols-2"
        >
          <input
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            placeholder="Client Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-zinc-400 focus:outline-none"
            value={status}
            onChange={(e) => setStatus(e.target.value as LeadStatus)}
          >
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Won">Won</option>
          </select>
          <input
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            placeholder="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 sm:col-span-2"
            type="submit"
          >
            Add Lead
          </button>
        </form>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 gap-2">
            <input
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
              placeholder="Search name, phone, note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-800"
              >
                Clear
              </button>
            )}
          </div>
          <select
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-zinc-400 focus:outline-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | LeadStatus)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Won">Won</option>
          </select>
        </div>

        <div className="space-y-3">
          {filteredLeads.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-center text-sm text-zinc-400">
              Koi matching lead nahi mila.
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition hover:border-zinc-700"
              >
                {editingId === lead.id ? (
                  <div className="grid gap-2.5">
                    <input
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Client Name"
                    />
                    <input
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="Phone"
                    />
                    <select
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Won">Won</option>
                    </select>
                    <input
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Note"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(lead.id)}
                        className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white">{lead.name}</span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[lead.status]}`}
                        >
                          {lead.status}
                        </span>
                      </div>
                      <div className="text-sm text-zinc-400">{lead.phone}</div>
                      {lead.note && <div className="text-sm text-zinc-300">{lead.note}</div>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-sm text-white"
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
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800"
                        onClick={() => startEditing(lead)}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-sm text-rose-300 transition hover:bg-rose-500/20"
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
    </div>
  );
}