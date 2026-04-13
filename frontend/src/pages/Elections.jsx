import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";


const Elections = () => {
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [appliedStatus, setAppliedStatus] = useState({});  
const [votedStatus, setVotedStatus] = useState({});

  const formatDate = (date) => {
    if (!date) return "Not Set";

    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return "Invalid Date";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // 🔗 Fetch Elections From Backend
  useEffect(() => {
    const fetchElections = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/elections"
        );
        setElections(res.data);
      } catch (err) {
        console.log("Backend not connected");
      }
    };

    fetchElections();
  }, []);

  const fetchVotedStatus = async () => {
  const result = {};

  for (const election of elections) {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/votes/check/${election._id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      result[election._id] = res.data.hasVoted;
    } catch (error) {
      console.log("Vote check failed");
    }
  }

  setVotedStatus(result);
};
  // ✅ STEP 5 — Add function to fetch applied status for each election
    const fetchAppliedStatus = async () => {
    
const userId = localStorage.getItem("userId");
    const result = {};

    for (const election of elections) {

      const res = await axios.get(
        `http://localhost:5000/api/candidates/check/${election._id}/${userId}`
      );

      result[election._id] = res.data;
    }

    setAppliedStatus(result);
  };

  // ✅ STEP 6 — paste this useEffect HERE
 useEffect(() => {

  if (elections.length > 0) {
    fetchAppliedStatus();
    fetchVotedStatus();
  }

}, [elections]);

  // 🔎 Search + Filter
  const filteredElections = elections.filter((election) => {
    const matchesSearch = election.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || election.status === filter;

    return matchesSearch && matchesFilter;
  });

  const badgeStyle = (status) => {
    if (status === "live")
      return "bg-green-100 text-green-700";
    if (status === "upcoming")
      return "bg-yellow-100 text-yellow-700";
    return "bg-gray-200 text-gray-600";
  };

const getElectionStatus = (election) => {
  const now = new Date();
  const start = new Date(election.startDate);
  const end = new Date(election.endDate);

  if (now < start) return "upcoming";
  if (now >= start && now <= end) return "live";
  return "completed";
};

  return (
    <div className="min-h-screen bg-gray-50 px-10 py-8">
      <h1 className="text-3xl font-bold mb-2">Elections</h1>
      <p className="text-gray-500 mb-6">
        Browse active, upcoming, and completed elections.
      </p>

      {/* 🔎 Search + Filter */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <input
          type="text"
          placeholder="Search elections..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-1/3 px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <div className="flex gap-3">
          {["all", "live", "upcoming", "completed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                filter === status
                  ? "bg-blue-900 text-white"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* 🗳️ Election Cards */}
      <motion.div
        initial={false}
        animate="visible"
        variants={{
          hidden: {},
          // visible: {
          //   transition: {
          //     staggerChildren: 0.3,
          //   },
          // },
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredElections.map((election) => (
          <motion.div
            key={election._id}
            variants={{
              hidden: {
                opacity: 0,
                y: 40,
                scale: 0.95,
              },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
              },
            }}
            whileHover={{
              scale: 1.04,
              y: -8,
              transition: { type: "spring", stiffness: 300 },
            }}
            whileTap={{ scale: 0.97 }}
            // transition={{
            //   type: "spring",
            //   stiffness: 120,
            //   damping: 15,
            // }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl transition-all duration-300"
          >
            {/* Badge */}
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${badgeStyle(getElectionStatus(election))}`}
            >
              {getElectionStatus(election).toUpperCase()}
            </span>

            {/* Title */}
            <h3 className="text-lg font-semibold mt-3">
              {election.title}
            </h3>

            {/* Description */}
            <p className="text-gray-500 text-sm mb-4">
              {election.description}
            </p>

            {/* Stats */}
            <div className="flex justify-between text-sm mb-4">
              <div>
                <p className="font-bold">
                  {election.voters?.toLocaleString()}
                </p>
                <p className="text-gray-400">Voters</p>
              </div>
              <div>
                <p className="font-bold">
                  {election.votes?.toLocaleString()}
                </p>
                <p className="text-gray-400">Votes</p>
              </div>
              <div>
                <p className="font-bold">
  {Number(election.turnout).toFixed(2)}%
</p>
                <p className="text-gray-400">Turnout</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 h-2 rounded-full mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${election.turnout}%` }}
                transition={{ duration: 0.8 }}
                className="bg-emerald-500 h-2 rounded-full"
              />
            </div>

            {/* 📅 Dates */}
            <div className="flex justify-between text-sm text-gray-500 mb-5">
              <div>
                <p className="font-medium text-gray-600">Start</p>
                <p>{formatDate(election.startDate)}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">End</p>
                <p>{formatDate(election.endDate)}</p>
              </div>
            </div>

            {/* Buttons */}

{/* Buttons */}
{(() => {
  const status = getElectionStatus(election);

  if (status === "live") {

  // If user already voted
  if (votedStatus[election._id]) {
    return (
      <button
        disabled
        className="w-full bg-green-500 text-white py-2 rounded-lg font-semibold cursor-not-allowed"
      >
        Already Voted
      </button>
    );
  }

  // If user has not voted
  return (
    <button
      onClick={() => navigate(`/vote/${election._id}`)}
      className="w-full bg-blue-900 hover:bg-blue-800 text-white py-2 rounded-lg font-semibold"
    >
      Cast Your Vote →
    </button>
  );
}

 if (status === "upcoming") {

  // ✅ check if already applied
  if (appliedStatus[election._id]?.applied) {

    return (
      <button
        disabled
        className="w-full bg-yellow-500 text-white py-2 rounded-lg font-semibold cursor-not-allowed"
      >
        Application Pending Approval
      </button>
    );

  }

  // ✅ if not applied
  return (
    <button
      onClick={() => navigate(`/apply/${election._id}`)}
      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg font-semibold"
    >
      Apply as Candidate
    </button>
  );
}

  return (
    <button
      onClick={() => navigate(`/results`)}
      className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold"
    >
      View Results
    </button>
  );
})()}
            
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Elections;
