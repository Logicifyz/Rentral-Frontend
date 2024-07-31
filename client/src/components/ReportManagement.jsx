import React, { useState, useEffect } from "react";
import axios from "axios";

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);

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

  const handleDeleteReport = async () => {
    try {
      await axios.delete(`http://localhost:3001/report/${reportToDelete}`);
      setReports(reports.filter((report) => report.reportId !== reportToDelete));
      setShowDeleteModal(false);
      setReportToDelete(null);
    } catch (error) {
      console.error("Error deleting report:", error);
    }
  };

  const handleResolveReport = async (reportId, currentStatus) => {
    try {
      const newStatus = currentStatus === "Resolved" ? "Pending" : "Resolved";
      const response = await axios.put(
        `http://localhost:3001/report/${reportId}`,
        { status: newStatus }
      );
      setReports(
        reports.map((report) =>
          report.reportId === reportId ? { ...report, status: newStatus } : report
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

  const showDeleteConfirmation = (reportId) => {
    setReportToDelete(reportId);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setReportToDelete(null);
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
                      onClick={() => handleResolveReport(report.reportId, report.status)}
                      className={`py-1 px-3 rounded mr-2 ${
                        report.status === "Resolved" ? "bg-yellow-600 hover:bg-yellow-700" : "bg-green-800 hover:bg-green-600"
                      } text-white`}
                    >
                      {report.status === "Resolved" ? "Re-Open" : "Resolve"}
                    </button>
                    <button
                      onClick={() => showDeleteConfirmation(report.reportId)}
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

      {showDeleteModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="fixed inset-0 bg-gray-700 opacity-75"></div>
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto relative">
            <h2 className="text-2xl font-semibold mb-4">Confirm Deletion</h2>
            <p>Are you sure you want to delete this report?</p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={closeDeleteModal}
                className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-700 mr-2"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteReport}
                className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportManagement;
