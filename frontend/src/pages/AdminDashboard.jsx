import React, { useState } from "react";
import Sidebar from "../components/admin/Sidebar";
import DashboardHome from "../components/admin/DashboardHome";
import ManageElections from "../components/admin/ManageElections";
import ManageCandidates from "../components/admin/ManageCandidates";
import ManageResults from "../components/admin/ManageResults";
import ManageVoters from "../components/admin/ManageVoters";

export default function AdminDashboard() {

  const [tab, setTab] = useState("dashboard");

  const renderTab = () => {

    switch(tab){

      case "dashboard":
        return <DashboardHome/>

      case "elections":
        return <ManageElections/>

      case "candidates":
        return <ManageCandidates/>

      case "voters":  
        return <ManageVoters/>

      case "results":
        return <ManageResults/>

      default:
        return <DashboardHome/>
    }
  };

  return (

    <div className="flex h-screen bg-gray-100">

      <Sidebar tab={tab} setTab={setTab}/>

      <div className="flex-1 p-6 overflow-auto">

        {renderTab()}

      </div>

    </div>

  );
}