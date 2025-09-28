import React, { useEffect, useMemo, useState } from "react";
import "./admin.css";

const API_BASE = import.meta.env.VITE_API_BASE || "";

const fmtDT = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d)) return "—";
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fmtPrice = (n) => (typeof n === "number" ? `${n.toFixed(0)} kr` : "—");

export default function Admin() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    // UI-state
    const [q, setQ] = useState("");
    const [status, setStatus] = useState("ALL"); // ALL | AVAILABLE | BOOKED | CANCELLED

    // sortering via header-klick (utan ikoner)
    const [sortKey, setSortKey] = useState("departureTime");
    const [sortDir, setSortDir] = useState("asc"); // 'asc' | 'desc'

    // pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // inline-book form per rad
    const [openBookForId, setOpenBookForId] = useState(null);
    const [formName, setFormName] = useState("");
    const [formEmail, setFormEmail] = useState("");

    async function load() {
        setLoading(true);
        setErr(null);
        try {
            const res = await fetch(`${API_BASE}/api/flights`);
            if (!res.ok) throw new Error(`GET /api/flights ${res.status}`);
            const data = await res.json();
            setRows(Array.isArray(data) ? data : []);
        } catch (e) {
            setErr("Kunde inte hämta data.");
            console.error(e);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => { load(); }, []);

    const onHeaderClick = (key) => {
        if (sortKey === key) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
        setPage(1);
    };

    const processed = useMemo(() => {
        let list = [...rows];

        const term = q.trim().toLowerCase();
        if (term) {
            list = list.filter((r) =>
                [r.destination, r.origin, r.flightNumber, r.passengerName, r.passengerEmail]
                    .filter(Boolean)
                    .some((v) => String(v).toLowerCase().includes(term))
            );
        }

        if (status !== "ALL") {
            list = list.filter((r) => String(r.status || "").toUpperCase() === status);
        }

        const asTime = (v) => (v ? new Date(v).getTime() : 0);
        const asNum  = (v) => (typeof v === "number" ? v : Number.NEGATIVE_INFINITY);
        const asStr  = (v) => (v == null ? "" : String(v).toLowerCase());
        const dir = sortDir === "asc" ? 1 : -1;

        list.sort((a, b) => {
            switch (sortKey) {
                case "id":             return dir * (asNum(a.id) - asNum(b.id));
                case "flightNumber":   return dir * asStr(a.flightNumber).localeCompare(asStr(b.flightNumber));
                case "origin":         return dir * asStr(a.origin).localeCompare(asStr(b.origin));
                case "destination":    return dir * asStr(a.destination).localeCompare(asStr(b.destination));
                case "departureTime":  return dir * (asTime(a.departureTime) - asTime(b.departureTime));
                case "arrivalTime":    return dir * (asTime(a.arrivalTime) - asTime(b.arrivalTime));
                case "price":          return dir * (asNum(a.price) - asNum(b.price));
                case "status":         return dir * asStr(a.status).localeCompare(asStr(b.status));
                case "passengerName":  return dir * asStr(a.passengerName).localeCompare(asStr(b.passengerName));
                case "passengerEmail": return dir * asStr(a.passengerEmail).localeCompare(asStr(b.passengerEmail));
                default:               return 0;
            }
        });

        return list;
    }, [rows, q, status, sortKey, sortDir]);

    const total = processed.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const pageSafe = Math.min(page, totalPages);
    const slice = processed.slice((pageSafe - 1) * pageSize, pageSafe * pageSize);

    async function handleBook(id) {
        if (!formName.trim() || !formEmail.trim()) {
            alert("Fyll i namn och e-post.");
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/api/flights/${id}/book`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ passengerName: formName, passengerEmail: formEmail }),
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Book failed: ${res.status} ${txt}`);
            }
            setOpenBookForId(null);
            setFormName("");
            setFormEmail("");
            await load();
        } catch (e) {
            console.error(e);
            alert("Bokning misslyckades. Se konsolen för detaljer.");
        }
    }

    async function handleCancelByEmail(email) {
        if (!email) {
            alert("Saknar e-post att avboka på.");
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/api/flights/cancel?email=${encodeURIComponent(email)}`, {
                method: "POST",
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Cancel failed: ${res.status} ${txt}`);
            }
            await load();
        } catch (e) {
            console.error(e);
            alert("Avbokning misslyckades. Se konsolen för detaljer.");
        }
    }

    return (
        <div className="admin-wrap">
            <div className="admin-toolbar">
                <div className="left">
                    <h1>Admin</h1>
                    <div className="meta">{total} poster</div>
                </div>

                <div className="right">
                    <input
                        className="txt"
                        placeholder="Sök (destination, flight, namn, e-post)…"
                        value={q}
                        onChange={(e) => { setQ(e.target.value); setPage(1); }}
                    />

                    <select
                        className="sel"
                        value={status}
                        onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                        title="Filtrera på status"
                    >
                        <option value="ALL">Alla status</option>
                        <option value="AVAILABLE">Available</option>
                        <option value="BOOKED">Booked</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>

                    <select
                        className="sel"
                        value={pageSize}
                        onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                        title="Rader per sida"
                    >
                        {[10, 20, 50].map(n => <option key={n} value={n}>{n}/sida</option>)}
                    </select>
                </div>
            </div>

            {loading && <div className="admin-loading">Laddar…</div>}
            {err && <div className="admin-error">{err}</div>}

            {!loading && !err && (
                <>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                            <tr>
                                <th className="sortable" onClick={() => onHeaderClick("id")}>ID</th>
                                <th className="sortable" onClick={() => onHeaderClick("flightNumber")}>Flight</th>
                                <th className="sortable" onClick={() => onHeaderClick("origin")}>Från</th>
                                <th className="sortable" onClick={() => onHeaderClick("destination")}>Till</th>
                                <th className="sortable" onClick={() => onHeaderClick("departureTime")}>Avgång</th>
                                <th className="sortable" onClick={() => onHeaderClick("arrivalTime")}>Ankomst</th>
                                <th className="sortable" onClick={() => onHeaderClick("price")}>Pris</th>
                                <th className="sortable" onClick={() => onHeaderClick("status")}>Status</th>
                                <th className="sortable" onClick={() => onHeaderClick("passengerName")}>Passagerare</th>
                                <th className="sortable" onClick={() => onHeaderClick("passengerEmail")}>E-post</th>
                                <th>Åtgärder</th>
                            </tr>
                            </thead>
                            <tbody>
                            {slice.map(row => {
                                const isAvailable = String(row.status || "").toUpperCase() === "AVAILABLE";
                                return (
                                    <React.Fragment key={row.id}>
                                        <tr>
                                            <td>{row.id}</td>
                                            <td><div className="mono">#{row.flightNumber || "—"}</div></td>
                                            <td>{row.origin || "—"}</td>
                                            <td>{row.destination || "—"}</td>
                                            <td>{fmtDT(row.departureTime)}</td>
                                            <td>{fmtDT(row.arrivalTime)}</td>
                                            <td>{fmtPrice(row.price)}</td>
                                            <td>
                          <span className={`pill ${isAvailable ? "green" : "red"}`}>
                            {row.status || "—"}
                          </span>
                                            </td>
                                            <td>{row.passengerName || "—"}</td>
                                            <td>{row.passengerEmail || "—"}</td>
                                            <td className="actions">
                                                {isAvailable ? (
                                                    <button
                                                        className="btn solid green"
                                                        onClick={() => {
                                                            setOpenBookForId(openBookForId === row.id ? null : row.id);
                                                            setFormName(row.passengerName || "");
                                                            setFormEmail(row.passengerEmail || "");
                                                        }}
                                                    >
                                                        Boka
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn outline red"
                                                        onClick={() => handleCancelByEmail(row.passengerEmail)}
                                                        disabled={!row.passengerEmail}
                                                        title={!row.passengerEmail ? "Saknar e-post" : "Avboka på e-post"}
                                                    >
                                                        Avboka
                                                    </button>
                                                )}
                                            </td>
                                        </tr>

                                        {openBookForId === row.id && (
                                            <tr className="book-row">
                                                <td colSpan={11}>
                                                    <div className="book-inline">
                                                        <input
                                                            className="txt"
                                                            placeholder="Passagerarnamn"
                                                            value={formName}
                                                            onChange={(e) => setFormName(e.target.value)}
                                                        />
                                                        <input
                                                            className="txt"
                                                            placeholder="E-post"
                                                            value={formEmail}
                                                            onChange={(e) => setFormEmail(e.target.value)}
                                                        />
                                                        <div className="gap" />
                                                        <button className="btn solid green" onClick={() => handleBook(row.id)}>
                                                            Bekräfta bokning
                                                        </button>
                                                        <button className="btn ghost" onClick={() => setOpenBookForId(null)}>
                                                            Avbryt
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}

                            {slice.length === 0 && (
                                <tr>
                                    <td colSpan={11} className="muted">Inget att visa…</td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>

                    <div className="admin-pager">
                        <button
                            className="btn ghost"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={pageSafe <= 1}
                        >
                            ← Föregående
                        </button>
                        <span className="pageinfo">{pageSafe} / {totalPages}</span>
                        <button
                            className="btn ghost"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={pageSafe >= totalPages}
                        >
                            Nästa →
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
