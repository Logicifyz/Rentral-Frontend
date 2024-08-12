import React, { useState } from "react";
import Sidebar from "../components/StaffSideBar"; // Update import if needed
import ReportManagement from "../components/ReportManagement";
import OrderManagement from "../components/OrderManagement";
import ItemList from "../components/ItemList";
import ItemDetails from "../components/ItemDetail";
import UserList from "../components/StaffSideUsersList";
import RewardManagement from "../components/RewardManagement";
const StaffOnly = () => {
  const [view, setView] = useState("listings");
  const [listingId, setListingId] = useState(null);

  const renderView = () => {
    switch (view) {
      case "gallery":
        return <ItemList setView={setView} setListingId={setListingId} />;
      case "reportmanagement":
        return <ReportManagement />;
      case "ordermanagement":
        return <OrderManagement />;
      case "itemDetails":
        return <ItemDetails listing_id={listingId} />;
      case "rewardmanagement": 
        return <RewardManagement/>;
      case "userlist": // Add case for UserList
        return <UserList />;
      default:
        return <ReportManagement />;
    }
  };

  return (
    <div className="flex">
      <Sidebar setView={setView} />
      <div className="w-2/3 p-4 ml-64">{renderView()}</div>
    </div>
  );
};

export default StaffOnly;
