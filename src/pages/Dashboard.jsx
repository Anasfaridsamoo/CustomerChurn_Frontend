import { LayoutDashboard, Users, TrendingUp, Settings, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api, { clearAuth } from "../services/api";
import ThemeToggle from "../components/ThemeToggle";
import {
  predictions,
  monthlyChurn,
  riskCounts,
  riskColors,
} from "../data/samplePredictions";

const total = predictions.length;
const highRisk = predictions.filter((p) => p.riskLevel === "HIGH").length;
const likelyToChurn = predictions.filter((p) => p.churnProbability >= 0.5).length;
const churnPercent = (likelyToChurn / total) * 100;

const topAtRisk = [...predictions]
  .sort((a, b) => b.churnProbability - a.churnProbability)
  .slice(0, 5);

const summaryCards = [
  { title: "Total Customers", value: total },
  { title: "At-Risk Customers", value: highRisk },
  { title: "Predicted Churn", value: `${churnPercent.toFixed(1)}%` },
  { title: "Retention Rate", value: `${(100 - churnPercent).toFixed(1)}%` },
];

const cardClass =
  "rounded-xl border border-gray-100 bg-white shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900";

const titleClass = "text-lg font-semibold text-slate-800 dark:text-white";

const navClass =
  "flex items-center gap-3 rounded-lg p-3 text-gray-300 transition hover:bg-slate-800 hover:text-green-400";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout", {
        refreshToken: localStorage.getItem("refreshToken"),
      });
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      clearAuth();
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 transition-colors dark:bg-gray-950">
      <aside className="hidden w-64 shrink-0 bg-slate-900 p-6 text-white md:block">
        <h1 className="mb-10 text-2xl font-bold text-green-400">
          customerChurn
        </h1>

        <nav className="space-y-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg bg-green-600 p-3 text-white transition hover:bg-green-700"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link to="/customers" className={navClass}>
            <Users size={20} />
            Customers
          </Link>

          <Link to="/predictions" className={navClass}>
            <TrendingUp size={20} />
            Predictions
          </Link>
        </nav>

        <div className="mt-16 space-y-3 border-t border-slate-700 pt-5">
          <div className="flex items-center gap-3 p-3 text-gray-300">
            <Settings size={20} />
            Settings
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg p-3 text-gray-300 transition hover:bg-red-600 hover:text-white"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 transition-colors md:p-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
              Dashboard
            </h2>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Showing sample data until the prediction model is connected.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((item) => (
            <div key={item.title} className={cardClass + " p-6"}>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.title}
              </p>
              <h3 className="mt-3 text-3xl font-bold text-green-700 dark:text-green-400">
                {item.value}
              </h3>
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className={cardClass + " p-6 lg:col-span-2"}>
            <h3 className={titleClass}>Churn Rate Trend (%)</h3>

            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyChurn}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#9ca3af55" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#16a34a"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={cardClass + " p-6"}>
            <h3 className={titleClass}>Customers by Risk Level</h3>

            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskCounts}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                  >
                    {riskCounts.map((item) => (
                      <Cell key={item.name} fill={riskColors[item.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className={cardClass + " mt-8 p-6"}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className={titleClass}>Top At-Risk Customers</h3>
            <Link
              to="/predictions"
              className="text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              View all
            </Link>
          </div>

          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                <th className="p-3">Customer ID</th>
                <th className="p-3">Churn Probability</th>
                <th className="p-3">Risk Level</th>
              </tr>
            </thead>

            <tbody>
              {topAtRisk.map((p) => (
                <tr
                  key={p.clientId}
                  className="border-b border-gray-100 text-gray-700 dark:border-gray-800 dark:text-gray-300"
                >
                  <td className="p-3">{p.clientId}</td>
                  <td className="p-3 font-medium">
                    {(p.churnProbability * 100).toFixed(1)}%
                  </td>
                  <td className="p-3">{p.riskLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;