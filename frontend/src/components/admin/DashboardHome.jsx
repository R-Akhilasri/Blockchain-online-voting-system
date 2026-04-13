
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  Vote,
  UserCheck,
  CheckCircle,
  Clock,
  BarChart3,
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function DashboardHome() {
  const [stats, setStats] = useState({
    voters: 0,
    elections: 0,
    candidates: 0,
    votes: 0,
    active: 0,
    completed: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

 const loadStats = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await axios.get(`${API}/admin/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // const elections = res.data.electionsList || [];

   

    setStats(res.data);
  
    setLoading(false);
  } catch (err) {
    console.error(err);
    setLoading(false);
  }
};

  const Card = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl shadow-sm border p-5 hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>

          <h2 className="text-3xl font-bold mt-1 text-gray-800">
            {loading ? "..." : value}
          </h2>
        </div>

        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="text-white" size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      {/* Header */}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard Overview
        </h1>

        <p className="text-gray-500">
          Welcome to Admin Dashboard Analytics
        </p>
      </div>

      {/* Stats Grid */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        <Card
          title="Total Voters"
          value={stats.voters}
          icon={Users}
          color="bg-blue-500"
        />

        <Card
          title="Total Elections"
          value={stats.elections}
          icon={Vote}
          color="bg-purple-500"
        />

        <Card
          title="Total Candidates"
          value={stats.candidates}
          icon={UserCheck}
          color="bg-indigo-500"
        />

        <Card
          title="Total Votes"
          value={stats.votes}
          icon={BarChart3}
          color="bg-green-500"
        />

        <Card
          title="Active Elections"
          value={stats.active}
          icon={Clock}
          color="bg-yellow-500"
        />

        <Card
          title="Completed Elections"
          value={stats.completed}
          icon={CheckCircle}
          color="bg-gray-700"
        />

      </div>

    </div>
  );
}