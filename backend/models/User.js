const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: function () {
        return this.role === "voter";
      },
    },

    email: {
  type: String,
  unique: true,
  sparse: true,
},

   aadhaar: {
  type: String,
  unique: true,
  sparse: true,
  validate: {
    validator: function(v) {
      return v == null || /^[0-9]{12}$/.test(v);
    },
    message: "Aadhaar must be 12 digits"
  }
},
    
    dob: {
  type: Date,
  required: true
},

age: {
  type: Number,
 
},

    voterId: {
      type: String,
      unique: true,
      sparse: true
    },

    username: {
      type: String,
      unique: true,
      sparse: true,
    },
    

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["voter", "admin"],
      default: "voter",
      required: false,
    },

    hasVoted: {
      type: Number,
      default: 0,
    },
    
  },
  { timestamps: true }
);


// 🔐 Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  
});

// 🔑 Compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 🎂 Calculate age automatically from DOB
userSchema.pre("save", async function () {

  if (this.dob) {

    const today = new Date();
    const birthDate = new Date(this.dob);

    let age = today.getFullYear() - birthDate.getFullYear();

    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    this.age = age;
  }

});


module.exports = mongoose.model("User", userSchema);