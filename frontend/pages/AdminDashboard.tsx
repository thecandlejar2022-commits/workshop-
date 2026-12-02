import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Check,
  Clock3,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import logoUrl from "@assets/candle-jar-logo.jpg";
import {
  type AdminRegistrationRecord,
  type RegistrationStatus,
  type VenueRecord,
  addVenue,
  adminLogout,
  addVenueTimeSlot,
  deleteRegistration,
  deleteVenue,
  getDashboardData,
  updateRegistration,
  updateRegistrationStatus,
  updateVenue,
} from "@backend";
import { Button } from "@/components/ui/button";
import { money, prettyDate, todayIso, workshop } from "@/lib/workshop";

type AdminDashboardProps = {
  initialRegistrations: AdminRegistrationRecord[];
  initialVenues: VenueRecord[];
  workshopFee: number;
};

function withErrorToast<A extends unknown[]>(fn: (...args: A) => Promise<void>) {
  return (...args: A) => {
    void fn(...args).catch((error: unknown) => {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again.",
      );
    });
  };
}

type PortalTab = "overview" | "registrations" | "venues";

const presetSlotOptions = [
  "10:00 AM – 12:30 PM",
  "11:00 AM – 1:30 PM",
  "2:30 PM – 5:00 PM",
  "4:30 PM – 7:00 PM",
  "6:00 PM – 8:30 PM",
];

export function AdminDashboard({
  initialRegistrations,
  initialVenues,
  workshopFee,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<PortalTab>("overview");
  const [registrations, setRegistrations] =
    useState<AdminRegistrationRecord[]>(initialRegistrations);
  const [venues, setVenues] = useState<VenueRecord[]>(initialVenues);
  const [query, setQuery] = useState("");
  const [venueFilter, setVenueFilter] = useState("all");
  const [newSlotVenue, setNewSlotVenue] = useState(initialVenues[0]?.id ?? "");
  const [newSlotText, setNewSlotText] = useState("");
  const [venueModalOpen, setVenueModalOpen] = useState(false);
  const [editingVenueId, setEditingVenueId] = useState<string | null>(null);
  const [venueFormName, setVenueFormName] = useState("");
  const [venueFormLocation, setVenueFormLocation] = useState("");
  const [venueFormDate, setVenueFormDate] = useState(workshop.date);
  const [venueFormAmount, setVenueFormAmount] = useState(String(workshopFee));
  const [venueFormSlots, setVenueFormSlots] = useState<string[]>([presetSlotOptions[0]!]);
  const [venueCustomSlot, setVenueCustomSlot] = useState("");
  const [editingRegId, setEditingRegId] = useState<string | null>(null);
  const [editRegForm, setEditRegForm] = useState({
    name: "",
    contact: "",
    email: "",
    venue: "",
    timeSlot: "",
  });
  const [busy, setBusy] = useState(false);
  const todayIsoDate = todayIso();

  const filtered = registrations.filter((item) => {
    const matchesVenue = venueFilter === "all" || item.venue === venueFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.contact.includes(q) ||
      item.id.toLowerCase().includes(q);
    return matchesVenue && matchesQuery;
  });

  const confirmedCount = registrations.filter((r) => r.status === "confirmed").length;
  const pendingCount = registrations.filter((r) => r.status === "demo-pending").length;
  const totalSlots = venues.reduce((sum, v) => sum + v.slots.length, 0);

  const refresh = withErrorToast(async () => {
    setBusy(true);
    try {
      const fresh = await getDashboardData();
      setRegistrations(fresh.registrations);
      setVenues(fresh.venues);
      toast.success("Portal synced with server.");
    } finally {
      setBusy(false);
    }
  });

  const handleLogout = withErrorToast(async () => {
    await adminLogout();
    await router.invalidate();
  });

  const handleStatus = withErrorToast(async (id: string, status: RegistrationStatus) => {
    const updated = await updateRegistrationStatus({ data: { id, status } });
    setRegistrations(updated);
    toast.success(`Registration ${id} marked as ${status}.`);
  });

  const handleDelete = withErrorToast(async (id: string) => {
    const updated = await deleteRegistration({ data: { id } });
    setRegistrations(updated);
    toast.info(`Removed registration ${id}.`);
  });

  const handleAddSlot = withErrorToast(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newSlotText.trim() || !newSlotVenue) {
      toast.error("Choose a venue and enter a time slot.");
      return;
    }
    const updated = await addVenueTimeSlot({ data: { venueId: newSlotVenue, slot: newSlotText } });
    setVenues(updated);
    setNewSlotText("");
    toast.success("Added new time slot.");
  });

  function openAddVenueModal() {
    setEditingVenueId(null);
    setVenueFormName("");
    setVenueFormLocation("");
    setVenueFormDate(workshop.date);
    setVenueFormAmount(String(workshopFee));
    setVenueFormSlots([presetSlotOptions[0]!]);
    setVenueCustomSlot("");
    setVenueModalOpen(true);
  }

  function startEditVenue(venue: VenueRecord) {
    setEditingVenueId(venue.id);
    setVenueFormName(venue.name);
    setVenueFormLocation(venue.location || "");
    setVenueFormDate(venue.date || workshop.date);
    setVenueFormAmount(String(venue.amount || workshopFee));
    setVenueFormSlots([...venue.slots]);
    setVenueCustomSlot("");
    setVenueModalOpen(true);
  }

  function toggleVenueModalSlot(slot: string) {
    setVenueFormSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  }

  const handleSaveVenueModal = withErrorToast(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const combinedSlots = [
      ...venueFormSlots,
      ...(venueCustomSlot.trim() ? [venueCustomSlot.trim()] : []),
    ];
    const parsedAmount = Number(venueFormAmount);
    if (!venueFormDate.trim()) {
      toast.error("Please select a date.");
      return;
    }
    if (venueFormDate < todayIsoDate) {
      toast.error("Past dates cannot be selected.");
      return;
    }
    if (!venueFormLocation.trim()) {
      toast.error("Please enter a location.");
      return;
    }
    if (!venueFormName.trim()) {
      toast.error("Please enter a venue name.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    if (combinedSlots.length === 0) {
      toast.error("Please select or enter at least one time slot.");
      return;
    }

    if (editingVenueId) {
      const res = await updateVenue({
        data: {
          id: editingVenueId,
          name: venueFormName,
          location: venueFormLocation,
          date: venueFormDate,
          amount: parsedAmount,
          slots: combinedSlots,
        },
      });
      setVenues(res.venues);
      setRegistrations(res.registrations);
      toast.success("Venue updated.");
    } else {
      const updated = await addVenue({
        data: {
          name: venueFormName,
          location: venueFormLocation,
          date: venueFormDate,
          amount: parsedAmount,
          slots: combinedSlots,
        },
      });
      setVenues(updated);
      if (!newSlotVenue && updated[0]) setNewSlotVenue(updated[0].id);
      toast.success("New venue added.");
    }
    setVenueModalOpen(false);
  });

  const handleDeleteVenue = withErrorToast(async (id: string) => {
    const updated = await deleteVenue({ data: { id } });
    setVenues(updated);
    if (editingVenueId === id) setEditingVenueId(null);
    toast.info("Venue removed.");
  });

  function startEditReg(item: AdminRegistrationRecord) {
    setEditingRegId(item.id);
    setEditRegForm({
      name: item.name,
      contact: item.contact,
      email: item.email,
      venue: item.venue,
      timeSlot: item.timeSlot,
    });
  }

  const handleSaveRegEdit = withErrorToast(async (id: string) => {
    if (!editRegForm.name.trim() || !editRegForm.contact.trim() || !editRegForm.email.trim()) {
      toast.error("Name, contact, and email are required.");
      return;
    }
    const updated = await updateRegistration({ data: { id, ...editRegForm } });
    setRegistrations(updated);
    setEditingRegId(null);
    toast.success(`Updated registration ${id}.`);
  });

  const navItems: { id: PortalTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "registrations", label: "Registrations", icon: CalendarCheck },
    { id: "venues", label: "Venues & Slots", icon: MapPin },
  ];

  const tabTitles: Record<PortalTab, string> = {
    overview: "Dashboard Overview",
    registrations: "Workshop Registrations",
    venues: "Venues & Time Slots",
  };

  return (
    <div className="portal-shell">
      <aside className="portal-sidebar" aria-label="Admin Portal navigation">
        <div className="portal-brand">
          <div className="portal-brand-logo">
            <img src={logoUrl} alt="THE CANDLE JAR" />
          </div>
          <div>
            <strong>THE CANDLE JAR</strong>
            <span>Admin Portal</span>
          </div>
        </div>

        <nav className="portal-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`portal-nav-item ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
              {id === "registrations" && registrations.length > 0 && (
                <em className="portal-nav-count">{registrations.length}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="portal-sidebar-foot">
          <div className="portal-fee-box">
            <span>Session Fee</span>
            <strong>{money(workshopFee)} / seat</strong>
          </div>
          <Button variant="ivory" size="sm" className="w-full rounded-full" asChild>
            <Link to="/">
              <ArrowLeft size={14} /> Back to Website
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full rounded-full text-white"
            onClick={handleLogout}
          >
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </aside>

      <div className="portal-workspace">
        <header className="portal-topbar">
          <div>
            <h1>{tabTitles[tab]}</h1>
            <p>Studio operations, registrations &amp; slot scheduling</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ivory"
              size="sm"
              className="rounded-full"
              onClick={refresh}
              disabled={busy}
            >
              <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> Refresh
            </Button>
          </div>
        </header>

        <div className="portal-content">
          {tab === "overview" && (
            <div className="admin-kpi-grid">
              <div className="admin-kpi-card">
                <span>TOTAL REGISTRATIONS</span>
                <strong>{registrations.length}</strong>
              </div>
              <div className="admin-kpi-card">
                <span>DEMO PENDING</span>
                <strong>{pendingCount}</strong>
              </div>
              <div className="admin-kpi-card">
                <span>CONFIRMED</span>
                <strong>{confirmedCount}</strong>
              </div>
              <div className="admin-kpi-card">
                <span>VENUES &amp; SLOTS</span>
                <strong>
                  {venues.length} · {totalSlots} slots
                </strong>
              </div>
            </div>
          )}

          {(tab === "overview" || tab === "registrations") && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Registrations ({filtered.length})</h2>
                <div className="admin-filters">
                  <div className="admin-search">
                    <Search size={14} />
                    <input
                      type="search"
                      placeholder="Search name, email, contact, ID…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select
                    value={venueFilter}
                    onChange={(e) => setVenueFilter(e.target.value)}
                    aria-label="Filter by venue"
                  >
                    <option value="all">All Venues</option>
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Participant</th>
                      <th>Contact &amp; Email</th>
                      <th>Venue</th>
                      <th>Time Slot</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-muted-foreground">
                          No registrations yet. New submissions from the workshop form will appear
                          here.
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item) => {
                        const isEditing = editingRegId === item.id;
                        const regVenue = venues.find((v) => v.id === editRegForm.venue);
                        return (
                          <tr key={item.id}>
                            <td className="font-mono text-xs">{item.id}</td>
                            <td>
                              {isEditing ? (
                                <input
                                  type="text"
                                  className="admin-inline-input"
                                  value={editRegForm.name}
                                  onChange={(e) =>
                                    setEditRegForm((p) => ({ ...p, name: e.target.value }))
                                  }
                                />
                              ) : (
                                <strong>{item.name}</strong>
                              )}
                            </td>
                            <td>
                              {isEditing ? (
                                <div className="flex flex-col gap-1">
                                  <input
                                    type="tel"
                                    className="admin-inline-input"
                                    value={editRegForm.contact}
                                    onChange={(e) =>
                                      setEditRegForm((p) => ({ ...p, contact: e.target.value }))
                                    }
                                  />
                                  <input
                                    type="email"
                                    className="admin-inline-input"
                                    value={editRegForm.email}
                                    onChange={(e) =>
                                      setEditRegForm((p) => ({ ...p, email: e.target.value }))
                                    }
                                  />
                                </div>
                              ) : (
                                <>
                                  <div>{item.contact}</div>
                                  <div className="text-xs text-muted-foreground">{item.email}</div>
                                </>
                              )}
                            </td>
                            <td>
                              {isEditing ? (
                                <select
                                  className="admin-inline-input"
                                  value={editRegForm.venue}
                                  onChange={(e) => {
                                    const nextVenue = venues.find((v) => v.id === e.target.value);
                                    setEditRegForm((p) => ({
                                      ...p,
                                      venue: e.target.value,
                                      timeSlot: nextVenue?.slots[0] ?? "",
                                    }));
                                  }}
                                >
                                  {venues.map((v) => (
                                    <option key={v.id} value={v.id}>
                                      {v.name}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                item.venueName
                              )}
                            </td>
                            <td>
                              {isEditing ? (
                                <select
                                  className="admin-inline-input"
                                  value={editRegForm.timeSlot}
                                  onChange={(e) =>
                                    setEditRegForm((p) => ({ ...p, timeSlot: e.target.value }))
                                  }
                                >
                                  {(regVenue?.slots ?? [editRegForm.timeSlot]).map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs">
                                  <Clock3 size={12} /> {item.timeSlot}
                                </span>
                              )}
                            </td>
                            <td>
                              <span className={`status-badge ${item.status}`}>{item.status}</span>
                            </td>
                            <td>
                              <div className="flex items-center gap-1">
                                {isEditing ? (
                                  <>
                                    <Button
                                      variant="botanical"
                                      size="icon"
                                      title="Save"
                                      aria-label={`Save ${item.name}`}
                                      onClick={() => handleSaveRegEdit(item.id)}
                                    >
                                      <Check size={14} />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      title="Cancel edit"
                                      aria-label="Cancel edit"
                                      onClick={() => setEditingRegId(null)}
                                    >
                                      <X size={14} />
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button
                                      variant="ivory"
                                      size="icon"
                                      title="Edit"
                                      aria-label={`Edit ${item.name}`}
                                      onClick={() => startEditReg(item)}
                                    >
                                      <Pencil size={13} />
                                    </Button>
                                    {item.status !== "confirmed" && (
                                      <Button
                                        variant="botanical"
                                        size="icon"
                                        title="Confirm"
                                        aria-label={`Confirm ${item.name}`}
                                        onClick={() => handleStatus(item.id, "confirmed")}
                                      >
                                        <Check size={14} />
                                      </Button>
                                    )}
                                    {item.status !== "cancelled" && (
                                      <Button
                                        variant="ivory"
                                        size="icon"
                                        title="Cancel"
                                        aria-label={`Cancel ${item.name}`}
                                        onClick={() => handleStatus(item.id, "cancelled")}
                                      >
                                        <X size={14} />
                                      </Button>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      title="Delete"
                                      aria-label={`Delete ${item.name}`}
                                      onClick={() => handleDelete(item.id)}
                                    >
                                      <Trash2 size={14} />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(tab === "overview" || tab === "venues") && (
            <div className={`admin-panel ${tab === "overview" ? "mt-6" : ""}`}>
              <div className="admin-panel-head">
                <h2>
                  <Users size={18} className="inline mr-2" />
                  Venues &amp; Time Slots
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {venues.length > 0 && (
                    <form className="admin-slot-form" onSubmit={handleAddSlot}>
                      <select
                        value={newSlotVenue}
                        onChange={(e) => setNewSlotVenue(e.target.value)}
                        aria-label="Select venue"
                      >
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Add slot (e.g. 6:00 PM – 8:30 PM)"
                        value={newSlotText}
                        onChange={(e) => setNewSlotText(e.target.value)}
                      />
                      <Button type="submit" variant="ivory" size="sm" className="rounded-full">
                        <Plus size={14} /> Add Slot
                      </Button>
                    </form>
                  )}
                  <Button
                    type="button"
                    variant="candle"
                    size="sm"
                    className="rounded-full"
                    onClick={openAddVenueModal}
                  >
                    <Plus size={14} /> Add Venue
                  </Button>
                </div>
              </div>

              {venues.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">
                  No venues added yet. Click <strong>+ Add Venue</strong> above to add a date,
                  location, venue, amount, and time slots.
                </p>
              ) : (
                <div className="admin-venues-grid">
                  {venues.map((v) => (
                    <div className="admin-venue-card" key={v.id}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3>
                            <MapPin size={15} /> {v.name}
                          </h3>
                          <div className="admin-venue-meta">
                            {v.location && <span>{v.location}</span>}
                            {v.date && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={11} /> {prettyDate(v.date)}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                              <IndianRupee size={11} /> {money(v.amount || workshopFee)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ivory"
                            size="icon"
                            title="Edit venue"
                            aria-label={`Edit ${v.name}`}
                            onClick={() => startEditVenue(v)}
                          >
                            <Pencil size={13} />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Delete venue"
                            aria-label={`Delete ${v.name}`}
                            onClick={() => handleDeleteVenue(v.id)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </div>
                      <div className="slot-options mt-3">
                        {v.slots.map((slot) => (
                          <span className="slot-chip" key={slot}>
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {venueModalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="venue-modal-title"
          onClick={() => setVenueModalOpen(false)}
        >
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <h2 id="venue-modal-title">{editingVenueId ? "Edit Venue" : "Add New Venue"}</h2>
                <p>Set date, location, venue name, workshop amount, and time slots.</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close modal"
                onClick={() => setVenueModalOpen(false)}
              >
                <X size={16} />
              </Button>
            </div>

            <form onSubmit={handleSaveVenueModal}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="modal-venue-date">Date *</label>
                  <input
                    id="modal-venue-date"
                    type="date"
                    min={todayIsoDate}
                    value={venueFormDate}
                    onChange={(e) => setVenueFormDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="modal-venue-location">Location *</label>
                  <input
                    id="modal-venue-location"
                    type="text"
                    placeholder="e.g. Hyderabad"
                    value={venueFormLocation}
                    onChange={(e) => setVenueFormLocation(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="modal-venue-name">Venue *</label>
                  <input
                    id="modal-venue-name"
                    type="text"
                    placeholder="e.g. Jubilee Hills Studio"
                    value={venueFormName}
                    onChange={(e) => setVenueFormName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="modal-venue-amount">Amount (₹) *</label>
                  <input
                    id="modal-venue-amount"
                    type="number"
                    min={1}
                    placeholder="1499"
                    value={venueFormAmount}
                    onChange={(e) => setVenueFormAmount(e.target.value)}
                  />
                </div>
                <div className="field wide">
                  <label>Time Slots *</label>
                  <div className="slot-options">
                    {Array.from(new Set([...presetSlotOptions, ...venueFormSlots])).map((slot) => {
                      const active = venueFormSlots.includes(slot);
                      return (
                        <Button
                          key={slot}
                          type="button"
                          size="sm"
                          variant={active ? "botanical" : "ivory"}
                          className="rounded-full"
                          aria-pressed={active}
                          onClick={() => toggleVenueModalSlot(slot)}
                        >
                          {active && <Check size={13} />}
                          {slot}
                        </Button>
                      );
                    })}
                  </div>
                </div>
                <div className="field wide">
                  <label htmlFor="modal-custom-slot">Custom Time Slot (optional)</label>
                  <input
                    id="modal-custom-slot"
                    type="text"
                    placeholder="e.g. 5:30 PM – 8:00 PM"
                    value={venueCustomSlot}
                    onChange={(e) => setVenueCustomSlot(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="editorial"
                  className="rounded-full"
                  onClick={() => setVenueModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="candle" size="editorial" className="rounded-full">
                  <Check size={15} /> {editingVenueId ? "Update Venue" : "Save Venue"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
