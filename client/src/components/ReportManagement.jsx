import React, { useState, useEffect } from "react";
import axios from "axios";

const ReportManagement = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get("http://localhost:3001/report");
      const data = response.data;
      if (Array.isArray(data)) {
        const formattedReports = data.map(report => ({
          ...report,
          reason: report.reason.charAt(0).toUpperCase() + report.reason.slice(1) // Capitalize the reason
        }));
        setReports(formattedReports);
      } else {
        console.error("Expected an array of reports:", data);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  const handleDeleteReport = async (reportId) => {
    try {
      await axios.delete(`http://localhost:3001/report/${reportId}`);
      setReports(reports.filter((report) => report.reportId !== reportId));
    } catch (error) {
      console.error("Error deleting report:", error);
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      const response = await axios.put(
        `http://localhost:3001/report/${reportId}`,
        { status: "Resolved" }
      );
      setReports(
        reports.map((report) =>
          report.reportId === reportId ? response.data : report
        )
      );
    } catch (error) {
      console.error("Error resolving report:", error);
    }
  };

  const toggleDetails = (reportId) => {
    setReports(
      reports.map((report) =>
        report.reportId === reportId ? { ...report, expanded: !report.expanded } : report
      )
    );
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Report Management</h2>
      {reports.length > 0 ? (
        <ul>
          {reports.map((report) => (
            <li key={report.reportId} className="border-b border-gray-300 py-4">
              <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleDetails(report.reportId)}>
                <div>
                  <strong>Report ID:</strong> {report.reportId}
                  <br />
                  <strong>Reason:</strong> {report.reason}
                  <br />
                  <strong>Status:</strong>{" "}
                  <span
                    className={`font-semibold ${
                      report.status === "Resolved" ? "text-green-600" : "text-blue-600"
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
                <button className="text-xs bg-gray-200 text-gray-600 py-1 px-2 rounded">
                  {report.expanded ? "Collapse" : "Expand"}
                </button>
              </div>
              {report.expanded && (
                <div className="mt-2">
                  <p>
                    <strong>Listing ID:</strong> {report.listingId}
                    <br />
                    <strong>User ID:</strong> {report.userId}
                    <br />
                    <strong>Description:</strong> {report.description}
                    <br />
                    <strong>Date:</strong>{" "}
                    {new Date(report.date).toLocaleString()}
                  </p>
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => handleResolveReport(report.reportId)}
                      className="bg-green-800 text-white py-1 px-3 rounded hover:bg-green-600 mr-2"
                    >
                      Resolve
                    </button>
                    <button
                      onClick={() => handleDeleteReport(report.reportId)}
                      className="bg-red-600 text-white py-1 px-3 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No reports found.</p>
      )}
    </div>
  );
};

export default ReportManagement;
