import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ThemeToggle from "../components/ThemeToggle";
import {
  predictions,
  topDrivers,
  riskCounts,
  riskColors,
} from "../data/samplePredictions";

const sortedPredictions = [...predictions].sort(
  (a, b) => b.churnProbability - a.churnProbability
);

const riskStyles = {
  HIGH: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400",
  MEDIUM: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400",
  LOW: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400",
};

const cardClass =
  "rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900";

function Predictions() {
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
            Predictions
          </h2>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Showing sample data until the prediction model is connected.
          </p>
        </div>

        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {riskCounts.map((item) => (
          <div key={item.name} className={cardClass}>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.name} Risk Customers
            </p>
            <h3
              className="mt-3 text-3xl font-bold"
              style={{ color: riskColors[item.name] }}
            >
              {item.value}
            </h3>
          </div>
        ))}
      </div>

      <div className={cardClass + " mt-8"}>
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
          Top Churn Drivers
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Features that push customers toward churning the most.
        </p>

        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topDrivers} layout="vertical">
              <XAxis type="number" stroke="#9ca3af" />
              <YAxis
                type="category"
                dataKey="feature"
                width={170}
                stroke="#9ca3af"
              />
              <Tooltip />
              <Bar dataKey="impact" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={cardClass + " mt-8"}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                <th className="p-3">Customer ID</th>
                <th className="p-3">Churn Probability</th>
                <th className="p-3">Risk Level</th>
                <th className="p-3">Predicted On</th>
              </tr>
            </thead>

            <tbody>
              {sortedPredictions.map((prediction) => (
                <tr
                  key={prediction.clientId}
                  className="border-b border-gray-100 text-gray-700 transition hover:bg-green-50/60 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800/70"
                >
                  <td className="p-3">{prediction.clientId}</td>

                  <td className="p-3 font-medium text-slate-700 dark:text-gray-200">
                    {(prediction.churnProbability * 100).toFixed(1)}%
                  </td>

                  <td className="p-3">
                    <span
                      className={
                        "rounded-full px-3 py-1 text-xs font-medium " +
                        riskStyles[prediction.riskLevel]
                      }
                    >
                      {prediction.riskLevel}
                    </span>
                  </td>

                  <td className="p-3">{prediction.predictedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Predictions;