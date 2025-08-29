import React, { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import filter from '../../assets/filter.png';
import settle from '../../assets/settle now.png';
import form from '../../assets/form.png';
import formgreen from '../../assets/formgreen.png'
import "jspdf-autotable";
import {
  Search,
  Filter,
  ChevronDown,
  X,
  Download,
  Clock,
  ArrowLeft,
  ArrowRight,
  Eye,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { getTransactionHistory } from "../../interceptor/interceptor.jsx";

/* ---------- UI helpers ---------- */
const formatDate = (iso) => {
  if (!iso) return "N/A";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amt) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(parseFloat(amt || 0));

const StatusBadge = ({ value }) => {
  const s = (value || "").toLowerCase();
  const style =
    s === "success"
      ? "bg-green-100 text-green-700 border-green-200"
      : s === "failed"
      ? "bg-red-100 text-red-700 border-red-200"
      : "bg-white text-yellow-600 border-yellow-500";
  const label = s ? s[0].toUpperCase() + s.slice(1) : "Unknown";
  return (
    <span className={`px-3 py-1 text-lg  border ${style}`}>
      {label}
    </span>
  );
};

/* ---------- Component ---------- */
export default function SettlementHistory() {
  // server paging
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  // data
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  // modal
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [settled, setSettled] = useState(false);

  /* ----- Fetch page ----- */
  const fetchPage = async (page = 0) => {
    try {
      setLoading(true);
      setErr("");
      const res = await getTransactionHistory(page, 111); // <- keep your service id
      const body = res?.data;
      setRows(body?.data || []);
      setTotalPages(body?.totalPages || 1);
      setTotalItems(body?.totalElements || (body?.data || []).length);
    } catch (e) {
      setErr("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPage(currentPage);
    // reset modal state when page changes
    setSettled(false);
  }, [currentPage]);

  /* ----- Combined filter (AND) ----- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((t) => {
      const statusMatch =
        statusFilter === "All" ||
        (t.status || "").toLowerCase() === statusFilter.toLowerCase();

      const searchMatch =
        q === "" ||
        [
          t.service_ref_id?.toLowerCase(),
          t.amount?.toString(),
          t.wallet?.name?.toLowerCase(),
          t.status?.toLowerCase(),
          t.transaction_id?.toLowerCase(),
        ].some((f) => f?.includes(q));

      return statusMatch && searchMatch;
    });
  }, [rows, search, statusFilter]);

  /* ----- Active filter chips ----- */
  const hasActiveFilters = statusFilter !== "All" || search.trim() !== "";

  /* ----- Clear one/all filters ----- */
  const clearStatus = () => setStatusFilter("All");
  const clearSearch = () => setSearch("");
  const clearAllFilters = () => {
    setStatusFilter("All");
    setSearch("");
  };

  /* ----- Pagination helpers ----- */
  const go = (p) => {
    if (p >= 0 && p < totalPages) setCurrentPage(p);
  };
  const pageNumbers = useMemo(() => {
    const max = 5;
    const arr = [];
    if (totalPages <= max) {
      for (let i = 0; i < totalPages; i++) arr.push(i);
      return arr;
    }
    arr.push(0);
    let s = Math.max(1, currentPage - 1);
    let e = Math.min(totalPages - 2, currentPage + 1);
    if (currentPage <= 2) e = 3;
    if (currentPage >= totalPages - 3) s = totalPages - 4;
    if (s > 1) arr.push("...");
    for (let i = s; i <= e; i++) arr.push(i);
    if (e < totalPages - 2) arr.push("...");
    arr.push(totalPages - 1);
    return arr;
  }, [currentPage, totalPages]);

  /* ----- PDF download (current page + filtered only) ----- */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Settlement History (Current Page)", 14, 16);

    const table = filtered.map((t) => [
      t.service_ref_id || "-",
      formatDate(t.created_date),
      t.wallet?.name || "-",
      formatCurrency(t.amount),
      (t.status || "").toUpperCase(),
    ]);

    doc.autoTable({
      head: [["Reference ID", "Date & Time", "Wallet", "Amount", "Status"]],
      body: table,
      startY: 22,
      styles: { fontSize: 10, cellPadding: 2 },
      headStyles: { fillColor: [34, 197, 94] }, // default green-ish
    });

    doc.save(`settlements_page_${currentPage + 1}.pdf`);
  };

  /* ----- Settle Now flow ----- */
  const openSettleForPending = () => {
    setStatusFilter("pending");
    setShowSettleModal(true);
    setSettled(false);
  };

  const pendingList = useMemo(
    () => filtered.filter((t) => (t.status || "").toLowerCase() === "pending"),
    [filtered]
  );

  // Calculate totals based on data (assuming current page for demo; in production, fetch aggregates from API)
  // For "Today's Total Collection": sum of all amounts from today's date
  // But since data dates are old and current date is Aug 29, 2025, treat as example and sum all pending for matching image logic
  // Usually: filter by date (same day as new Date())
  // Example calculation: sum pending as "yet to be settled", past pending as pending before today, charges as 0 or calculated (e.g., 2% fee)
  // Here, hardcode charges 0, past pending 0 for simplicity, as per image
  // To calculate properly:
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const todaysTransactions = rows.filter(t => t.created_date.startsWith(today));
  const todaysTotal = todaysTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const todaysPending = todaysTransactions.filter(t => (t.status || "").toLowerCase() === "pending").reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const todaysSettled = todaysTotal - todaysPending;
  const pastPending = rows.filter(t => !t.created_date.startsWith(today) && (t.status || "").toLowerCase() === "pending").reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const charges = 0; // Usually: calculate based on rules, e.g., 1% of (todaysPending + pastPending)
  const amountYetToSettle = todaysPending + pastPending; // As per usual logic

  const doSettleNow = () => {
    // Frontend mock: mark visible pending rows as success
    const updated = rows.map((t) =>
      (t.status || "").toLowerCase() === "pending"
        ? { ...t, status: "SUCCESS", updated_date: new Date().toISOString() }
        : t
    );
    setRows(updated);
    setSettled(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 md:p-6 ">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                Settlement History
              </h1>
              
            </div>
            <button
              onClick={downloadPDF}
              className="mt-3 sm:mt-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <Download size={16} />
              Download statement
            </button>
          </div>

          {/* Search + Filter row */}
          <div className="p-4 md:p-6 ">
            <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-start md:items-center">
              {/* Search */}
              <div className="relative w-full md:flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Reference ID, Amount, Wallet, Status"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              {/* Filter button + menu */}
              <div className="relative">
                <button
                  onClick={() => setShowFilterMenu((s) => !s)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <img
                    src={filter}
                    alt="filter"
                    className="w-[20px] h-[20px]"
                  />
                  <ChevronDown
                    size={16}
                    className={`transition ${showFilterMenu ? "rotate-180" : ""}`}
                  />
                </button>

                {showFilterMenu && (
                  <div className="absolute right-0 z-10 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow">
                    <div className="px-3 pt-3 pb-1 text-xs font-semibold text-gray-500">
                      Status
                    </div>
                    {["All", "pending", "success", "failed"].map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setStatusFilter(s);
                          setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                          statusFilter === s ? "bg-green-50 text-green-700" : ""
                        }`}
                      >
                        {s[0].toUpperCase() + s.slice(1)}
                      </button>
                    ))}

                    <div className="border-t my-1" />
                    <div className="px-2 pb-2">
                      <button
                        onClick={() => {
                          clearAllFilters();
                          setShowFilterMenu(false);
                        }}
                        className="w-full text-sm px-3 py-2 rounded-md border hover:bg-gray-50"
                      >
                        Reset filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {statusFilter !== "All" && (
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-full border border-green-200 bg-green-50 text-green-700">
                    Status: {statusFilter[0].toUpperCase() + statusFilter.slice(1)}
                    <button onClick={clearStatus} className="ml-1">
                      <X size={14} />
                    </button>
                  </span>
                )}
                {search.trim() !== "" && (
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-full border border-gray-200 bg-gray-50 text-gray-700">
                    Search: “{search}”
                    <button onClick={clearSearch} className="ml-1">
                      <X size={14} />
                    </button>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-gray-600 hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Banner (like figma) */}
          <div className="px-4 md:px-6 pt-2 pb-4">
            <div className="flex items-center justify-between gap-4 bg-green-50 border border-green-600/40 rounded-2xl px-4 md:px-6 py-4">
              <div className="flex items-center gap-3 text-gray-700">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-green-700/50">
                  <Clock className="text-green-700" />
                </span>
                <p className="text-sm md:text-base">
                  Today’s total collection will be auto-settled by{" "}
                  <span className="font-semibold text-green-800">
                    08:00 AM, Tomorrow
                  </span>
                  .
                </p>
              </div>
              <button
                onClick={openSettleForPending}
                className="whitespace-nowrap inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-green-700 text-white hover:bg-green-800"
              >
                 <img
                              src={settle}
                              alt="settle now"
                              className="w-[16px] h-[16px] mr-2"
                            />
                Settle Now!
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {err && (
              <div className="p-6 text-red-700 bg-red-50 border  border-gray-100 flex items-center gap-2">
                <AlertCircle size={18} /> {err}
              </div>
            )}

            {!err && (
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 ">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Date & Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Account
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                        Loading…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t) => (
                      <tr key={t.transaction_id} className="border border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4">{t.service_ref_id || "N/A"}</td>
                        <td className="px-6 py-4">{formatDate(t.created_date)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {t.wallet?.image && (
                              <img
                                src={t.wallet.image}
                                alt={t.wallet?.name}
                                className="w-5 h-5"
                              />
                            )}
                            <span>{t.wallet?.name || "-"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium">
                          {formatCurrency(t.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge value={t.status} />
                        </td>
                        <td className="px-6 py-4">
                          <button className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4   flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {currentPage * rows.length + (filtered.length ? 1 : 0)}–
                {currentPage * rows.length + filtered.length} of {totalItems}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => go(currentPage - 1)}
                  disabled={currentPage === 0}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-40"
                >
                  <ArrowLeft size={16} />
                </button>
                {pageNumbers.map((p, i) =>
                  p === "..." ? (
                    <span key={i} className="px-2">
                      …
                    </span>
                  ) : (
                    <button
                      key={i}
                      onClick={() => go(p)}
                      className={`min-w-[2rem] h-8 rounded text-sm ${
                        p === currentPage
                          ? "bg-green-600 text-white"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      {p + 1}
                    </button>
                  )
                )}
                <button
                  onClick={() => go(currentPage + 1)}
                  disabled={currentPage === totalPages - 1}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-40"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ----- Settle Now Modal (second image style) ----- */}
      {showSettleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black/10"
            onClick={() => setShowSettleModal(false)}
          />
          {/* modal */}
          <div className="relative z-10 w-[92%] max-w-2xl bg-white rounded-2xl shadow-xl">
            {/* header */}
            <div className="flex items-center justify-between p-3 ">
              <h2 className="text-xl font-semibold">Manage QR/POS</h2>
              <button
                onClick={() => setShowSettleModal(false)}
                className="p-1 rounded hover:bg-gray-100"
                aria-label="Close"
              >
                <X />
              </button>
            </div>

            {/* body */}
            <div className="p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div className="text-gray-700">
                  <div className="font-medium flex items-center gap-2">  
                    <img src={form} alt="form" className="w-4 h-4"/>Today's Total Collection
                  </div>
                  <div className="text-green-600 text-sm mt-1 flex items-center gap-2">
                    <img
              src={formgreen}
              alt="form"
              className="w-4 h-4"
            />
                    Already Settled {formatCurrency(todaysSettled)}
                  </div>
                </div>
                <div className="text-2xl font-semibold">
                  {formatCurrency(todaysTotal)}
                </div>
              </div>

              <div className="border-t" />

              <div>
                <div className="text-xs font-semibold text-gray-500 tracking-wider mb-3">
                  SETTLEMENT CALCULATION
                </div>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div className="text-gray-500">Amount yet to be settled</div>
                  <div className="text-right font-medium">
                    {formatCurrency(amountYetToSettle)}
                  </div>

                  <div className="text-gray-500">Past pending amount</div>
                  <div className="text-right font-medium">{formatCurrency(pastPending)}</div>

                  <div className="text-gray-500">Charges</div>
                  <div className="text-right font-medium">{formatCurrency(charges)}</div>
                </div>
              </div>

              <div className="border-t" />

              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                {!settled ? (
                  <>
                    <p className="text-sm text-gray-700">
                      Tap <span className="font-medium">‘Settle Now’</span> to
                      instantly get settlements in your bank account.
                    </p>
                    <p className="text-sm text-green-700 mt-2">
                      Settle Now is Chargeable
                    </p>
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={doSettleNow}
                        className="px-5 py-2.5 rounded-lg bg-green-700 text-white hover:bg-green-800"
                      >
                        Settle Now
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <CheckCircle2 className="text-green-600 w-12 h-12 mb-4" />
                    <div className="font-medium text-xl text-green-700 mb-2">
                      Settled Now!
                    </div>
                    <div className="text-sm text-gray-700 mb-4">
                      All visible pending transactions were marked as settled.
                    </div>
                    <button
                      onClick={() => setShowSettleModal(false)}
                      className="px-5 py-2.5 rounded-lg border hover:bg-gray-50"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}