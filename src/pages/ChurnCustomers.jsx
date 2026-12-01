
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  X,
  ArrowLeft,
  RefreshCw,
  Users,
} from "lucide-react";
import {
  PAGE_SIZE,
  getCustomers,
  createCustomer,
  deleteCustomer,
  getCustomerTransactions,
} from "../services/api";
import ThemeToggle from "../components/ThemeToggle";

const emptyForm = {
  displayName: "",
  gender: "M",
  birthDate: "",
  districtId: "",
  accountId: "",
  accountCreated: "",
  statementFreq: "",
};

const errorText = (err, fallback) =>
  err.response?.data?.message ||
  err.response?.data?.detail ||
  err.response?.data?.error ||
  fallback;

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-blue-500 dark:focus:ring-blue-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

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

function Pagination({ page, totalPages, loading, onPageChange }) {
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
          disabled={loading || !hasPages || page >= totalPages - 1}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default function ChurnCustomers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);

  const [transactions, setTransactions] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [transactionLoading, setTransactionLoading] = useState(false);
  const [transactionPage, setTransactionPage] = useState(0);
  const [transactionTotalPages, setTransactionTotalPages] = useState(0);
  const [transactionTotal, setTransactionTotal] = useState(0);

  // ------------------------------------------
  // LOAD CUSTOMERS
  // ------------------------------------------

  const loadCustomers = async (
    page = 0,
    searchTerm = search.trim()
  ) => {
    try {
      setError("");
      setLoading(true);

      const response = await getCustomers({
        page,
        size: PAGE_SIZE,
        search: searchTerm,
      });

      const data = response.data;

      if (Array.isArray(data)) {
        setCustomers(data);
        setCurrentPage(page);
        setTotalPages(data.length > 0 ? 1 : 0);
        setTotalCustomers(data.length);
      } else {
        setCustomers(
          Array.isArray(data?.content) ? data.content : []
        );

        setCurrentPage(data?.number ?? page);
        setTotalPages(data?.totalPages ?? 0);
        setTotalCustomers(data?.totalElements ?? 0);
      }
    } catch (err) {
      console.error("Customer loading error:", err);
      setError(errorText(err, "Unable to load customers."));
    } finally {
      setLoading(false);
    }
  };

  // Initial loading.
  useEffect(() => {
    loadCustomers(0, "");
  }, []);

  // Search across the complete database.
  // Debouncing prevents a request on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(0, search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // ------------------------------------------
  // MODAL KEYBOARD HANDLING
  // ------------------------------------------

  useEffect(() => {
    if (!selectedCustomer) return;

    const onKey = (event) => {
      if (event.key === "Escape") {
        setSelectedCustomer(null);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [selectedCustomer]);

  // ------------------------------------------
  // TRANSACTIONS
  // ------------------------------------------

  const loadTransactions = async (
    customer,
    page = transactionPage
  ) => {
    try {
      setTransactionLoading(true);
      setError("");

      const response = await getCustomerTransactions(
        customer.clientId,
        page,
        PAGE_SIZE
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setTransactions(data);
        setTransactionPage(page);
        setTransactionTotalPages(data.length > 0 ? 1 : 0);
        setTransactionTotal(data.length);
      } else {
        setTransactions(
          Array.isArray(data?.content) ? data.content : []
        );

        setTransactionPage(data?.number ?? page);
        setTransactionTotalPages(data?.totalPages ?? 0);
        setTransactionTotal(data?.totalElements ?? 0);
      }
    } catch (err) {
      console.error("Transaction loading error:", err);
      setError(
        errorText(err, "Could not load this customer's transactions.")
      );
    } finally {
      setTransactionLoading(false);
    }
  };

  // ------------------------------------------
  // FORM HANDLING
  // ------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      await createCustomer({
        ...form,
        displayName: form.displayName.trim() || null,
        districtId: Number(form.districtId),
        accountId: form.accountId ? Number(form.accountId) : null,
        accountCreated: form.accountCreated || null,
        statementFreq: form.statementFreq || null,
        transactions: [],
      });

      setForm(emptyForm);
      setShowForm(false);
      setSearch("");

      await loadCustomers(0, "");
    } catch (err) {
      console.error("Customer creation error:", err);
      setError(
        errorText(
          err,
          "Could not create customer. Check the submitted fields."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------------
  // DELETE CUSTOMER
  // ------------------------------------------

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete customer ${id}?`)) return;

    setError("");

    try {
      await deleteCustomer(id);

      const remainingOnPage = customers.length - 1;

      const nextPage =
        remainingOnPage === 0 && currentPage > 0
          ? currentPage - 1
          : currentPage;

      if (selectedCustomer?.clientId === id) {
        setSelectedCustomer(null);
      }

      await loadCustomers(nextPage, search.trim());
    } catch (err) {
      console.error("Customer deletion error:", err);
      setError(errorText(err, "Could not delete customer."));
    }
  };

  // ------------------------------------------
  // VIEW TRANSACTIONS
  // ------------------------------------------

  const handleViewTransactions = async (customer) => {
    setSelectedCustomer(customer);
    setTransactions([]);
    setTransactionPage(0);
    setTransactionTotalPages(0);
    setTransactionTotal(0);

    await loadTransactions(customer, 0);
  };

  // ------------------------------------------
  // INPUT FIELD
  // ------------------------------------------

  const field = (label, props) => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        onChange={handleChange}
        {...props}
      />
    </div>
  );

  // ------------------------------------------
  // DISPLAY COUNTS
  // ------------------------------------------

  const firstCustomerNumber =
    totalCustomers === 0
      ? 0
      : currentPage * PAGE_SIZE + 1;

  const lastCustomerNumber = Math.min(
    (currentPage + 1) * PAGE_SIZE,
    totalCustomers
  );

  const firstTransactionNumber =
    transactionTotal === 0
      ? 0
      : transactionPage * PAGE_SIZE + 1;

  const lastTransactionNumber = Math.min(
    (transactionPage + 1) * PAGE_SIZE,
    transactionTotal
  );

  return (
    <div className="min-h-screen bg-gray-50 p-5 transition-colors dark:bg-gray-950 md:p-10">
      <main className="mx-auto max-w-7xl">

        {/* HEADER */}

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
              Customers
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Manage customer records and inspect transaction activity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <button
              onClick={() => setShowForm((previous) => !previous)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close form" : "Add customer"}
            </button>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            <span>{error}</span>

            <button
              onClick={() => loadCustomers(currentPage, search.trim())}
              className="font-semibold hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* CREATE CUSTOMER FORM */}

        {showForm && (
          <form onSubmit={handleCreate} className="card mb-8">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                New customer
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Enter the customer's basic account information.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field("Display name", {
                name: "displayName",
                value: form.displayName,
                maxLength: 100,
                placeholder: "Customer name",
              })}

              <div>
                <label className={labelClass}>Gender</label>

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>

              {field("Birth date", {
                type: "date",
                name: "birthDate",
                value: form.birthDate,
                required: true,
              })}

              {field("District ID", {
                type: "number",
                name: "districtId",
                min: "1",
                value: form.districtId,
                required: true,
              })}

              {field("Account ID", {
                type: "number",
                name: "accountId",
                value: form.accountId,
              })}

              {field("Account created", {
                type: "date",
                name: "accountCreated",
                value: form.accountCreated,
              })}

              <div>
                <label className={labelClass}>
                  Statement frequency
                </label>

                <select
                  name="statementFreq"
                  value={form.statementFreq}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select frequency</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="AFTER_TRANSACTION">
                    After Transaction
                  </option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save customer"}
              </button>
            </div>
          </form>
        )}

        {/* CUSTOMER TABLE */}

        <section className="card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Customer records
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Showing {firstCustomerNumber}–{lastCustomerNumber} of{" "}
                {totalCustomers} matching customers
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search all customers by name or ID..."
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw
                className="mx-auto mb-3 animate-spin text-blue-600"
                size={25}
              />

              <p className="text-sm text-gray-500">
                Searching customers...
              </p>
            </div>
          ) : customers.length === 0 ? (
            <div className="py-12 text-center">
              <Users
                size={35}
                className="mx-auto mb-3 text-gray-400"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                {search.trim()
                  ? "No matching customers found in the database."
                  : "No customers found."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                  <tr>
                    <th className="px-3 py-3">ID</th>
                    <th className="px-3 py-3">Name</th>
                    <th className="px-3 py-3">Gender</th>
                    <th className="px-3 py-3">Risk</th>
                    <th className="px-3 py-3">Probability</th>
                    <th className="px-3 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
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

                      <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                        {customer.gender}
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
                        {customer.inactivityProbability == null
                          ? "—"
                          : `${(
                              Number(customer.inactivityProbability) * 100
                            ).toFixed(1)}%`}
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <button
                            title="View transactions"
                            onClick={() =>
                              handleViewTransactions(customer)
                            }
                            className="text-blue-600 transition hover:text-blue-800 dark:text-blue-400"
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            title="Delete customer"
                            onClick={() =>
                              handleDelete(customer.clientId)
                            }
                            className="text-red-500 transition hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            loading={loading}
            onPageChange={(page) =>
              loadCustomers(page, search.trim())
            }
          />
        </section>

        {/* TRANSACTION MODAL */}

        {selectedCustomer && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedCustomer(null)}
          >
            <div
              className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Customer Transactions
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Customer {selectedCustomer.clientId}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X size={22} />
                </button>
              </div>

              <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                Showing {firstTransactionNumber}–{lastTransactionNumber} of{" "}
                {transactionTotal} transactions
              </p>

              {transactionLoading ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  Loading transactions...
                </p>
              ) : transactions.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  No transactions found for this customer.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 dark:border-gray-700">
                      <tr className="text-gray-500 dark:text-gray-400">
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Type</th>
                        <th className="px-3 py-3">Operation</th>
                        <th className="px-3 py-3">Amount</th>
                        <th className="px-3 py-3">Balance</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactions.map((transaction) => (
                        <tr
                          key={transaction.transactionId}
                          className="border-b last:border-0 dark:border-gray-800"
                        >
                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {transaction.transactionDate}
                          </td>

                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {transaction.transactionType}
                          </td>

                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {transaction.operation || "—"}
                          </td>

                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {transaction.amount}
                          </td>

                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {transaction.balance}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <Pagination
                page={transactionPage}
                totalPages={transactionTotalPages}
                loading={transactionLoading}
                onPageChange={(page) =>
                  loadTransactions(selectedCustomer, page)
                }
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
