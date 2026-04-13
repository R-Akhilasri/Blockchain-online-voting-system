import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/api";

const ApplyCandidate = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    party: "",
    manifesto: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const userId = localStorage.getItem("userId"); // ✅ get logged in user id

    await API.post("/candidates/apply", {
      electionId: id,
      userId: userId, // ✅ ADD THIS LINE
      name: form.name,
      party: form.party,
      description: form.manifesto,
    });

    alert("Application Submitted Successfully!");
    navigate("/elections");

  } catch (err) {
    console.log(err.response?.data || err.message); // show real backend error
    alert("Error submitting application");
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6">
          Apply as Candidate
        </h2>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
          required
          className="w-full mb-4 p-3 border rounded-lg"
        />

        <input
          type="text"
          name="party"
          placeholder="Party Name"
          onChange={handleChange}
          required
          className="w-full mb-4 p-3 border rounded-lg"
        />

        <textarea
          name="manifesto"
          placeholder="Your Manifesto"
          onChange={handleChange}
          required
          className="w-full mb-4 p-3 border rounded-lg"
        />

        <button className="w-full bg-indigo-600 text-white py-3 rounded-lg">
          Submit Application
        </button>
      </form>
    </div>
  );
};

export default ApplyCandidate;
