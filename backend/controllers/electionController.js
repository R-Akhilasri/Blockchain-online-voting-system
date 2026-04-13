
const Election = require("../models/Election");
const Candidate = require("../models/Candidate");

const Vote = require("../models/Vote");
const User = require("../models/User");

// Auto status calculation
// const calculateStatus = (startDate, endDate) => {
//   const now = new Date();

//   if (now < startDate) return "upcoming";
//   if (now >= startDate && now <= endDate) return "live";
//   return "completed";
// };

const calculateStatus = (startDate, endDate) => {
  const now = new Date();

  const nowStr = now.toISOString().split("T")[0];
  const startStr = new Date(startDate).toISOString().split("T")[0];
  const endStr = new Date(endDate).toISOString().split("T")[0];

  if (nowStr < startStr) return "upcoming";
  if (nowStr >= startStr && nowStr < endStr) return "live";
  return "completed";
};

// ==========================
// ADMIN: GET ALL ELECTIONS
// ==========================
// exports.getElections = async (req, res) => {
//   try {
//     const elections = await Election.find().sort({ createdAt: -1 });

//     const updated = elections.map(e => ({
//       ...e._doc,
//       status: calculateStatus(e.startDate, e.endDate)
//     }));

//     res.json(updated);

//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
exports.getElections = async (req, res) => {
  try {

    const elections = await Election.find().sort({ createdAt: -1 });

    const updated = await Promise.all(
      elections.map(async (e) => {

        // total votes in this election
        const votes = await Vote.countDocuments({
          election: e._id
        });

        // total eligible voters
        const voters = await User.countDocuments({
          role: "voter"
        });

        // turnout %
        const turnout =
          voters > 0 ? (votes / voters) * 100 : 0;

        const newStatus = calculateStatus(e.startDate, e.endDate);

        // 🔥 UPDATE DATABASE HERE
        if (e.status !== newStatus) {
          await Election.updateOne(
            { _id: e._id },
            { status: newStatus }
          );
        }

        return {
          ...e._doc,
          votes,
          voters,
          turnout,
          status: newStatus
        };

      })
    );

    res.json(updated);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ==========================
// VOTER: GET LIVE + UPCOMING
// ==========================
exports.getVoterElections = async (req, res) => {
  try {

    const elections = await Election.find();

    const updated = elections.map(e => ({
      ...e._doc,
      status: calculateStatus(e.startDate, e.endDate)
    }));

    res.json(updated);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ==========================
// GET SINGLE
// ==========================
exports.getElectionById = async (req, res) => {
  try {

    const election = await Election.findById(req.params.id);

    if (!election)
      return res.status(404).json({ message: "Election not found" });

    res.json(election);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ==========================
// CREATE
// ==========================
// exports.createElection = async (req, res) => {
//   try {

//     const status = calculateStatus(req.body.startDate, req.body.endDate);

//     const election = new Election({
//       title: req.body.title,
//       description: req.body.description,
//       startDate: req.body.startDate,
//       endDate: req.body.endDate,
//       status
//     });

//     const saved = await election.save();

//     res.status(201).json(saved);

//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };

exports.createElection = async (req, res) => {
  try {

    const { title, description, startDate, endDate } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({
        message: "Title, Start Date and End Date are required"
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const status = calculateStatus(start, end);

    const election = new Election({
      title,
      description,
      startDate: start,
      endDate: end,
      status
    });

    const saved = await election.save();

    res.status(201).json(saved);

  } catch (error) {
    console.error("CREATE ERROR:", error);
    res.status(400).json({ message: error.message });
  }
};

// ==========================
// UPDATE
// ==========================
// exports.updateElection = async (req, res) => {
//   try {
   
//      const { startDate, endDate } = req.body;

//     const status = calculateStatus(
//       new Date(startDate),
//       new Date(endDate)
//     );


//     const updated = await Election.findByIdAndUpdate(
//       req.params.id,
//       { ...req.body, status },
//       { new: true }
//     );

//     res.json(updated);

//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };
exports.updateElection = async (req, res) => {
  try {

    const { title, description, startDate, endDate } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);

    const status = calculateStatus(start, end);

    const updated = await Election.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        startDate: start,
        endDate: end,
        status
      },
      { returnDocument: "after" }
    );

    res.json(updated);

  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(400).json({ message: error.message });
  }
};


// ==========================
// DELETE
// ==========================
exports.deleteElection = async (req, res) => {
  try {

    await Election.findByIdAndDelete(req.params.id);

    // delete related candidates
    await Candidate.deleteMany({
      election: req.params.id
    });

    res.json({ message: "Election deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};