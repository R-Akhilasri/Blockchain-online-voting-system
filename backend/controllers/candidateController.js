

const Candidate = require("../models/Candidate");



// ==========================
// CREATE candidate (ADMIN)
// ==========================
exports.createCandidate = async (req, res) => {
  try {

    console.log("BODY:", req.body);
    console.log("PARAM:", req.params.electionId);

    const { name, party, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Candidate name is required"
      });
    }

    const candidate = new Candidate({
      name,
      party,
      description,
      election: req.params.electionId,
      status: "approved" // admin created = approved
    });

    const saved = await candidate.save();

    res.status(201).json(saved);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }
};



// ==========================
// GET candidates by election (VOTER)
// ==========================
exports.getCandidatesByElection = async (req, res) => {
  try {

    const candidates = await Candidate.find({
      election: req.params.electionId
    });

    res.json(candidates);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ==========================
// UPDATE candidate
// ==========================
exports.updateCandidate = async (req, res) => {
  try {

    const updated = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after" }
    );

    res.json(updated);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};



// ==========================
// DELETE candidate
// ==========================
exports.deleteCandidate = async (req, res) => {
  try {

    await Candidate.findByIdAndDelete(req.params.id);

    res.json({ message: "Candidate deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ===============================
// VOTER APPLY CANDIDATE
// ===============================

exports.applyCandidate = async (req, res) => {
  try {

    const { electionId, name, party, description, userId } = req.body;

    // check already applied
    const existing = await Candidate.findOne({
      election: electionId,
      userId: userId
    });

    if (existing) {
      return res.status(400).json({
        message: "Already applied"
      });
    }

    const candidate = new Candidate({
      election: electionId,
      userId,
      name,
      party,
      description,
      status: "pending"
    });

    await candidate.save();

    res.status(201).json(candidate);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ===============================
// ADMIN GET ALL CANDIDATES
// ===============================
exports.getAllCandidates = async (req, res) => {

  try {

    const candidates = await Candidate
      .find()
      .populate("election", "title");

    res.json(candidates);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// ===============================
// GET CANDIDATES BY ELECTION (VOTER PAGE)
// ONLY APPROVED
// ===============================
exports.getCandidatesByElection = async (req, res) => {

  try {

    const candidates = await Candidate.find({
      election: req.params.electionId,
      status: "approved"
    });

    res.json(candidates);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// ===============================
// ADMIN APPROVE
// ===============================
exports.approveCandidate = async (req, res) => {

  try {

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      // { new: true }
      { returnDocument: "after" }
    );

    res.json(candidate);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// ===============================
// ADMIN REJECT
// ===============================
exports.rejectCandidate = async (req, res) => {

  try {

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      // { new: true }
      { returnDocument: "after" }
    );

    res.json(candidate);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};

exports.checkApplied = async (req, res) => {
  try {

    const { electionId, userId } = req.params;

    const candidate = await Candidate.findOne({
      election: electionId,
      userId: userId
    });

    if (!candidate)
      return res.json({ applied: false });

    res.json({
      applied: true,
      status: candidate.status
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

