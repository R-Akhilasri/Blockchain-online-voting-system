import { useEffect, useState } from "react";
import axios from "axios";

export default function ProfileModal({ onClose }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl w-[400px] shadow-xl relative">

        <h2 className="text-2xl font-bold mb-4">Profile Details</h2>

        {user ? (
          <div className="space-y-3">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Has Voted:</strong> {user.hasVoted}</p>
          </div>
        ) : (
          <p>Loading...</p>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full py-2 bg-blue-600 text-white rounded-lg"
        >
          Close
        </button>

      </div>
    </div>
  );
}