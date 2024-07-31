import React, { useState } from 'react';
import Sidebar from "../components/StaffSideBar";
import ReportManagement from '../components/ReportManagement';
import ItemList from '../components/ItemList';

const StaffOnly = () => {
  const [view, setView] = useState('listings');

  const renderView = () => {
    switch (view) {
      case 'gallery':
        return <ItemList />;
      case 'reportmanagement':
        return <ReportManagement />;
      default:
        return <ReportManagement />;
    }
  };

  return (
    <div className="flex">
      <Sidebar setView={setView} />
      <div className="w-2/3 p-4 ml-64">
        {renderView()}
      </div>
    </div>
  );
};

export default StaffOnly;
