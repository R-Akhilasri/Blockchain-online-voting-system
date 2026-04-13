import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

function Vote() {
  const { electionId } = useParams();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState("");
  const [hasVoted, setHasVoted] = useState(false);
  const [election, setElection] = useState(null);

  useEffect(() => {
    fetchElection();
    fetchCandidates();
    checkIfVoted();
  }, [electionId]);

  // 🔹 Fetch Election Details
  const fetchElection = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/elections/${electionId}`
      );
      setElection(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // 🔹 Fetch Candidates
  const fetchCandidates = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/candidates/election/${electionId}`
      );
      setCandidates(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // 🔹 Check If Already Voted
  const checkIfVoted = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/votes/check/${electionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setHasVoted(res.data.hasVoted);
    } catch (error) {
      console.log(error);
    }
  };

  // 🔹 Submit Vote
  const handleVote = async () => {
    if (!selected) {
      Swal.fire("Please select a candidate first");
      return;
    }

    const confirm = await Swal.fire({
      title: "Confirm Vote?",
      text: "You cannot change your vote later.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Submit",
    });

    if (!confirm.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/votes",
        {
          candidateId: selected,
          electionId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await Swal.fire(
        "Success!",
        "Your vote has been submitted successfully.",
        "success"
      );

      navigate("/elections"); // 🔥 Navigate after submit
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Something went wrong",
        "error"
      );
    }
  };

  // 🔹 Cancel Button
  const handleCancel = () => {
    navigate("/elections");
  };

  if (hasVoted) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="bg-white shadow-xl rounded-2xl p-10 text-center">
          <h2 className="text-2xl font-bold text-green-600 mb-4">
            ✅ You have already voted
          </h2>
          <button
            onClick={() => navigate("/elections")}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Back to Elections
          </button>
        </div>
      </div>
    );
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center px-4 py-10">
    
    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-7 relative">

      {/* Election Info */}
{election && (
  <div className="mb-8">

    {/* Title */}
    <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
      {election.title}
    </h1>

    {/* Description */}
    {election.description && (
      <p className="text-sm text-gray-600 mt-1 max-w-md">
        {election.description}
      </p>
    )}

    {/* Dates Row */}
    <div className="flex items-center gap-6 mt-3 text-sm text-gray-500">
      <div>
        <span className="font-medium text-gray-700">Start:</span>{" "}
        {new Date(election.startDate).toLocaleDateString()}
      </div>

      <div>
        <span className="font-medium text-gray-700">End:</span>{" "}
        {new Date(election.endDate).toLocaleDateString()}
      </div>
    </div>

    {/* Divider */}
    <div className="mt-4 h-px bg-gray-200"></div>

  </div>
)}

      {/* Candidate Section Title */}
      <h3 className="text-md font-semibold mb-4 text-gray-700">
        Select Your Candidate
      </h3>

      {/* Candidate List */}
      <div className="space-y-2">
  {candidates.map((candidate) => (
    <div
      key={candidate._id}
      onClick={() => setSelected(candidate._id)}
      className={`border rounded-lg px-3 py-2 cursor-pointer transition-all duration-200
        ${
          selected === candidate._id
            ? "border-blue-600 bg-blue-50"
            : "border-gray-200 hover:bg-gray-50"
        }`}
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold text-sm text-gray-800 leading-tight">
            {candidate.name}
          </p>
          <p className="text-xs text-gray-500 leading-tight">
            {candidate.party}
          </p>
        </div>

        {selected === candidate._id && (
          <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  ))}
</div>
      {/* Buttons */}
<div className="flex items-center justify-between mt-8">

  <button
    onClick={handleCancel}
    className="w-40 py-2.5 text-sm font-medium rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
  >
    Cancel
  </button>

  <button
    onClick={handleVote}
    disabled={!selected}
    className={`w-40 py-2.5 text-sm font-medium rounded-lg text-white transition
      ${
        selected
          ? "bg-blue-600 hover:bg-blue-700"
          : "bg-gray-300 cursor-not-allowed"
      }`}
  >
    Submit Vote
  </button>

</div>
    </div>
  </div>
);
}

export default Vote;