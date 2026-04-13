const Candidate = require("../models/Candidate");
const Election = require("../models/Election");

exports.getStats = async (req, res) => {
  try {

    const totalCandidates = await Candidate.countDocuments({status:"approved"});

    const totalElections = await Election.countDocuments();

    const activeElections = await Election.countDocuments({
      status: "live"
    });

    const upcomingElections = await Election.countDocuments({
      status: "upcoming"
    });

     const completedElections = await Election.countDocuments({
      status: "completed"
    });

    res.json({
      totalCandidates,
      totalElections,
      activeElections,
      upcomingElections,
      completedElections
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};