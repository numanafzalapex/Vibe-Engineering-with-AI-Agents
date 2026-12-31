"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Pencil, Plus, Trash2, UserPlus, Users, X } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { guestPeople, guestTrips } from "@/lib/guest-storage";
import { formatReportDateTime } from "@/lib/date-format";

type Trip = {
  id: string;
  name: string;
  origin: string | null;
  destination: string | null;
  start_date: string;
  end_date: string | null;
  currency: string;
  status: string;
  person_count?: number;
};

type Contact = { id?: string; full_name: string; email: string; phone: string };

const currencies = ["USD", "EUR", "GBP", "PKR", "AED", "SAR", "CAD", "AUD", "INR", "JPY"];

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const blank = {
    name: "",
    origin: "",
    destination: "",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
    currency: "USD",
  };
  const [form, setForm] = useState(blank);
  const [people, setPeople] = useState<Contact[]>([]);

  async function load() {
    try {
      const response = await fetch("/api/trips");
      const payload = await response.json().catch(() => ({}));
      if (response.ok) {
        setTrips(payload.data || []);
        return;
      }
    } catch {
      // Guest mode is intentionally handled by the local fallback below.
    }

    const localPeople = guestPeople.all();
    setTrips(guestTrips.all().map((trip) => ({
      ...trip,
      person_count: localPeople.filter((person) => person.trip_id === trip.id).length,
    })) as Trip[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function edit(trip: Trip) {
    setEditing(trip.id);
    setForm({
      name: trip.name,
      origin: trip.origin || "",
      destination: trip.destination || "",
      start_date: trip.start_date,
      end_date: trip.end_date || "",
      currency: trip.currency,
    });

    try {
      const response = await fetch(`/api/trips/${trip.id}/contacts`);
      const payload = await response.json().catch(() => ({}));
      if (response.ok) {
        setPeople(payload.data || []);
      } else {
        setPeople(guestPeople.forTrip(trip.id).map((person) => ({
          id: person.id,
          full_name: person.full_name,
          email: person.email || "",
          phone: "",
        })));
      }
    } catch {
      setPeople(guestPeople.forTrip(trip.id).map((person) => ({
        id: person.id,
        full_name: person.full_name,
        email: person.email || "",
        phone: "",
      })));
    }
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setEditing(null);
    setForm(blank);
    setPeople([]);
  }

  function addPerson() {
    setPeople((current) => [...current, { full_name: "", email: "", phone: "" }]);
  }

  async function removePerson(index: number) {
    const person = people[index];
    if (person.id && editing) await fetch(`/api/trips/${editing}/contacts?id=${person.id}`, { method: "DELETE" });
    setPeople((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function changePerson(index: number, key: keyof Contact, value: string) {
    setPeople((current) => current.map((person, itemIndex) => itemIndex === index ? { ...person, [key]: value } : person));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/trips", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...form, id: editing } : form),
    });
    const payload = await response.json().catch(() => ({}));

    if (response.status === 401) {
      const savedTrip = editing
        ? guestTrips.update(editing, { ...form, end_date: form.end_date || null })
        : guestTrips.add({ ...form, end_date: form.end_date || null });

      guestPeople.replaceForTrip(savedTrip.id, people.map((person) => ({
        ...person,
        trip_id: savedTrip.id,
        default_currency: form.currency,
      })));
      setMessage({ type: "success", text: "Trip and people saved on this device." });
      close();
      void load();
      return;
    }

    if (!response.ok) {
      setMessage({ type: "error", text: payload.error || "Could not save trip." });
      return;
    }

    const tripId = editing || payload.data?.id;
    for (const person of people) {
      if (person.full_name.trim() && !person.id && tripId) {
        await fetch(`/api/trips/${tripId}/contacts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(person),
        });
      }
    }
    setMessage({ type: "success", text: "Trip and people saved successfully." });
    close();
    void load();
  }

  async function removeTrip(id: string) {
    if (!confirm("Delete this trip and its expenses?")) return;
    const response = await fetch(`/api/trips?id=${id}`, { method: "DELETE" });
    if (response.status === 401) {
      guestTrips.remove(id);
      guestPeople.removeForTrip(id);
    } else if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setMessage({ type: "error", text: payload.error || "Trip could not be deleted." });
      return;
    }
    setMessage({ type: "success", text: "Trip deleted successfully." });
    void load();
  }

  const displayTrips = trips.map((trip) => ({
    ...trip,
    start_date: formatReportDateTime(trip.start_date),
    end_date: trip.end_date ? formatReportDateTime(trip.end_date) : null,
  }));

  return (
    <AppPage title="Trips & cycles" description="Create and manage trips and the people joining them.">
      <div className="toolbar">
        <button className="primary-button" onClick={() => { setEditing(null); setForm(blank); setPeople([]); setOpen(!open); }}>
          <Plus size={17} /> New trip
        </button>
      </div>
      {message.text && <div className={`notice ${message.type}`}>{message.text}</div>}
      {open && (
        <form className="form-card" onSubmit={save}>
          <h2>{editing ? "Edit trip and people" : "Create a trip and add people"}</h2>
          <div className="form-grid">
            <label>Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label>Currency<select value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}>{currencies.map((currency) => <option key={currency}>{currency}</option>)}</select></label>
            <label>Origin<input value={form.origin} onChange={(event) => setForm({ ...form, origin: event.target.value })} /></label>
            <label>Destination<input value={form.destination} onChange={(event) => setForm({ ...form, destination: event.target.value })} /></label>
            <label>Start date<input required type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} /></label>
            <label>End date (optional)<input type="date" value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} /></label>
          </div>
          <div className="inline-people">
            <div className="inline-people-head"><div><strong>People on this trip</strong><small>Add names directly; accounts are not required.</small></div><button type="button" onClick={addPerson}><UserPlus size={15} /> Add person</button></div>
            {people.map((person, index) => <div className="person-input-row" key={person.id || index}><input required placeholder="Full name" value={person.full_name} onChange={(event) => changePerson(index, "full_name", event.target.value)} /><input placeholder="Email (optional)" type="email" value={person.email} onChange={(event) => changePerson(index, "email", event.target.value)} /><button type="button" onClick={() => void removePerson(index)}><X size={15} /></button></div>)}
          </div>
          <div className="form-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">Save trip and people</button></div>
        </form>
      )}
      <div className="record-grid">
        {displayTrips.map((trip) => <article className="record-card" key={trip.id}>
          <div className="record-icon"><MapPin size={19} /></div><span className="status open">{trip.status}</span><h2>{trip.name}</h2>
          <p>{trip.origin || "Flexible start"} {trip.destination ? `→ ${trip.destination}` : ""}</p>
          <small><CalendarDays size={14} /> {trip.start_date} – {trip.end_date || "Open-ended"} · {trip.currency}</small>
          <div className="trip-person-count"><Users size={14} /> {trip.person_count || 0} {(trip.person_count || 0) === 1 ? "person" : "people"}</div>
          <div className="record-actions"><button onClick={() => void edit(trips.find((sourceTrip) => sourceTrip.id === trip.id) || trip)}><Pencil size={14} /> Manage people / Edit</button><button onClick={() => void removeTrip(trip.id)}><Trash2 size={14} /> Delete</button></div>
        </article>)}
      </div>
    </AppPage>
  );
}
