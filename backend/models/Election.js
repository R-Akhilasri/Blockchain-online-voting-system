const mongoose = require("mongoose");

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    voters: {
      type: Number,
      default: 0,
    },

    votes: {
      type: Number,
      default: 0,
    },

    turnout: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["live", "upcoming", "completed"],
      default: "upcoming",
    },
    published: {
  type: Boolean,
  default: false
}
   
  },
  { timestamps: true }
);

electionSchema.pre("save", function (next) {
  const now = new Date();

  if (now < this.startDate) this.status = "upcoming";
  else if (now >= this.startDate && now <= this.endDate)
    this.status = "live";
  else this.status = "completed";

  // next();
});

module.exports = mongoose.model("Election", electionSchema);
