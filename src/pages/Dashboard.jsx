
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Activity,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { getAllCustomers, logout } from "../services/api";
import ThemeToggle from "../components/ThemeToggle";

const formatPercent = (value) =>
  `${(Number(value || 0) * 100).toFixed(1)}%`;

const cardClass =
  "rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900";

export default function Dashboard() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getAllCustomers();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Could not load customer data. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const stats = useMemo(() => {
    const predicted = customers.filter(
      (customer) => customer.inactivityProbability != null
    );

    const high = predicted.filter(
      (customer) => customer.riskCategory === "HIGH"
    );

    const moderate = predicted.filter(
      (customer) => customer.riskCategory === "MODERATE"
    );

    const low = predicted.filter(
      (customer) => customer.riskCategory === "LOW"
    );

    const averageProbability = predicted.length
      ? predicted.reduce(
          (sum, customer) =>
            sum + Number(customer.inactivityProbability),
          0
        ) / predicted.length
      : 0;

    return {
      total: customers.length,
      predicted: predicted.length,
      high: high.length,
      moderate: moderate.length,
      low: low.length,
      averageProbability,
    };
  }, [customers]);

  const highRiskCustomers = useMemo(() => {
    return customers
      .filter((customer) => customer.riskCategory === "HIGH")
      .sort(
        (a, b) =>
          Number(b.inactivityProbability || 0) -
          Number(a.inactivityProbability || 0)
      )
      .slice(0, 5);
  }, [customers]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      navigate("/", { replace: true });
    }
  };

  const statCards = [
    {
      label: "Total customers",
      value: stats.total,
      description: "Registered customer records",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/40",
    },
    {
      label: "Customers predicted",
      value: stats.predicted,
      description: "Customers with saved predictions",
      icon: Activity,
      color: "text-indigo-600",
      bg: "bg-indigo-50 dark:bg-indigo-950/40",
    },
    {
      label: "High inactivity risk",
      value: stats.high,
      description: "Customers requiring attention",
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
    {
      label: "Average probability",
      value: formatPercent(stats.averageProbability),
      description: "Across predicted customers",
      icon: TrendingUp,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950/40",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-5 transition-colors dark:bg-gray-950 md:p-10">
      <main className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Overview of customer activity and inactivity risk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle />

            <Link
              to="/customers"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Customers
            </Link>

            <Link
              to="/predictions"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Predictions
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            <span>{error}</span>

            <button
              onClick={loadCustomers}
              className="font-semibold hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="card py-16 text-center">
            <RefreshCw
              className="mx-auto mb-4 animate-spin text-blue-600"
              size={28}
            />
            <p className="text-gray-500 dark:text-gray-400">
              Loading dashboard...
            </p>
          </div>
        ) : (
          <>
            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className={cardClass} key={card.label}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {card.label}
                        </p>

                        <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                          {card.value}
                        </h2>
                      </div>

                      <div className={`rounded-xl p-3 ${card.bg}`}>
                        <Icon size={23} className={card.color} />
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                      {card.description}
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className={cardClass}>
                <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
                  Risk distribution
                </h2>

                {stats.predicted === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No saved predictions are available yet.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {[
                      ["High", stats.high, "bg-red-500"],
                      ["Moderate", stats.moderate, "bg-amber-500"],
                      ["Low", stats.low, "bg-green-500"],
                    ].map(([label, count, color]) => (
                      <div key={label}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-gray-700 dark:text-gray-300">
                            {label} risk
                          </span>

                          <span className="font-semibold text-gray-900 dark:text-white">
                            {count}
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                          <div
                            className={`h-full rounded-full ${color}`}
                            style={{
                              width: `${(count / stats.predicted) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={cardClass}>
                <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
                  Prediction coverage
                </h2>

                <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                  {stats.total
                    ? ((stats.predicted / stats.total) * 100).toFixed(1)
                    : "0.0"}%
                </p>

                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                  {stats.predicted} of {stats.total} customers have a saved
                  prediction.
                </p>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${
                        stats.total
                          ? (stats.predicted / stats.total) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <Link
                  to="/predictions"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Run or review predictions
                  <ArrowRight size={16} />
                </Link>
              </div>
            </section>

            <section className={`${cardClass} mt-8`}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Highest inactivity-risk customers
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Top five customers with the highest saved risk probabilities.
                  </p>
                </div>

                <Link
                  to="/customers"
                  className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  View all customers
                </Link>
              </div>

              {highRiskCustomers.length === 0 ? (
                <p className="py-6 text-sm text-gray-500 dark:text-gray-400">
                  No customers currently have a saved HIGH risk prediction.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                      <tr>
                        <th className="px-3 py-3">Customer ID</th>
                        <th className="px-3 py-3">Name</th>
                        <th className="px-3 py-3">Risk</th>
                        <th className="px-3 py-3">Probability</th>
                      </tr>
                    </thead>

                    <tbody>
                      {highRiskCustomers.map((customer) => (
                        <tr
                          key={customer.clientId}
                          className="border-b last:border-0 dark:border-gray-800"
                        >
                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {customer.clientId}
                          </td>

                          <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                            {customer.displayName || "Unnamed customer"}
                          </td>

                          <td className="px-3 py-3">
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                              HIGH
                            </span>
                          </td>

                          <td className="px-3 py-3 font-semibold text-gray-900 dark:text-white">
                            {formatPercent(customer.inactivityProbability)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
