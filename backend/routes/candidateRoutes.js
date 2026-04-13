// const express = require("express");
// const router = express.Router();
// const {
//   applyCandidate,
//   getCandidates,
// } = require("../controllers/candidateController");

// router.post("/", applyCandidate);
// router.get("/:electionId", getCandidates);


// module.exports = router;
 

const express = require("express");
const router = express.Router();

const {
  applyCandidate,
  getAllCandidates,
  getCandidatesByElection,
  approveCandidate,
  rejectCandidate,
  checkApplied,
  deleteCandidate,
  createCandidate,
  updateCandidate
  
} = require("../controllers/candidateController");


// VOTER APPLY
router.post("/apply", applyCandidate);


// ADMIN GET ALL
router.get("/", getAllCandidates);


// VOTER VIEW APPROVED ONLY
router.get("/election/:electionId", getCandidatesByElection);


// ADMIN APPROVE
router.put("/approve/:id", approveCandidate);


// ADMIN REJECT
router.put("/reject/:id", rejectCandidate);

router.put("/:id", updateCandidate);

router.get("/check/:electionId/:userId", checkApplied);

router.delete("/:id", deleteCandidate);

router.post("/:electionId", createCandidate);

router.get("/election/:id", async (req, res) => {
  try {
    const candidates = await Candidate.find({
      election: req.params.id
    });

    res.json(candidates);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;