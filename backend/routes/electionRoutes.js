// const express = require("express");
// const router = express.Router();

// const {
//   createElection,
//   getElections,
//   voteElection
// } = require("../controllers/electionController");

// router.post("/", createElection);     // CREATE
// router.get("/", getElections);        // GET ALL
// router.put("/vote/:id", voteElection); // VOTE

// console.log("Election routes loaded");

// module.exports = router;


const express = require("express");
const router = express.Router();
const Election = require("../models/Election");

const {
  getElections,
  getElectionById,
  createElection,
  updateElection,
  deleteElection,
  getVoterElections
} = require("../controllers/electionController");


// ADMIN
router.get("/", getElections);
router.post("/", createElection);
router.put("/:id", updateElection);
router.delete("/:id", deleteElection);


// VOTER
router.get("/voter/all", getVoterElections);


//get completed elections
router.get("/completed", async (req, res) => {
  try {
    const elections = await Election.find({
      status: "completed"
    }).sort({ endDate: -1 });

    res.status(200).json(elections);
  } catch (error) {
    console.error("Error fetching completed elections:", error);
    res.status(500).json({ message: "Server Error" });
  }
});


// SINGLE
router.get("/:id", getElectionById);

// router.get("/election/:id", async (req, res) => {
//   try {
//     const candidates = await Candidate.find({
//       election: req.params.id
//     });

//     res.json(candidates);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// });



module.exports = router;