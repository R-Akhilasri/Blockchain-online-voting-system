const Election = require("../models/Election");
const Candidate = require("../models/Candidate");
const Vote = require("../models/Vote");
const User = require("../models/User");
const crypto = require("crypto");

/*
 GET: /api/results/:electionId
*/
exports.getElectionResults = async (req, res) => {
  try {
    const { electionId } = req.params;
   
   let userVotes = 0;
   
if (req.user) {
  const user = await User.findById(req.user.id);
  userVotes = user?.hasVoted || 0;
// console.log("Votes:", userVotes);
}
  // console.log("User:", req.user);


    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: "Election not found" });
    }

    // Get all candidates for this election
    const candidates = await Candidate.find({ election: electionId });

    // Count total votes
    const totalVotes = await Vote.countDocuments({
      election: electionId,
    });

    // Count unique voters (turnout)
    // const totalVoters = await Vote.distinct("voter", {
    //   election: electionId,
    // });
   
    const totalVoters = await User.countDocuments({
  role: "voter"
});
    // const voterCount = totalVoters.length;

    // Calculate candidate votes + percentage
    const results = [];

    for (let candidate of candidates) {
      const voteCount = await Vote.countDocuments({
        election: electionId,
        candidate: candidate._id,
      });

      const percentage =
        totalVotes > 0
          ? ((voteCount / totalVotes) * 100).toFixed(1)
          : 0;

      results.push({
        _id: candidate._id,
        name: candidate.name,
        party: candidate.party,
        votes: voteCount,
        percentage,
      });
    }

    // Sort to find winner
    const sorted = [...results].sort((a, b) => b.votes - a.votes);
    const winner = sorted.length > 0 ? sorted[0] : null;

    // Turnout %
    const turnout =
      totalVoters > 0
        ? ((totalVotes / totalVoters) * 100).toFixed(1)
        : 0;

    // Generate blockchain hash
    const blockHash = crypto
      .createHash("sha256")
      .update(
        electionId +
          totalVotes +
          totalVoters +
          JSON.stringify(results)
      )
      .digest("hex");

    res.json({
      election: {
        _id: election._id,
        title: election.title,
        status: election.status,
      },
      totalVotes,
      totalVoters,
      turnout,
      winner,
      blockHash,
      candidates: results,
      userVotes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.publishResult = async (req,res)=>{

const election = await Election.findById(req.params.id);

election.published = true;

await election.save();

res.json({message:"Result published"});

};
exports.unpublishResult = async (req,res)=>{

const election = await Election.findById(req.params.id);

election.published = false;

await election.save();

res.json({message:"Result unpublished"});

};