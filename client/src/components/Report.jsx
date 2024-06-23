// frontend/src/components/Report.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Report = () => {
  const [reports, setReports] = useState([]);
  const [newReport, setNewReport] = useState({ listingId: '', userId: '', reason: '' });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('http://localhost:3001/report'); // Ensure this URL is correct
      const data = response.data;
      if (Array.isArray(data)) {
        setReports(data);
      } else {
        console.error('Expected an array of reports:', data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReport({ ...newReport, [name]: value });
  };

  const handleCreateReport = async () => {
    try {
      const response = await axios.post('http://localhost:3001/report', newReport); // Ensure this URL is correct
      setReports([...reports, response.data]);
      setNewReport({ listingId: '', userId: '', reason: '' });
    } catch (error) {
      console.error('Error creating report:', error);
    }
  };

  const handleDeleteReport = async (reportId) => {
    try {
      await axios.delete(`http://localhost:3001/report/${reportId}`); // Ensure this URL is correct
      setReports(reports.filter((report) => report.reportId !== reportId));
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  return (
    <div>
      <h2>Report Management</h2>
      <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
        <h3>Create a New Report</h3>
        <input
          type="text"
          name="listingId"
          value={newReport.listingId}
          onChange={handleInputChange}
          placeholder="Listing ID"
          style={{ display: 'block', marginBottom: '8px', padding: '8px', width: '100%', boxSizing: 'border-box' }}
        />
        <input
          type="text"
          name="userId"
          value={newReport.userId}
          onChange={handleInputChange}
          placeholder="User ID"
          style={{ display: 'block', marginBottom: '8px', padding: '8px', width: '100%', boxSizing: 'border-box' }}
        />
        <input
          type="text"
          name="reason"
          value={newReport.reason}
          onChange={handleInputChange}
          placeholder="Reason"
          style={{ display: 'block', marginBottom: '8px', padding: '8px', width: '100%', boxSizing: 'border-box' }}
        />
        <button onClick={handleCreateReport} style={{ padding: '8px 16px', cursor: 'pointer' }}>Create Report</button>
      </div>
      <h3>All Reports</h3>
      {Array.isArray(reports) && reports.length > 0 ? (
        <ul>
          {reports.map((report) => (
            <li key={report.reportId} style={{ borderBottom: '1px solid #ccc', padding: '8px 0' }}>
              <p>
                <strong>Report ID:</strong> {report.reportId}<br />
                <strong>Listing ID:</strong> {report.listingId}<br />
                <strong>User ID:</strong> {report.userId}<br />
                <strong>Reason:</strong> {report.reason}<br />
                <strong>Status:</strong> {report.status}<br />
                <strong>Date:</strong> {report.date}
              </p>
              <button onClick={() => handleDeleteReport(report.reportId)} style={{ padding: '4px 8px', cursor: 'pointer' }}>Delete</button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No reports found.</p>
      )}
    </div>
  );
};

export default Report;
