export type GuestTrip = {
  id: string;
  name: string;
  origin: string;
  destination: string;
  currency: string;
  start_date: string;
  end_date: string | null;
  status: "open" | "settled";
  person_count?: number;
};

export type GuestExpense = {
  id: string;
  title: string;
  category: string;
  amount: number;
  currency: string;
  expense_date: string;
  expense_at?: string;
  recorded_at?: string;
  status: "pending" | "cleared";
  trip_id: string;
  cleared_at?: string | null;
  cleared_by?: string | null;
};

export type GuestSettlement = {
  id: string;
  expense_id: string;
  transaction_id: string;
  amount: number;
  currency: string;
  method: string;
  settled_at: string;
  to_contact_id: string;
  contact_recipient: { full_name: string };
  expenses: { title: string };
};

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value));
}

function removeGuestTripData(tripId: string) {
  const expenseIds = new Set(read<GuestExpense>("settletrip-guest-expenses").filter((expense) => expense.trip_id === tripId).map((expense) => expense.id));
  write("settletrip-guest-trips", read<GuestTrip>("settletrip-guest-trips").filter((trip) => trip.id !== tripId));
  write("settletrip-guest-expenses", read<GuestExpense>("settletrip-guest-expenses").filter((expense) => expense.trip_id !== tripId));
  write("settletrip-guest-people", read<GuestPerson>("settletrip-guest-people").filter((person) => person.trip_id !== tripId));
  write("settletrip-guest-settlements", read<GuestSettlement>("settletrip-guest-settlements").filter((settlement) => !expenseIds.has(settlement.expense_id)));
}

export const guestTrips = {
  all: () => read<GuestTrip>("settletrip-guest-trips"),
  add: (value: Omit<GuestTrip, "id" | "status">) => {
    const trip = { ...value, id: crypto.randomUUID(), status: "open" as const };
    write("settletrip-guest-trips", [...read<GuestTrip>("settletrip-guest-trips"), trip]);
    return trip;
  },
  update: (id: string, value: Omit<GuestTrip, "id" | "status">) => {
    const trip = { ...value, id, status: "open" as const };
    write("settletrip-guest-trips", read<GuestTrip>("settletrip-guest-trips").map((item) => item.id === id ? trip : item));
    return trip;
  },
  remove: (id: string) => removeGuestTripData(id),
};

export const guestExpenses = {
  all: () => read<GuestExpense>("settletrip-guest-expenses"),
  add: (value: Omit<GuestExpense, "id" | "status">) => {
    const expense = { ...value, recorded_at: value.recorded_at || new Date().toISOString(), id: crypto.randomUUID(), status: "pending" as const };
    write("settletrip-guest-expenses", [...read<GuestExpense>("settletrip-guest-expenses"), expense]);
    return expense;
  },
  update: (id: string, value: Omit<GuestExpense, "id" | "status">) => {
    const existing = read<GuestExpense>("settletrip-guest-expenses").find((item) => item.id === id);
    const expense = { ...existing, ...value, recorded_at: existing?.recorded_at || value.recorded_at || new Date().toISOString(), id, status: "pending" as const };
    write("settletrip-guest-expenses", read<GuestExpense>("settletrip-guest-expenses").map((item) => item.id === id ? expense : item));
    return expense;
  },
  clear: (id: string) => write("settletrip-guest-expenses", read<GuestExpense>("settletrip-guest-expenses").map((item) => item.id === id ? { ...item, status: "cleared" as const, cleared_at: new Date().toISOString(), cleared_by: "You" } : item)),
  remove: (id: string) => write("settletrip-guest-expenses", read<GuestExpense>("settletrip-guest-expenses").filter((item) => item.id !== id)),
};

export type GuestPerson = {
  id: string;
  full_name: string;
  email: string | null;
  default_currency: string;
  trip_id?: string | null;
};

type GuestPersonInput = Omit<GuestPerson, "id"> & { id?: string };

export const guestPeople = {
  all: () => read<GuestPerson>("settletrip-guest-people"),
  forTrip: (tripId: string) => read<GuestPerson>("settletrip-guest-people").filter((person) => person.trip_id === tripId),
  add: (value: Omit<GuestPerson, "id">) => {
    const person = { ...value, id: crypto.randomUUID() };
    write("settletrip-guest-people", [...read<GuestPerson>("settletrip-guest-people"), person]);
    return person;
  },
  replaceForTrip: (tripId: string, values: GuestPersonInput[]) => {
    const existing = read<GuestPerson>("settletrip-guest-people").filter((person) => person.trip_id !== tripId);
    const people = values
      .filter((person) => person.full_name.trim())
      .map((person) => ({
        ...person,
        id: person.id || crypto.randomUUID(),
        trip_id: tripId,
        email: person.email || null,
        default_currency: person.default_currency || "USD",
      }));
    write("settletrip-guest-people", [...existing, ...people]);
    return people;
  },
  removeForTrip: (tripId: string) => write("settletrip-guest-people", read<GuestPerson>("settletrip-guest-people").filter((person) => person.trip_id !== tripId)),
};

export const guestSettlements = {
  all: () => read<GuestSettlement>("settletrip-guest-settlements"),
  add: (value: Omit<GuestSettlement, "id">) => {
    const settlement = { ...value, id: crypto.randomUUID() };
    write("settletrip-guest-settlements", [...read<GuestSettlement>("settletrip-guest-settlements"), settlement]);
    return settlement;
  },
};
