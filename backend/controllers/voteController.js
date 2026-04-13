const Vote = require("../models/Vote");
const Candidate = require("../models/Candidate");
const Election = require("../models/Election");
const blockchain = require("../utils/blockchain");
const User = require("../models/User");


// 🔹 Cast Vote (Stored in Blockchain)
exports.castVote = async (req, res) => {
  try {
    const { candidateId, electionId } = req.body;
    const userId = req.user.id;

    // Check if already voted
    const existingVote = await Vote.findOne({
      election: electionId,
      voter: userId
    });

    if (existingVote) {
      return res.status(400).json({
        message: "You already voted"
      });
    }

    // Save vote in MongoDB
    const vote = await Vote.create({
      election: electionId,
      candidate: candidateId,
      voter: userId
    });

    // Increase candidate vote
    await Candidate.findByIdAndUpdate(
      candidateId,
      { $inc: { votes: 1 } }
    );

    // Increase election vote
    await Election.findByIdAndUpdate(
      electionId,
      { $inc: { votes: 1 } }
    );

    // ✅ VERY IMPORTANT: Update User
    await User.findByIdAndUpdate(
      userId,
      { $inc: { hasVoted: 1 } }
    );

    // 🔥 Store vote in Blockchain
    const block = await blockchain.addBlock({
      voteId: vote._id,
      electionId,
      candidateId,
      voter: userId
    });

    res.json({
      message: "Vote recorded in Blockchain successfully",
      blockHash: block.hash
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// 🔹 Check If Already Voted
exports.checkIfVoted = async (req, res) => {
  try {
    const { electionId } = req.params;
    const userId = req.user.id;

    const existingVote = await Vote.findOne({
      election: electionId,
      voter: userId
    });

    res.json({ hasVoted: !!existingVote });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};