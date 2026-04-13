import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Search,
  X
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

const API = "http://localhost:5000/api";

export default function ManageElections() {

  const [elections, setElections] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [expanded, setExpanded] = useState(null);
  const [candidates, setCandidates] = useState({});

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showElectionModal, setShowElectionModal] = useState(false);
  const [editingElection, setEditingElection] = useState(null);

  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [selectedElectionId, setSelectedElectionId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: ""
  });

  const [candidateForm, setCandidateForm] = useState({
    name: "",
    party: "",
    description: ""
  });

  useEffect(() => {
    loadElections();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, filter, elections]);

  // ========================
  // LOAD
  // ========================

  const loadElections = async () => {

    const res = await axios.get(`${API}/elections`);

    setElections(res.data);
  };

  const loadCandidates = async (id) => {

    if (expanded === id) {
      setExpanded(null);
      return;
    }

    const res = await axios.get(`${API}/candidates/election/${id}`);

    setCandidates({
      ...candidates,
      [id]: res.data
    });

    setExpanded(id);
  };

  // ========================
  // SEARCH + FILTER
  // ========================

  const applyFilters = () => {

    let data = elections;

    if (search)
      data = data.filter(e =>
        e.title.toLowerCase().includes(search.toLowerCase())
      );

    if (filter !== "all")
      data = data.filter(e =>
        getStatus(e) === filter
      );

    setFiltered(data);
  };

  // ========================
  // AUTO STATUS SYSTEM
  // ========================

  const getStatus = (election) => {

    const now = new Date();
    const start = new Date(election.startDate);
    const end = new Date(election.endDate);

    if (now < start) return "upcoming";
    if (now >= start && now <= end) return "live";

    return "completed";
  };

  const statusColor = (status) => {

    if (status === "live")
      return "bg-green-100 text-green-700";

    if (status === "upcoming")
      return "bg-yellow-100 text-yellow-700";

    return "bg-gray-200 text-gray-700";
  };

  // ========================
  // ELECTION CRUD
  // ========================

  const openElectionModal = (e=null) => {

    setEditingElection(e);

    setForm({
      title: e?.title || "",
      description: e?.description || "",
      startDate: e?.startDate?.substring(0,10) || "",
      endDate: e?.endDate?.substring(0,10) || ""
    });

    setShowElectionModal(true);
  };

  // const saveElection = async () => {

  //   if (editingElection)
  //     await axios.put(`${API}/elections/${editingElection._id}`, form);
  //   else
  //     await axios.post(`${API}/elections`, form);

  //   setShowElectionModal(false);
  //   loadElections();
  // };

  const saveElection = async () => {

  if (!form.title || !form.startDate || !form.endDate) {
    alert("Title, Start Date and End Date are required");
    return;
  }

  if (new Date(form.endDate) < new Date(form.startDate)) {
    alert("End Date cannot be before Start Date");
    return;
  }

  try {

    if (editingElection) {
      await axios.put(`${API}/elections/${editingElection._id}`, form);
    } else {
      await axios.post(`${API}/elections`, form);
    }

    setShowElectionModal(false);
    loadElections();

  } catch (error) {

    console.log("FRONTEND ERROR:", error.response?.data);
    alert(error.response?.data?.message || "Save failed");

  }
};

  const deleteElection = async (id) => {

    if (!window.confirm("Delete election?")) return;

    await axios.delete(`${API}/elections/${id}`);

    loadElections();
  };

  // ========================
  // CANDIDATE CRUD
  // ========================

  const openCandidateModal = (electionId, candidate=null) => {

    setSelectedElectionId(electionId);

    setEditingCandidate(candidate);

    setCandidateForm({
      name: candidate?.name || "",
      party: candidate?.party || "",
      description: candidate?.description || ""
    });

    setShowCandidateModal(true);
  };

 const saveCandidate = async () => {

  try {

    if (!candidateForm.name) {
      alert("Candidate name required");
      return;
    }

    if (editingCandidate) {

      await axios.put(
        `${API}/candidates/${editingCandidate._id}`,
        candidateForm
      );

    } else {

      await axios.post(
        `${API}/candidates/${selectedElectionId}`,
        {
          name: candidateForm.name,
          party: candidateForm.party,
          description: candidateForm.description
        }
      );

    }

    setShowCandidateModal(false);

    loadCandidates(selectedElectionId);

  } catch (error) {

    console.log("ERROR:", error.response?.data);

    alert(
      error.response?.data?.message ||
      "Candidate save failed"
    );

  }

};

  const deleteCandidate = async (id, electionId) => {

  try {

    if (!window.confirm("Delete candidate?")) return;

    await axios.delete(`${API}/candidates/${id}`);

    loadCandidates(electionId);

  } catch (error) {

    console.error(error);
    alert("Delete failed");

  }

};

  // ========================
  // UI
  // ========================

  return (

    <div className="p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}

      <div className="flex justify-between items-center mb-4">

        <h1 className="text-2xl font-bold">
          Manage Elections
        </h1>

        <button
          onClick={()=>openElectionModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          <Plus size={18}/>
          Add Election
        </button>

      </div>

      {/* SEARCH + FILTER */}

      <div className="flex gap-3 mb-4">

        <div className="flex items-center bg-white border rounded-lg px-3 py-2 w-80">

          <Search size={18} className="text-gray-400"/>

          <input
            placeholder="Search election..."
            className="ml-2 outline-none w-full"
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
          />

        </div>

        <select
          value={filter}
          onChange={(e)=>setFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white"
        >

          <option value="all">All</option>
          <option value="upcoming">Upcoming</option>
          <option value="live">Live</option>
          <option value="completed">Completed</option>

        </select>

      </div>

      {/* TABLE */}

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>

              <th className="p-4 text-left">Title</th>
              <th className="p-4">Start</th>
              <th className="p-4">End</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Actions</th>

            </tr>

          </thead>

          <tbody>

            {filtered.map(e => {

              const status = getStatus(e);

              return (

                <React.Fragment key={e._id}>

                  <tr className="border-t hover:bg-gray-50">

                    <td className="p-4 font-medium">
                      {e.title}
                    </td>

                    <td className="p-4 text-center">
                      {new Date(e.startDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-center">
                      {new Date(e.endDate).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-center">

                      <span className={`px-3 py-1 rounded-full text-sm ${statusColor(status)}`}>
                        {status}
                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex justify-center gap-2">

                        <button
                          onClick={()=>openElectionModal(e)}
                          className="p-2 hover:bg-blue-100 rounded"
                        >
                          <Pencil size={18}/>
                        </button>

                        <button
                          onClick={()=>deleteElection(e._id)}
                          className="p-2 hover:bg-red-100 rounded"
                        >
                          <Trash2 size={18}/>
                        </button>

                        <button
                          onClick={()=>openCandidateModal(e._id)}
                          className="p-2 bg-green-600 text-white hover:bg-green-700 rounded"
                        >
                          <UserPlus size={18}/>
                        </button>

                        <button
                          onClick={()=>loadCandidates(e._id)}
                          className="p-2 hover:bg-gray-200 rounded"
                        >
                          {expanded === e._id
                            ? <ChevronUp size={18}/>
                            : <ChevronDown size={18}/>
                          }
                        </button>

                      </div>

                    </td>

                  </tr>

                  {/* ANIMATED EXPAND */}

                  <AnimatePresence>

                  {expanded === e._id && (

                    <tr>

                      <td colSpan="5">

                        <motion.div
                          initial={{height:0,opacity:0}}
                          animate={{height:"auto",opacity:1}}
                          exit={{height:0,opacity:0}}
                          transition={{duration:0.3}}
                          className="bg-gray-50 overflow-hidden"
                        >

                          <div className="p-4 space-y-2">

                            {candidates[e._id]?.map(c => (

                              <div
                                key={c._id}
                                className="flex justify-between bg-white p-3 rounded shadow"
                              >

                                <div>

                                  <div className="font-semibold">
                                    {c.name}
                                  </div>

                                  <div className="text-sm text-gray-500">
                                    {c.party}
                                  </div>

                                </div>

                                <div className="flex gap-2">

                                  <button
                                    onClick={()=>openCandidateModal(e._id,c)}
                                    className="p-2 hover:bg-blue-100 rounded"
                                  >
                                    <Pencil size={16}/>
                                  </button>

                                  <button
                                    onClick={()=>deleteCandidate(c._id,e._id)}
                                    className="p-2 hover:bg-red-100 rounded"
                                  >
                                    <Trash2 size={16}/>
                                  </button>

                                </div>

                              </div>

                            ))}

                          </div>

                        </motion.div>

                      </td>

                    </tr>

                  )}

                  </AnimatePresence>

                </React.Fragment>

              );

            })}

          </tbody>

        </table>

      </div>

      {/* ========================= */}
{/* ELECTION MODAL */}
{/* ========================= */}

<AnimatePresence>

{showElectionModal && (

<motion.div
  initial={{opacity:0}}
  animate={{opacity:1}}
  exit={{opacity:0}}
  className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
>

  <motion.div
    initial={{scale:0.8,opacity:0}}
    animate={{scale:1,opacity:1}}
    exit={{scale:0.8,opacity:0}}
    className="bg-white p-6 rounded-xl w-96 shadow-lg"
  >

    {/* Header */}
    <div className="flex justify-between items-center mb-4">

      <h2 className="text-lg font-bold">
        {editingElection ? "Edit Election" : "Add Election"}
      </h2>

      <button onClick={()=>setShowElectionModal(false)}>
        <X/>
      </button>

    </div>

    {/* Form */}

   {/* Form */}

<div className="space-y-4">

  {/* Title */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1">
      Election Title <span className="text-red-500">*</span>
    </label>

    <input
      type="text"
      placeholder="Enter election title"
      className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 p-2 rounded-lg outline-none"
      value={form.title}
      onChange={(e)=>setForm({...form,title:e.target.value})}
    />
  </div>


  {/* Description */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1">
      Description
    </label>

    <textarea
      placeholder="Enter election description"
      rows="3"
      className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 p-2 rounded-lg outline-none"
      value={form.description}
      onChange={(e)=>setForm({...form,description:e.target.value})}
    />
  </div>


  {/* Start Date */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1">
      Start Date <span className="text-red-500">*</span>
    </label>

    <input
      type="date"
      className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 p-2 rounded-lg outline-none"
      value={form.startDate}
      onChange={(e)=>setForm({...form,startDate:e.target.value})}
    />
  </div>


  {/* End Date */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1">
      End Date <span className="text-red-500">*</span>
    </label>

    <input
      type="date"
      className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 p-2 rounded-lg outline-none"
      value={form.endDate}
      onChange={(e)=>setForm({...form,endDate:e.target.value})}
    />
  </div>

</div>
    {/* Buttons */}

    <div className="flex justify-end gap-2 mt-4">

      <button
        onClick={()=>setShowElectionModal(false)}
        className="px-4 py-2 border rounded"
      >
        Cancel
      </button>

      <button
        onClick={saveElection}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Save
      </button>

    </div>

  </motion.div>

</motion.div>

)}

</AnimatePresence>

<AnimatePresence>

{showCandidateModal && (

<motion.div
  initial={{opacity:0}}
  animate={{opacity:1}}
  exit={{opacity:0}}
  className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
>

<motion.div
  initial={{scale:0.8}}
  animate={{scale:1}}
  exit={{scale:0.8}}
  className="bg-white p-6 rounded-xl w-96"
>

<h2 className="text-lg font-bold mb-4">
{editingCandidate ? "Edit Candidate" : "Add Candidate"}
</h2>

<input
placeholder="Candidate Name"
className="w-full border p-2 mb-3 rounded"
value={candidateForm.name}
onChange={(e)=>setCandidateForm({...candidateForm,name:e.target.value})}
/>

<input
placeholder="Party"
className="w-full border p-2 mb-3 rounded"
value={candidateForm.party}
onChange={(e)=>setCandidateForm({...candidateForm,party:e.target.value})}
/>

<textarea
placeholder="Description"
className="w-full border p-2 mb-3 rounded"
value={candidateForm.description}
onChange={(e)=>setCandidateForm({...candidateForm,description:e.target.value})}
/>

<div className="flex justify-end gap-2">

<button
onClick={()=>setShowCandidateModal(false)}
className="px-4 py-2 border rounded"
>
Cancel
</button>

<button
onClick={saveCandidate}
className="px-4 py-2 bg-green-600 text-white rounded"
>
Save
</button>

</div>

</motion.div>
</motion.div>

)}

</AnimatePresence>

    </div>

  );

}