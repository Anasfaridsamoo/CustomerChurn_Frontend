
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  RefreshCw,
  Search,
  Activity,
  Users,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

import {
  PAGE_SIZE,
  getCustomers,
  getAllCustomers,
  predictCustomer,
  predictAllCustomers,
} from "../services/api";

import ThemeToggle from "../components/ThemeToggle";

// ------------------------------------------
// HELPERS
// ------------------------------------------

const probabilityText = (value) =>
  value == null
    ? "—"
    : `${(Number(value) * 100).toFixed(2)}%`;

const riskStyle = (risk) => {
  if (risk === "HIGH") {
    return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
  }

  if (risk === "MODERATE") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300";
  }

  if (risk === "LOW") {
    return "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300";
  }

  return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";
};

const cardClass =
  "rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500 dark:focus:ring-blue-900";

const errorText = (err, fallback) =>
  err.response?.data?.message ||
  err.response?.data?.detail ||
  err.response?.data?.error ||
  err.message ||
  fallback;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString();
};

// ------------------------------------------
// PAGINATION
// ------------------------------------------

function Pagination({
  page,
  totalPages,
  loading,
  onPageChange,
}) {
  const hasPages = totalPages > 0;

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-4 dark:border-gray-800 sm:flex-row">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Page {hasPages ? page + 1 : 0} of {totalPages}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={loading || page <= 0}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Previous
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={
            loading ||
            !hasPages ||
            page >= totalPages - 1
          }
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Next
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------
// MAIN COMPONENT
// ------------------------------------------

export default function Predictions() {
  // Customer data
  const [customers, setCustomers] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]);

  // Search and snapshot date
  const [search, setSearch] = useState("");
  const [snapshotDate, setSnapshotDate] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [runningAll, setRunningAll] = useState(false);
  const [predictingId, setPredictingId] = useState(null);

  // Feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ------------------------------------------
  // LOAD CUSTOMERS
  // ------------------------------------------

  const loadCustomers = async (page = currentPage) => {
    try {
      setError("");
      setLoading(true);

      const [pageResponse, allData] = await Promise.all([
        getCustomers({
          page,
          size: PAGE_SIZE,
        }),
        getAllCustomers(),
      ]);

      const pageData = pageResponse.data;

      if (Array.isArray(pageData)) {
        setCustomers(pageData);
        setCurrentPage(0);
        setTotalPages(1);
        setTotalCustomers(pageData.length);
      } else {
        const content = Array.isArray(pageData?.content)
          ? pageData.content
          : [];

        setCustomers(content);
        setCurrentPage(pageData?.number ?? page);
        setTotalPages(pageData?.totalPages ?? 0);
        setTotalCustomers(pageData?.totalElements ?? 0);
      }

      setAllCustomers(
        Array.isArray(allData) ? allData : []
      );
    } catch (err) {
      console.error("Customer loading error:", err);

      setError(
        errorText(
          err,
          "Could not load customer prediction data."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers(0);
  }, []);

  // ------------------------------------------
  // VALIDATE SNAPSHOT DATE
  // ------------------------------------------

  const validateDate = () => {
    if (!snapshotDate) {
      setError("Please select a snapshot date before running predictions.");
      return false;
    }

    return true;
  };

  // ------------------------------------------
  // SINGLE CUSTOMER PREDICTION
  // ------------------------------------------

  const handleSinglePrediction = async (customerId) => {
    setError("");
    setMessage("");

    if (!validateDate()) return;

    setPredictingId(customerId);

    try {
      await predictCustomer(customerId, snapshotDate);

      await loadCustomers(currentPage);

      setMessage(
        `Prediction completed for customer ${customerId}.`
      );
    } catch (err) {
      console.error("Single prediction error:", err);

      setError(
        errorText(
          err,
          `Prediction failed for customer ${customerId}.`
        )
      );
    } finally {
      setPredictingId(null);
    }
  };

  // ------------------------------------------
  // BATCH PREDICTION
  // ------------------------------------------

  const handleBatchPrediction = async () => {
    setError("");
    setMessage("");

    if (!validateDate()) return;

    setRunningAll(true);

    try {
      const response = await predictAllCustomers(snapshotDate);

      const data = response.data;

      await loadCustomers(currentPage);

      const count = Array.isArray(data)
        ? data.length
        : data?.predictions?.length ??
          data?.totalCustomers ??
          data?.successfulPredictions ??
          0;

      setMessage(
        count > 0
          ? `Batch prediction completed. ${count} prediction result(s) returned.`
          : "Batch prediction request completed. Customer records have been refreshed."
      );
    } catch (err) {
      console.error("Batch prediction error:", err);

      setError(
        errorText(
          err,
          "Batch prediction failed. Check the backend and ML service."
        )
      );
    } finally {
      setRunningAll(false);
    }
  };

  // ------------------------------------------
  // SEARCH
  // ------------------------------------------

  const filteredCustomers = customers.filter((customer) => {
    const query = search.toLowerCase().trim();

    if (!query) return true;

    return (
      String(customer.clientId ?? "")
        .toLowerCase()
        .includes(query) ||
      (customer.displayName || "")
        .toLowerCase()
        .includes(query)
    );
  });

  // ------------------------------------------
  // SUMMARY STATISTICS
  // ------------------------------------------

  const predictedCustomers = allCustomers.filter(
    (customer) =>
      customer.inactivityProbability != null
  );

  const highRiskCount = predictedCustomers.filter(
    (customer) =>
      customer.riskCategory === "HIGH"
  ).length;

  const summaryCards = [
    {
      label: "Total customers",
      value: totalCustomers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/40",
    },
    {
      label: "Customers predicted",
      value: predictedCustomers.length,
      icon: Activity,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950/40",
    },
    {
      label: "High-risk customers",
      value: highRiskCount,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
  ];

  // ------------------------------------------
  // PAGINATION DISPLAY
  // ------------------------------------------

  const firstCustomerNumber =
    totalCustomers === 0
      ? 0
      : currentPage * PAGE_SIZE + 1;

  const lastCustomerNumber = Math.min(
    (currentPage + 1) * PAGE_SIZE,
    totalCustomers
  );

  // ------------------------------------------
  // RENDER
  // ------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50 p-5 transition-colors dark:bg-gray-950 md:p-10">
      <main className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/dashboard"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Predictions
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Evaluate customer transaction inactivity risk using
              the trained machine learning model.
            </p>
          </div>

          <ThemeToggle />
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
            {message}
          </div>
        )}

        {/* SUMMARY CARDS */}

        <section className="mb-8 grid gap-5 md:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                className={cardClass}
                key={card.label}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {card.label}
                    </p>

                    <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                      {card.value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon
                      size={24}
                      className={card.color}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* RUN PREDICTIONS */}

        <section className={`${cardClass} mb-8`}>
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Run predictions
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Select a snapshot date and run predictions for an
              individual customer or all eligible customers.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <CalendarDays size={16} />
                Snapshot date
                <span className="text-red-500">*</span>
              </label>

              <input
                type="date"
                value={snapshotDate}
                onChange={(event) => {
                  setSnapshotDate(event.target.value);
                  setError("");
                  setMessage("");
                }}
                className={inputClass}
                required
              />

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Select a date that has transaction history in the
                preceding 180-day observation window.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBatchPrediction}
              disabled={
                runningAll ||
                loading ||
                predictingId !== null ||
                !snapshotDate
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {runningAll ? (
                <RefreshCw
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Play size={17} />
              )}

              {runningAll
                ? "Running batch..."
                : "Predict all eligible customers"}
            </button>
          </div>

          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            The selected date is sent to the backend as
            <span className="mx-1 font-mono">
              snapshotDate
            </span>
            in YYYY-MM-DD format.
          </p>
        </section>

        {/* CUSTOMER RESULTS */}

        <section className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Customer prediction results
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Showing {firstCustomerNumber}–{lastCustomerNumber} of{" "}
                {totalCustomers} customers
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search this page..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* LOADING */}

          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw
                size={25}
                className="mx-auto mb-3 animate-spin text-blue-600"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Loading customers...
              </p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            /* EMPTY STATE */

            <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
              {search
                ? "No matching customers on this page."
                : "No customers found."}
            </p>
          ) : (
            /* CUSTOMER TABLE */

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                  <tr>
                    <th className="px-3 py-3">
                      Customer ID
                    </th>

                    <th className="px-3 py-3">
                      Customer
                    </th>

                    <th className="px-3 py-3">
                      Probability
                    </th>

                    <th className="px-3 py-3">
                      Risk category
                    </th>

                    <th className="px-3 py-3">
                      Predicted inactivity
                    </th>

                    <th className="px-3 py-3">
                      Last prediction
                    </th>

                    <th className="px-3 py-3">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.clientId}
                      className="border-b last:border-0 dark:border-gray-800"
                    >
                      <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                        {customer.clientId}
                      </td>

                      <td className="px-3 py-3 font-medium text-gray-900 dark:text-white">
                        {customer.displayName || "Unnamed"}
                      </td>

                      <td className="px-3 py-3 font-semibold text-gray-700 dark:text-gray-300">
                        {probabilityText(
                          customer.inactivityProbability
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${riskStyle(
                            customer.riskCategory
                          )}`}
                        >
                          {customer.riskCategory || "Not predicted"}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                        {customer.predictedInactivity == null
                          ? "—"
                          : customer.predictedInactivity
                            ? "Yes"
                            : "No"}
                      </td>

                      <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                        {formatDate(customer.lastPredictionAt)}
                      </td>

                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleSinglePrediction(customer.clientId)
                          }
                          disabled={
                            !snapshotDate ||
                            predictingId === customer.clientId ||
                            runningAll ||
                            loading
                          }
                          className="font-semibold text-blue-600 transition hover:text-blue-800 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400"
                        >
                          {predictingId === customer.clientId
                            ? "Predicting..."
                            : "Predict"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            loading={
              loading ||
              runningAll ||
              predictingId !== null
            }
            onPageChange={loadCustomers}
          />
        </section>

        {/* DISCLAIMER */}

        <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">
          An inactivity risk prediction is a model estimate based on
          transaction behavior. It does not confirm that a customer
          has closed an account or permanently left the bank.
        </p>
      </main>
    </div>
  );
}
