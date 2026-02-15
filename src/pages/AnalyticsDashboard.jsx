import { useState, useEffect } from "react";
import {
  BarChart,
  MessageSquare,
  TrendingUp,
  Activity,
  Calendar,
  Download
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { getAnalytics } from "../services/medicalLogic";

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [dateRange, setDateRange] = useState("week");

  useEffect(() => {
    // Load analytics from service
    const data = getAnalytics();
    setAnalytics(data);
  }, []);

  const downloadReport = () => {
    if (!analytics) return;

    const reportData = {
      generatedAt: new Date().toISOString(),
      dateRange,
      summary: {
        totalChats: analytics.totalChats,
        uniqueSymptoms: analytics.uniqueSymptoms,
        mostCommon: Object.entries(analytics.symptomFrequency).sort(
          (a, b) => b[1] - a[1]
        )[0]
      },
      symptomFrequency: analytics.symptomFrequency,
      chats: analytics.chats
    };

    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2))
    );
    element.setAttribute("download", `medical-analytics-${new Date().getTime()}.json`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!analytics) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <BarChart className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </DashboardLayout>
    );
  }

  const topSymptoms = Object.entries(analytics.symptomFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-slate-300 mt-2">
            Insights into your health consultations and usage patterns
          </p>
        </div>

        {/* Date Range Filter */}
        <div className="flex gap-4 mb-8">
          {["day", "week", "month", "all"].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                dateRange === range
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-600"
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
          <button
            onClick={downloadReport}
            className="ml-auto flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all"
          >
            <Download size={18} />
            Download Report
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Chats */}
          <div className="bg-gradient-to-br from-blue-600 to-sky-700 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold opacity-90">Total Conversations</h3>
              <MessageSquare size={24} className="opacity-70" />
            </div>
            <p className="text-4xl font-bold">{analytics.totalChats}</p>
            <p className="text-blue-100 text-sm mt-2">Health consultations</p>
          </div>

          {/* Unique Symptoms */}
          <div className="bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold opacity-90">Unique Symptoms</h3>
              <Activity size={24} className="opacity-70" />
            </div>
            <p className="text-4xl font-bold">{analytics.uniqueSymptoms}</p>
            <p className="text-teal-100 text-sm mt-2">Conditions discussed</p>
          </div>

          {/* Engagement */}
          <div className="bg-gradient-to-br from-purple-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold opacity-90">Engagement</h3>
              <TrendingUp size={24} className="opacity-70" />
            </div>
            <p className="text-4xl font-bold">
              {analytics.totalChats > 0
                ? Math.round((analytics.totalChats / (analytics.totalChats + 1)) * 100)
                : 0}
              %
            </p>
            <p className="text-purple-100 text-sm mt-2">User engagement rate</p>
          </div>
        </div>

        {/* Top Symptoms */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Most Discussed Symptoms */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <BarChart className="text-blue-600" size={28} />
              <h2 className="text-2xl font-bold text-gray-800">Top 5 Symptoms</h2>
            </div>

            {topSymptoms.length > 0 ? (
              <div className="space-y-4">
                {topSymptoms.map(([symptom, count], index) => {
                  const percentage = (count / analytics.totalChats) * 100;
                  return (
                    <div key={symptom}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-bold text-sm">
                            {index + 1}
                          </span>
                          <span className="font-semibold text-gray-700 capitalize">
                            {symptom.replace(/_/g, " ")}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-600">
                          {count} time{count !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-gradient-to-r from-blue-600 to-teal-500 h-2.5 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No data available yet. Start chatting to generate analytics!
              </p>
            )}
          </div>

          {/* Statistics */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="text-teal-600" size={28} />
              <h2 className="text-2xl font-bold text-gray-800">Statistics</h2>
            </div>

            <div className="space-y-4">
              <div className="border-l-4 border-blue-600 pl-4 py-2">
                <p className="text-gray-600 text-sm">Average Queries Per Day</p>
                <p className="text-2xl font-bold text-gray-800">
                  {analytics.totalChats > 0 ? (analytics.totalChats / 7).toFixed(1) : 0}
                </p>
              </div>

              <div className="border-l-4 border-teal-600 pl-4 py-2">
                <p className="text-gray-600 text-sm">Most Common Symptom</p>
                <p className="text-2xl font-bold text-gray-800 capitalize">
                  {topSymptoms.length > 0 ? topSymptoms[0][0].replace(/_/g, " ") : "None"}
                </p>
              </div>

              <div className="border-l-4 border-purple-600 pl-4 py-2">
                <p className="text-gray-600 text-sm">Last Consultation</p>
                <p className="text-2xl font-bold text-gray-800">
                  {analytics.chats.length > 0
                    ? new Date(analytics.chats[analytics.chats.length - 1].timestamp).toLocaleDateString()
                    : "Never"}
                </p>
              </div>

              <div className="border-l-4 border-green-600 pl-4 py-2">
                <p className="text-gray-600 text-sm">Health Topics Covered</p>
                <p className="text-2xl font-bold text-gray-800">{analytics.uniqueSymptoms}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Consultations</h2>

          {analytics.chats.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Symptom</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.chats.slice(-10).reverse().map((chat, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 capitalize font-medium text-gray-800">
                        {chat.symptom.replace(/_/g, " ")}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          chat.responseType === "medical"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}>
                          {chat.responseType === "medical" ? "Medical" : "General"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(chat.timestamp).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(chat.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No consultation history yet
            </p>
          )}
        </div>

        {/* Insights */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-teal-50 rounded-2xl p-6 border-l-4 border-blue-600">
          <h3 className="text-lg font-bold text-gray-800 mb-3">💡 Health Insights</h3>
          <ul className="space-y-2 text-gray-700">
            {analytics.totalChats === 0 ? (
              <li>Start having consultations to generate insights!</li>
            ) : (
              <>
                <li>
                  ✓ You've had <strong>{analytics.totalChats}</strong> health consultations
                </li>
                <li>
                  ✓ Most common concern: <strong>{topSymptoms.length > 0 ? topSymptoms[0][0].replace(/_/g, " ") : "None"}</strong>
                </li>
                <li>
                  ✓ You're tracking <strong>{analytics.uniqueSymptoms}</strong> different health topics
                </li>
                <li>
                  ✓ Keep using this tool for better health awareness, but always consult a doctor
                  for professional medical advice
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
}
