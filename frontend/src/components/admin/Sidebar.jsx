import React from "react";
import {
  LayoutDashboard,
  Vote,
  Users,
  BarChart3
} from "lucide-react";

export default function Sidebar({tab,setTab}){

  const Item = ({id,label,icon}) => (

    <div
      onClick={()=>setTab(id)}
      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer 
      ${tab===id
        ? "bg-blue-600 text-white"
        : "hover:bg-gray-200"
      }`}
    >
      {icon}
      {label}
    </div>
  );

  return(

    <div className="w-64 bg-white shadow-lg p-4">

      <h1 className="text-2xl font-bold mb-6">
        Admin Panel
      </h1>

      <div className="space-y-2">

        <Item
          id="dashboard"
          label="Dashboard"
          icon={<LayoutDashboard size={18}/>}
        />

        <Item
          id="elections"
          label="Manage Elections"
          icon={<Vote size={18}/>}
        />

        <Item
          id="candidates"
          label="Manage Candidates"
          icon={<Users size={18}/>}
        />
        
        <Item
          id="voters"
          label="Manage Voters"
          icon={<Users size={18}/>}
        />

        <Item
          id="results"
          label="Results"
          icon={<BarChart3 size={18}/>}
        />
      
      </div>

    </div>

  );
}