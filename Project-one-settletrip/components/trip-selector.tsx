"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { guestTrips } from "@/lib/guest-storage";

type Trip = { id: string; name: string; currency: string };

export function TripSelector() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch("/api/trips").then(async (response) => {
      const result = await response.json().catch(() => ({}));
      const list: Trip[] = response.ok ? result.data || [] : (guestTrips.all() as Trip[]);
      setTrips(list);
      const saved = localStorage.getItem("settletrip-selected-trip") || "";
      setSelected(list.some((trip) => trip.id === saved) ? saved : list[0]?.id || "");
    }).catch(() => {
      const list = guestTrips.all() as Trip[];
      setTrips(list);
      const saved = localStorage.getItem("settletrip-selected-trip") || "";
      setSelected(list.some((trip) => trip.id === saved) ? saved : list[0]?.id || "");
    });
  }, []);

  function choose(id: string) {
    setSelected(id);
    localStorage.setItem("settletrip-selected-trip", id);
    document.cookie = `settletrip-selected-trip=${id};path=/;max-age=31536000`;
    const url = new URL(location.href);
    if (id) url.searchParams.set("trip_id", id);
    else url.searchParams.delete("trip_id");
    location.assign(url.toString());
  }

  return <div className="trip-selector-bar"><span>Trip</span><select value={selected} onChange={(event) => choose(event.target.value)}><option value="">All trips</option>{trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.name} · {trip.currency}</option>)}</select><Link href="/trips"><Plus size={14} />New trip</Link></div>;
}
