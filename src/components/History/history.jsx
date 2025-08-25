import React, { useState, useEffect } from "react";
import axiosInstance, { getTransactionHistory } from "../../interceptor/interceptor.jsx";
import {
  Download,
  Search,
  Clock,
  ArrowRight,
  ArrowLeft,
  Filter,
  ChevronDown,
  Eye,
  Loader,
  AlertCircle,
} from "lucide-react";

const StatusBadge = ({ status }) => {
  const getStatusStyles = () => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      case "success":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatStatus = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyles()}`}
    >
      {formatStatus(status)}
    </span>
  );
};

const AccountBadge = ({ type, color }) => {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">{type}</span>
      <div className={`w-3 h-3 rounded-full ${color}`}></div>
    </div>
  );
};

const formatDate = (dateString) => {
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString("en-IN", options);
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

function SettlementHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0); // API uses 0-based pagination
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

const fetchTransactions = async (page = 0) => {
    console.log(`Fetching transactions for page: ${page}`);
    try {
      setLoading(true);
      setError(null);

      const response = await getTransactionHistory(page, 111);
      console.log("API Response:", response); 
      console.log("API Response Data:", response.data); 


      if (response.data && response.data.data) {
        setTransactions(response.data.data);
       
        setTotalItems(response.data.total_items || response.data.data.length);
        setTotalPages(response.data.total_pages || 1);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setError("Failed to load transactions. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(currentPage);
  }, [currentPage]);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formatCurrency(transaction.amount || 0)
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      transaction.status?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      transaction.status === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const paginate = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 0; i < totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      
      pageNumbers.push(0);

      
      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages - 2, currentPage + 1);

      if (currentPage <= 2) {
        endPage = 3;
      }

      if (currentPage >= totalPages - 3) {
        startPage = totalPages - 4;
      }

      if (startPage > 1) {
        pageNumbers.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (endPage < totalPages - 2) {
        pageNumbers.push("...");
      }

      pageNumbers.push(totalPages - 1);
    }

    return pageNumbers;
  };

  const viewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailModal(true);
  };

  const handleSettleNow = () => {
    alert(
      "Settlement process initiated! This would typically connect to your payment gateway."
    );
  };

  const handleDownloadStatement = () => {
    alert(
      "Downloading statement... This would typically generate a PDF or CSV file."
    );
  };

  const getAccountColor = (accountType) => {
    const colors = {
      savings: "bg-blue-500",
      current: "bg-green-500",
      business: "bg-purple-500",
      investment: "bg-yellow-500",
      default: "bg-gray-400",
    };

    const type = accountType?.toLowerCase() || "default";
    return colors[type] || colors.default;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 md:p-6 border-b border-gray-200">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                Settlement History
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                View and manage your transaction settlements
              </p>
            </div>
            <button
              onClick={handleDownloadStatement}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors mt-4 sm:mt-0"
            >
              <Download size={16} />
              Download statement
            </button>
          </div>

          {/* Search and Filter Bar */}
          <div className="p-4 md:p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="flex-1 relative w-full">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search by name, amount, or status"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                />
              </div>

              <div className="relative w-full md:w-auto">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 w-full md:w-auto justify-center px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  <Filter size={18} />
                  Filters
                  <ChevronDown
                    size={16}
                    className={`transform transition-transform ${
                      showFilters ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showFilters && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10 p-2">
                    <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 px-2">
                      Status
                    </div>
                    {["All", "success", "pending", "failed"].map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setStatusFilter(status);
                          setShowFilters(false);
                        }}
                        className={`block w-full text-left px-3 py-2 rounded-md text-sm ${
                          statusFilter === status
                            ? "bg-green-50 text-green-700"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {statusFilter !== "All" && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm text-gray-600">Active filter:</span>
                <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  {statusFilter}
                  <button
                    onClick={() => setStatusFilter("All")}
                    className="text-green-800 hover:text-green-900"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settlement Banner */}
          <div className="p-4 md:p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-green-50">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white rounded-lg p-4 border border-blue-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Clock className="text-blue-600" size={20} />
                </div>
                <div>
                  <span className="text-gray-700 text-sm md:text-base">
                    Today's total collection will be auto-settled by{" "}
                    <strong className="text-blue-700">
                      08:00AM, 23rd Oct 22
                    </strong>{" "}
                    tomorrow.
                  </span>
                </div>
              </div>
              <button
                onClick={handleSettleNow}
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium whitespace-nowrap"
              >
                <ArrowRight size={16} />
                Settle Now
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-8 flex flex-col items-center justify-center">
              <Loader className="animate-spin text-green-600" size={32} />
              <p className="mt-4 text-gray-600">Loading transactions...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="p-8 flex flex-col items-center justify-center">
              <AlertCircle className="text-red-500" size={32} />
              <p className="mt-4 text-red-600">{error}</p>
              <button
                onClick={() => fetchTransactions(currentPage)}
                className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Table */}
          {!loading && !error && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Account
                      </th>
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 md:px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((transaction) => (
                        <tr
                          key={transaction.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-4 px-4 md:px-6">
                            <div className="text-sm font-medium text-gray-900">
                              {transaction.name || "N/A"}
                            </div>
                          </td>
                          <td className="py-4 px-4 md:px-6">
                            <div className="text-sm text-gray-600">
                              {transaction.created_at
                                ? formatDate(transaction.created_at)
                                : "N/A"}
                            </div>
                          </td>
                          <td className="py-4 px-4 md:px-6">
                            <AccountBadge
                              type={transaction.account_type || "Unknown"}
                              color={getAccountColor(transaction.account_type)}
                            />
                          </td>
                          <td className="py-4 px-4 md:px-6">
                            <div className="text-sm font-medium text-gray-900">
                              {transaction.amount
                                ? formatCurrency(transaction.amount)
                                : "N/A"}
                            </div>
                          </td>
                          <td className="py-4 px-4 md:px-6">
                            <StatusBadge
                              status={transaction.status || "unknown"}
                            />
                          </td>
                          <td className="py-4 px-4 md:px-6">
                            <button
                              onClick={() => viewDetails(transaction)}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              <Eye size={16} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="py-8 px-6 text-center">
                          <div className="text-gray-500">
                            No transactions found matching your criteria
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 md:p-6 border-t border-gray-200 bg-gray-50">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-600">
                      Showing{" "}
                      <span className="font-medium">
                        {currentPage * 10 + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-medium">
                        {Math.min((currentPage + 1) * 10, totalItems)}
                      </span>{" "}
                      of <span className="font-medium">{totalItems}</span>{" "}
                      results
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 0}
                        className={`p-2 rounded ${
                          currentPage === 0
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        <ArrowLeft size={16} />
                      </button>

                      {getPageNumbers().map((pageNumber, index) => (
                        <button
                          key={index}
                          onClick={() =>
                            typeof pageNumber === "number"
                              ? paginate(pageNumber)
                              : null
                          }
                          className={`min-w-[2rem] h-8 rounded text-sm ${
                            currentPage === pageNumber
                              ? "bg-green-600 text-white font-medium"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                          disabled={pageNumber === "..."}
                        >
                          {pageNumber === "..." ? "..." : pageNumber + 1}
                        </button>
                      ))}

                      <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages - 1}
                        className={`p-2 rounded ${
                          currentPage === totalPages - 1
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )
          }
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Transaction Details
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction ID:</span>
                <span className="font-medium">
                  {selectedTransaction.id || "N/A"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">
                  {selectedTransaction.name || "N/A"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Date & Time:</span>
                <span className="font-medium">
                  {selectedTransaction.created_at
                    ? formatDate(selectedTransaction.created_at)
                    : "N/A"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Account Type:</span>
                <AccountBadge
                  type={selectedTransaction.account_type || "Unknown"}
                  color={getAccountColor(selectedTransaction.account_type)}
                />
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium text-green-700">
                  {selectedTransaction.amount
                    ? formatCurrency(selectedTransaction.amount)
                    : "N/A"}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status:</span>
                <StatusBadge status={selectedTransaction.status || "unknown"} />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleSettleNow}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Settle Transaction
              </button>
            </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default SettlementHistory;
