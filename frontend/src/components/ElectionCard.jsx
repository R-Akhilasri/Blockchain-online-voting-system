import React from "react";
import { useNavigate } from "react-router-dom";

const ElectionCard = ({ election }) => {
  const navigate = useNavigate();

  const handleVote = () => {
    navigate(`/vote/${election.id}`);
  };

  return (
    <div style={{
      border: "1px solid #ccc",
      padding: "15px",
      margin: "10px 0",
      borderRadius: "8px"
    }}>
      <h3>{election.title}</h3>
      <p>{election.description}</p>

      <button onClick={handleVote}>
        Vote Now
      </button>
    </div>
  );
};

export default ElectionCard;
