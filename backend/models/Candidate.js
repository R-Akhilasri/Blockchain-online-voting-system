
const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true,
  },

  party: {
    type: String,
  },

  description: {
    type: String,
  },

  election: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },

 userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  }

},
{ timestamps: true }
);

module.exports = mongoose.model("Candidate", candidateSchema);