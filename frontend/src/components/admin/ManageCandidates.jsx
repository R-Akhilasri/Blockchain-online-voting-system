import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle,
  XCircle,
  Trash2,
  User,
  Search
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function ManageCandidates() {

  const [candidates, setCandidates] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");


  // ============================
  // LOAD CANDIDATES
  // ============================

  useEffect(() => {
    loadCandidates();
  }, []);


  const loadCandidates = async () => {

    try {

      const res = await axios.get(`${API}/candidates`);

      // setCandidates(res.data);
      // setFiltered(res.data);
      const sorted = res.data.sort(
  (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
);

setCandidates(sorted);
setFiltered(sorted);

    } catch (err) {

      console.error(err);

    }

  };


  // ============================
  // SEARCH + FILTER
  // ============================

  useEffect(() => {

    let data = candidates;

    if (search)
      data = data.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
      );

    if (filter !== "all")
      data = data.filter(c => c.status === filter);

    setFiltered(data);

  }, [search, filter, candidates]);


  // ============================
  // APPROVE
  // ============================

  const approveCandidate = async (id) => {

    await axios.put(`${API}/candidates/approve/${id}`);

    loadCandidates();

  };


  // ============================
  // REJECT
  // ============================

  const rejectCandidate = async (id) => {

    await axios.put(`${API}/candidates/reject/${id}`);

    loadCandidates();

  };


  // ============================
  // DELETE
  // ============================

  const deleteCandidate = async (id) => {

    if (!window.confirm("Delete candidate?")) return;

    await axios.delete(`${API}/candidates/${id}`);

    loadCandidates();

  };

  const stats = {
  total: candidates.length,
  approved: candidates.filter(c => c.status === "approved").length,
  rejected: candidates.filter(c => c.status === "rejected").length
};

  // ============================
  // STATUS COLOR
  // ============================

  const statusColor = (status) => {

    switch (status) {

      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }

  };


  // ============================
  // UI
  // ============================

  return (

    <div className="p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}

      <h1 className="text-2xl font-bold mb-4">
        Manage Candidates
      </h1>
      {/* STATS */}

<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

  <div className="bg-white shadow rounded-xl p-5 text-center">
    <p className="text-2xl font-bold">{stats.total}</p>
    <p className="text-gray-500 text-sm">Total Candidates</p>
  </div>

  <div className="bg-green-50 shadow rounded-xl p-5 text-center">
    <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
    <p className="text-gray-500 text-sm">Approved Candidates</p>
  </div>

  <div className="bg-red-50 shadow rounded-xl p-5 text-center">
    <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
    <p className="text-gray-500 text-sm">Rejected Candidates</p>
  </div>

</div>

      {/* SEARCH + FILTER */}

      <div className="flex gap-3 mb-4">

        <div className="flex items-center bg-white border px-3 py-2 rounded-lg w-80">

          <Search size={18} className="text-gray-400"/>

          <input
            className="ml-2 outline-none w-full"
            placeholder="Search candidate..."
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
          />

        </div>


        <select
          value={filter}
          onChange={(e)=>setFilter(e.target.value)}
          className="border px-3 py-2 rounded-lg bg-white"
        >

          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>

        </select>

      </div>


      {/* TABLE */}

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>

              <th className="p-4 text-left">Candidate</th>

              <th className="p-4 text-left">Party</th>

              <th className="p-4 text-left">Election</th>

              <th className="p-4 text-center">Status</th>

              <th className="p-4 text-center">Actions</th>

            </tr>

          </thead>


          <tbody>

            {filtered.map(candidate => (

              <tr key={candidate._id} className="border-t hover:bg-gray-50">

                {/* NAME */}

                <td className="p-4 flex items-center gap-2">

                  <User size={18}/>

                  {candidate.name}

                </td>


                {/* PARTY */}

                <td className="p-4">

                  {candidate.party || "-"}

                </td>


                {/* ELECTION */}

                <td className="p-4">

                  {candidate.election?.title || "-"}

                </td>


                {/* STATUS */}

                <td className="p-4 text-center">

                  <span className={`px-3 py-1 rounded-full text-sm ${statusColor(candidate.status)}`}>

                    {candidate.status}

                  </span>

                </td>


                {/* ACTIONS */}

                <td className="p-4">

                  <div className="flex justify-center gap-2">


                    {candidate.status === "pending" && (

                      <>
                        <button
                          onClick={()=>approveCandidate(candidate._id)}
                          className="p-2 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          <CheckCircle size={18}/>
                        </button>


                        <button
                          onClick={()=>rejectCandidate(candidate._id)}
                          className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          <XCircle size={18}/>
                        </button>
                      </>
                    )}


                    <button
                      onClick={()=>deleteCandidate(candidate._id)}
                      className="p-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                    >
                      <Trash2 size={18}/>
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

}