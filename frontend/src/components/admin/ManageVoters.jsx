import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Trash2, Search, Users, Vote, Edit } from "lucide-react";

const API = "http://localhost:5000/api";

export default function ManageVoters() {

  const [voters, setVoters] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isEditOpen, setIsEditOpen] = useState(false);
const [selectedVoter, setSelectedVoter] = useState(null);
const [formData, setFormData] = useState({
  name: "",
  email: "",
  aadhaar: "",
  voterId: ""
});


  useEffect(() => {
    loadVoters();
  }, []);

  const loadVoters = async () => {
    try {
      const res = await axios.get(`${API}/users/voters`);
      setVoters(res.data);
    } catch (err) {
      console.error("Error loading voters:", err);
    }
  };

  // ===============================
  // CALCULATED STATS
  // ===============================
  // TOTAL VOTERS
const totalVoters = voters.length;

// TOTAL VOTES CAST
const totalVotes = voters.reduce((sum, v) => sum + (v.hasVoted || 0), 0);

// VOTERS WHO VOTED
const votedCount = voters.filter(v => (v.hasVoted || 0) > 0).length;

// VOTERS WHO DID NOT VOTE
const activeCount = voters.filter(v => (v.hasVoted || 0) === 0).length;
  // ===============================
  // FILTER + SEARCH
  // ===============================
  const filteredVoters = useMemo(() => {
  return voters.filter((v) => {

    const matchesSearch =
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.email?.toLowerCase().includes(search.toLowerCase()) ||
      v.aadhaar?.includes(search) ||
      v.voterId?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "voted" && (v.hasVoted || 0) > 0) ||
  (statusFilter === "active" && (v.hasVoted || 0) === 0);

    return matchesSearch && matchesStatus;
  });
}, [voters, search, statusFilter]);
  // ===============================
  // DELETE
  // ===============================
  const deleteVoter = async (id) => {
    try {
      if (!window.confirm("Delete voter?")) return;
      await axios.delete(`${API}/users/voters/${id}`);
      loadVoters();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleEdit = (voter) => {
  setSelectedVoter(voter);
  setFormData({
    name: voter.name || "",
    email: voter.email || "",
    aadhaar: voter.aadhaar || "",
    voterId: voter.voterId || ""
  });
  setIsEditOpen(true);
};
const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};

const updateVoter = async () => {
  try {
    await axios.put(
      `${API}/users/voters/${selectedVoter._id}`,
      formData
    );

    setIsEditOpen(false);
    loadVoters(); // refresh table
  } catch (err) {
    console.error("Update error:", err);
  }
};

  return (
    <div className="p-8 bg-gray-100 min-h-screen">

      {/* ================= HEADER ================= */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Voter Management Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Enterprise level voter monitoring and analytics
        </p>
      </div>

      {/* ================= STATS CARDS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Voters</p>
              <h2 className="text-2xl font-bold mt-1">{totalVoters}</h2>
            </div>
            <Users className="text-blue-600" size={32}/>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Votes Cast</p>
              <h2 className="text-2xl font-bold mt-1">{totalVotes}</h2>
            </div>
            <Vote className="text-green-600" size={32}/>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <p className="text-gray-500 text-sm">Voted</p>
          <h2 className="text-2xl font-bold mt-1 text-green-600">
            {votedCount}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <p className="text-gray-500 text-sm">Not Voted</p>
          <h2 className="text-2xl font-bold mt-1 text-gray-700">
            {activeCount}
          </h2>
        </div>

      </div>

      {/* ================= SEARCH + FILTER ================= */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">

        <div className="flex items-center bg-white border rounded-lg px-4 py-3 w-full md:w-1/2">
          <Search size={18} className="text-gray-400"/>
          <input
            placeholder="Search name, email, Aadhaar or Voter ID"
            className="ml-2 outline-none w-full"
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e)=>setStatusFilter(e.target.value)}
          className="bg-white border rounded-lg px-4 py-3 w-full md:w-1/4"
        >
          <option value="all">All</option>
          <option value="voted">Voted</option>
          <option value="active">Not Voted</option>
        </select>

      </div>

      {/* ================= TABLE ================= */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-x-auto">
        <table className="w-full text-sm text-left">

          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Aadhaar</th>
              <th className="px-6 py-4">Voter ID</th>
              <th className="px-6 py-4 text-center">Vote Count</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredVoters.map((v) => (
              <tr key={v._id} className="border-t hover:bg-gray-50">

                <td className="px-6 py-4 font-medium">
                  {v.name}
                </td>

                <td className="px-6 py-4">
                  {v.email}
                </td>

                <td className="px-6 py-4">
                  {v.aadhaar || "-"}
                </td>

                <td className="px-6 py-4">
                  {v.voterId || "-"}
                </td>

                <td className="px-6 py-4 text-center">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                    {v.hasVoted || 0}
                  </span>
                </td>

                <td className="px-6 py-4 text-center space-x-3">
                  <button
    onClick={() => handleEdit(v)}
    className="text-blue-600 hover:text-blue-800"
  >
    <Edit size={16} />
  </button>
                  
                  <button
                    onClick={() => deleteVoter(v._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {isEditOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">

    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-lg">

      <h2 className="text-xl font-bold mb-6">Edit Voter</h2>

      <div className="space-y-4">

        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Name"
          className="w-full border rounded-lg px-4 py-2"
        />

        <input
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Email"
          className="w-full border rounded-lg px-4 py-2"
        />

        <input
          name="aadhaar"
          value={formData.aadhaar}
          onChange={handleChange}
          placeholder="Aadhaar"
          className="w-full border rounded-lg px-4 py-2"
        />

        <input
          name="voterId"
          value={formData.voterId}
          onChange={handleChange}
          placeholder="Voter ID"
          className="w-full border rounded-lg px-4 py-2"
        />

      </div>

      <div className="flex justify-end space-x-4 mt-6">

        <button
          onClick={() => setIsEditOpen(false)}
          className="px-4 py-2 bg-gray-200 rounded-lg"
        >
          Cancel
        </button>

        <button
          onClick={updateVoter}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Update
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  );
}