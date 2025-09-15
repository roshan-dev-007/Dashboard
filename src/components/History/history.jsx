import React, { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import filter from '../../assets/filter.png';
import settle from '../../assets/settle now.png';
import form from '../../assets/form.png';
import formgreen from '../../assets/formgreen.png';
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
    <span className={`px-2 py-1 text-xs border rounded ${style}`}>
      {label}
    </span>
  );
};

export default function SettlementHistory() {
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [settled, setSettled] = useState(false);

  const fetchPage = async (page = 0) => {
    try {
      setLoading(true);
      setErr("");
      const res = await getTransactionHistory(page, 111);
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
    setSettled(false);
  }, [currentPage]);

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

  const hasActiveFilters = statusFilter !== "All" || search.trim() !== "";

  const clearStatus = () => setStatusFilter("All");
  const clearSearch = () => setSearch("");
  const clearAllFilters = () => {
    setStatusFilter("All");
    setSearch("");
  };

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
      headStyles: { fillColor: [34, 197, 94] },
    });
    doc.save(`settlements_page_${currentPage + 1}.pdf`);
  };

  const openSettleForPending = () => {
    setStatusFilter("pending");
    setShowSettleModal(true);
    setSettled(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const todaysTransactions = rows.filter(t => t.created_date.startsWith(today));
  const todaysTotal = todaysTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const todaysPending = todaysTransactions.filter(t => (t.status || "").toLowerCase() === "pending").reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const todaysSettled = todaysTotal - todaysPending;
  const pastPending = rows.filter(t => !t.created_date.startsWith(today) && (t.status || "").toLowerCase() === "pending").reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const charges = 0;
  const amountYetToSettle = todaysPending + pastPending;

  const doSettleNow = () => {
    const updated = rows.map((t) =>
      (t.status || "").toLowerCase() === "pending"
        ? { ...t, status: "SUCCESS", updated_date: new Date().toISOString() }
        : t
    );
    setRows(updated);
    setSettled(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4">
            <h1 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900">
              Settlement History
            </h1>
            <button
              onClick={downloadPDF}
              className="mt-2 sm:mt-0 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs sm:text-sm"
            >
              <Download size={14} className="sm:w-4 sm:h-4" />
              Download statement
            </button>
          </div>

          <div className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-start sm:items-center">
              <div className="relative w-full">
                <Search
                  size={16}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Reference ID, Amount, Wallet, Status"
                  className="w-full pl-8 pr-2 py-1.5 sm:py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 outline-none text-xs sm:text-sm"
                  onKeyDown={(e) => e.stopPropagation()}
                />
              </div>
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFilterMenu((s) => !s);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs sm:text-sm"
                >
                  <img
                    src={filter}
                    alt="filter"
                    className="w-4 h-4 sm:w-5 sm:h-5"
                  />
                  <ChevronDown
                    size={14}
                    className={`transition ${showFilterMenu ? "rotate-180" : ""} sm:w-4 sm:h-4`}
                  />
                </button>
                {showFilterMenu && (
                  <div
                    className="absolute right-0 z-10 mt-2 w-48 sm:w-56 bg-white border border-gray-200 rounded-lg shadow"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-2 pt-2 pb-1 text-xs font-semibold text-gray-500">
                      Status
                    </div>
                    {["All", "pending", "success", "failed"].map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setStatusFilter(s);
                          setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-2 py-1.5 text-xs sm:text-sm hover:bg-gray-100 ${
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
                        className="w-full text-xs sm:text-sm px-2 py-1.5 rounded-md border hover:bg-gray-50"
                      >
                        Reset filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {statusFilter !== "All" && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border border-green-200 bg-green-50 text-green-700">
                    Status: {statusFilter[0].toUpperCase() + statusFilter.slice(1)}
                    <button onClick={clearStatus} className="ml-1">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {search.trim() !== "" && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border border-gray-200 bg-gray-50 text-gray-700">
                    Search: “{search}”
                    <button onClick={clearSearch} className="ml-1">
                      <X size={12} />
                    </button>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-gray-600 hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          <div className="px-3 sm:px-4 pt-2 pb-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-green-50 border border-green-600/40 rounded-xl px-3 py-3">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-green-700/50">
                  <Clock className="text-green-700 w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <p className="text-xs sm:text-sm">
                  Today’s total collection will be auto-settled by{" "}
                  <span className="font-semibold text-green-800">
                    08:00 AM, Tomorrow
                  </span>
                  .
                </p>
              </div>
              <button
                onClick={openSettleForPending}
                className="inline-flex items-center justify-center px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 text-xs sm:text-sm"
              >
                <img
                  src={settle}
                  alt="settle now"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5"
                />
                Settle Now!
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {err && (
              <div className="p-3 sm:p-4 text-red-700 bg-red-50 border border-gray-100 flex items-center gap-2">
                <AlertCircle size={16} className="sm:w-5 sm:h-5" /> {err}
              </div>
            )}
            {!err && (
              <div className="block sm:hidden">
                {loading ? (
                  <div className="p-4 text-center text-gray-500 text-xs">
                    Loading…
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-xs">
                    No transactions found
                  </div>
                ) : (
                  filtered.map((t) => (
                    <div
                      key={t.transaction_id}
                      className="border border-gray-100 mb-2 rounded-lg p-3 bg-white hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div className="text-xs font-semibold text-gray-700">Name</div>
                        <div className="text-xs">{t.service_ref_id || "N/A"}</div>
                      </div>
                      <div className="flex justify-between items-start mt-2">
                        <div className="text-xs font-semibold text-gray-700">Date & Time</div>
                        <div className="text-xs">{formatDate(t.created_date)}</div>
                      </div>
                      <div className="flex justify-between items-start mt-2">
                        <div className="text-xs font-semibold text-gray-700">Account</div>
                        <div className="flex items-center gap-2">
                          {t.wallet?.image && (
                            <img
                              src={t.wallet.image}
                              alt={t.wallet?.name}
                              className="w-4 h-4"
                            />
                          )}
                          <span className="text-xs">{t.wallet?.name || "-"}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-start mt-2">
                        <div className="text-xs font-semibold text-gray-700">Amount</div>
                        <div className="text-xs font-medium">{formatCurrency(t.amount)}</div>
                      </div>
                      <div className="flex justify-between items-start mt-2">
                        <div className="text-xs font-semibold text-gray-700">Status</div>
                        <StatusBadge value={t.status} />
                      </div>
                      <div className="flex justify-between items-start mt-2">
                        <div className="text-xs font-semibold text-gray-700">Details</div>
                        <button className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs">
                          <Eye size={14} />
                          View
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
            {!err && (
              <table className="hidden sm:table w-full table-auto">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Date & Time
                    </th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Account
                    </th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-2 sm:px-4 py-6 text-center text-gray-500 text-xs sm:text-sm">
                        Loading…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-2 sm:px-4 py-6 text-center text-gray-500 text-xs sm:text-sm">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t) => (
                      <tr key={t.transaction_id} className="border border-gray-100 hover:bg-gray-50">
                        <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">{t.service_ref_id || "N/A"}</td>
                        <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">{formatDate(t.created_date)}</td>
                        <td className="px-2 sm:px-4 py-2">
                          <div className="flex items-center gap-2">
                            {t.wallet?.image && (
                              <img
                                src={t.wallet.image}
                                alt={t.wallet?.name}
                                className="w-4 sm:w-5 h-4 sm:h-5"
                              />
                            )}
                            <span className="text-xs sm:text-sm">{t.wallet?.name || "-"}</span>
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-2 font-medium text-xs sm:text-sm">
                          {formatCurrency(t.amount)}
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          <StatusBadge value={t.status} />
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          <button className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs sm:text-sm">
                            <Eye size={14} className="sm:w-4 sm:h-4" />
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

          {totalPages > 1 && (
            <div className="p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-gray-600">
                Showing {currentPage * rows.length + (filtered.length ? 1 : 0)}–
                {currentPage * rows.length + filtered.length} of {totalItems}
              </div>
              <div className="flex items-center gap-1 flex-wrap justify-center">
                <button
                  onClick={() => go(currentPage - 1)}
                  disabled={currentPage === 0}
                  className="p-1.5 sm:p-2 rounded hover:bg-gray-100 disabled:opacity-40"
                >
                  <ArrowLeft size={14} className="sm:w-4 sm:h-4" />
                </button>
                {pageNumbers.map((p, i) =>
                  p === "..." ? (
                    <span key={i} className="px-2 text-xs sm:text-sm">
                      …
                    </span>
                  ) : (
                    <button
                      key={i}
                      onClick={() => go(p)}
                      className={`min-w-[1.5rem] h-6 sm:h-8 rounded text-xs sm:text-sm ${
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
                  className="p-1.5 sm:p-2 rounded hover:bg-gray-100 disabled:opacity-40"
                >
                  <ArrowRight size={14} className="sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSettleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowSettleModal(false)}
          />
          <div className="relative z-10 w-[90%] max-w-[20rem] sm:max-w-md bg-white rounded-xl shadow-xl">
            <div className="flex items-center justify-between p-2 sm:p-3">
              <h2 className="text-base sm:text-lg font-semibold">Manage QR/POS</h2>
              <button
                onClick={() => setShowSettleModal(false)}
                className="p-1 rounded hover:bg-gray-100"
                aria-label="Close"
              >
                <X size={16} className="sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="p-3 sm:p-4 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-gray-700">
                  <div className="font-medium flex items-center gap-1.5 text-xs sm:text-sm">
                    <img src={form} alt="form" className="w-3.5 h-3.5 sm:w-4 sm:h-4"/>
                    Today's Total Collection
                  </div>
                  <div className="text-green-600 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                    <img src={formgreen} alt="form" className="w-3.5 h-3.5 sm:w-4 sm:h-4"/>
                    Already Settled {formatCurrency(todaysSettled)}
                  </div>
                </div>
                <div className="text-base sm:text-lg font-semibold">
                  {formatCurrency(todaysTotal)}
                </div>
              </div>
              <div className="border-t" />
              <div>
                <div className="text-xs font-semibold text-gray-500 tracking-wider mb-2">
                  SETTLEMENT CALCULATION
                </div>
                <div className="grid grid-cols-2 gap-y-2 text-xs sm:text-sm">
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
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                {!settled ? (
                  <>
                    <p className="text-xs sm:text-sm text-gray-700">
                      Tap <span className="font-medium">‘Settle Now’</span> to
                      instantly get settlements in your bank account.
                    </p>
                    <p className="text-xs sm:text-sm text-green-700 mt-1.5">
                      Settle Now is Chargeable
                    </p>
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={doSettleNow}
                        className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 text-xs sm:text-sm"
                      >
                        Settle Now
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <CheckCircle2 className="text-green-600 w-10 h-10 sm:w-12 sm:h-12 mb-3" />
                    <div className="font-medium text-base sm:text-lg text-green-700 mb-2">
                      Settled Now!
                    </div>
                    <div className="text-xs sm:text-sm text-gray-700 mb-3">
                      All visible pending transactions were marked as settled.
                    </div>
                    <button
                      onClick={() => setShowSettleModal(false)}
                      className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg border hover:bg-gray-50 text-xs sm:text-sm"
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