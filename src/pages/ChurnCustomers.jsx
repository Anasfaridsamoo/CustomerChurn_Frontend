import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ThemeToggle from "../components/ThemeToggle";

const PAGE_SIZE = 25;

const fields = [
  { name: "displayName", label: "Display Name", type: "text" },
  {
    name: "gender",
    label: "Gender",
    required: true,
    options: [["M", "Male"], ["F", "Female"]],
  },
  { name: "birthDate", label: "Birth Date", type: "date", required: true },
  { name: "districtId", label: "District ID", type: "number", required: true },
  { name: "accountId", label: "Account ID", type: "number" },
  { name: "accountCreated", label: "Account Created", type: "date" },
  {
    name: "statementFreq",
    label: "Statement Frequency",
    options: [
      ["MONTHLY", "Monthly"],
      ["WEEKLY", "Weekly"],
      ["AFTER_TRANSACTION", "After Transaction"],
    ],
  },
];

const emptyForm = Object.fromEntries(fields.map((f) => [f.name, ""]));

const customerToForm = (customer) =>
  Object.fromEntries(fields.map((f) => [f.name, customer[f.name] ?? ""]));

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const greenButton =
  "rounded-lg bg-green-600 px-5 py-2.5 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60";

const pageButton =
  "flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800";

const iconButton = "transition hover:text-green-600 dark:hover:text-green-400";

const modalTitles = {
  add: "Add New Customer",
  edit: "Edit Customer",
  view: "Customer Details",
};

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [modalType, setModalType] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchCustomers = async (page = currentPage, searchValue = search) => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/customers", {
        params: { page, size: PAGE_SIZE, search: searchValue.trim() },
      });

      setCustomers(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError("Unable to load customers. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => fetchCustomers(currentPage, search), 300);
    return () => clearTimeout(timeout);
  }, [currentPage, search]);

  const closeModal = () => {
    setModalType(null);
    setSelected(null);
    setForm(emptyForm);
    setFormError("");
  };

  const openAddModal = () => {
    closeModal();
    setModalType("add");
  };

  const openModal = async (type, id) => {
    closeModal();
    setModalType(type);

    try {
      const { data } = await api.get(`/customers/${id}`);
      setSelected(data);
      setForm(customerToForm(data));
    } catch (err) {
      console.error("Error fetching customer:", err);
      setFormError("Unable to load customer details.");
    }
  };

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const customerData = {
      ...form,
      displayName: form.displayName.trim() || null,
      districtId: Number(form.districtId),
      accountId: form.accountId ? Number(form.accountId) : null,
      accountCreated: form.accountCreated || null,
      statementFreq: form.statementFreq || null,
    };

    try {
      setSaving(true);
      setFormError("");

      if (modalType === "add") {
        await api.post("/customers", customerData);
      } else {
        await api.put(`/customers/${selected.clientId}`, customerData);
      }

      closeModal();
      setSearch("");
      setCurrentPage(0);
      await fetchCustomers(0, "");
    } catch (err) {
      console.error("Error saving customer:", err);
      setFormError(
        err.response?.data?.message ||
          "Unable to save customer. Please check the entered information."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);

      if (customers.length === 1 && currentPage > 0) {
        setCurrentPage(currentPage - 1);
      } else {
        await fetchCustomers();
      }
    } catch (err) {
      console.error("Error deleting customer:", err);
      alert(err.response?.data?.message || "Could not delete customer.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 transition-colors dark:bg-gray-950 md:p-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
          >
            <LayoutDashboard size={18} />
            Back to Dashboard
          </Link>

          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Customers
          </h2>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Manage your customer records
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            onClick={openAddModal}
            className={greenButton + " flex items-center gap-2 py-3"}
          >
            <Plus size={18} />
            Add Customer
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
        <div className="relative mb-6 max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by customer name or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(0);
            }}
            className={inputClass + " py-3 pl-10"}
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500 dark:text-gray-400">
            Loading customers...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="mb-3 text-red-500">{error}</p>
            <button
              onClick={() => fetchCustomers()}
              className="text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                    <th className="p-3">Customer ID</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Gender</th>
                    <th className="p-3">District</th>
                    <th className="p-3">Account ID</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr
                      key={customer.clientId}
                      className="border-b border-gray-100 text-gray-700 transition hover:bg-green-50/60 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800/70"
                    >
                      <td className="p-3">{customer.clientId}</td>
                      <td className="p-3 font-medium text-slate-700 dark:text-gray-200">
                        {customer.displayName || "—"}
                      </td>
                      <td className="p-3">{customer.gender}</td>
                      <td className="p-3">{customer.districtId}</td>
                      <td className="p-3">{customer.accountId ?? "—"}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                          <button
                            title="View"
                            onClick={() => openModal("view", customer.clientId)}
                            className={iconButton}
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => openModal("edit", customer.clientId)}
                            className={iconButton}
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            title="Delete"
                            onClick={() => handleDelete(customer.clientId)}
                            className="text-red-500 transition hover:text-red-700 dark:hover:text-red-400"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {customers.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-8 text-center text-gray-500 dark:text-gray-400"
                      >
                        No customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-5 dark:border-gray-700 sm:flex-row">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total matching customers:{" "}
                <span className="font-semibold text-slate-700 dark:text-gray-200">
                  {totalElements}
                </span>
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 0}
                  className={pageButton}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="text-sm text-slate-600 dark:text-gray-400">
                  Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  className={pageButton}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-100 bg-white p-6 shadow-xl transition-colors dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {modalTitles[modalType]}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-500 transition hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400"
              >
                <X size={22} />
              </button>
            </div>

            {modalType === "view" ? (
              selected ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {[
                    ["Customer ID", selected.clientId],
                    ...fields.map((f) => [f.label, selected[f.name]]),
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {label}
                      </p>
                      <p className="mt-1 font-medium text-slate-800 dark:text-gray-200">
                        {value ?? "—"}
                      </p>
                    </div>
                  ))}

                  <div className="col-span-full flex justify-end pt-4">
                    <button onClick={closeModal} className={greenButton}>
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-center text-gray-500 dark:text-gray-400">
                  {formError || "Loading customer details..."}
                </p>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {fields.map((f) => (
                    <div key={f.name}>
                      <label className={labelClass}>
                        {f.label}
                        {f.required && " *"}
                      </label>

                      {f.options ? (
                        <select
                          name={f.name}
                          required={f.required}
                          value={form[f.name]}
                          onChange={handleInputChange}
                          className={inputClass}
                        >
                          <option value="">Select {f.label.toLowerCase()}</option>
                          {f.options.map(([value, text]) => (
                            <option key={value} value={value}>
                              {text}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={f.type}
                          name={f.name}
                          required={f.required}
                          value={form[f.name]}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {formError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || (modalType === "edit" && !selected)}
                    className={greenButton}
                  >
                    {saving
                      ? "Saving..."
                      : modalType === "add"
                        ? "Save Customer"
                        : "Update Customer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;