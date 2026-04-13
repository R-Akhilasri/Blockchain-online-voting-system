const Election = require("../models/Election");
const Candidate = require("../models/Candidate");
const User = require("../models/User");
const Vote = require("../models/Vote");

exports.getDashboardStats = async (req, res) => {
  try {
    const elections = await Election.countDocuments();
    const candidates = await Candidate.countDocuments({status:"approved"});
    const voters = await User.countDocuments({ role: "voter" });
    const votes = await Vote.countDocuments();
    const active = await Election.countDocuments({ status: "live" });
const completed = await Election.countDocuments({ status: "completed" });
    

    res.json({
      elections,
      candidates,
      voters,
      votes,
      active,
      completed,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};