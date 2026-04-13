import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";


const Register = () => {
  const navigate = useNavigate();
  const [idImage, setIdImage] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    identity: "",
    email: "",
    password: "",
    confirmPassword: "",
    dob: "",
    age:""
  });

  const [message, setMessage] = useState("");
  const [age, setAge] = useState(null);
  const [eligible, setEligible] = useState(false);

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();

    let calculatedAge = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      calculatedAge--;
    }

    return calculatedAge;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
if (name === "dob") {
  const calculatedAge = calculateAge(value);
  setAge(calculatedAge);

  if (calculatedAge >= 18) {
    setEligible(true);
    
  } else {
    setEligible(false);
    
  }

  // IMPORTANT: store age in formData
  setFormData({
    ...formData,
    dob: value,
    age: calculatedAge
  });

} else {
  setFormData({
    ...formData,
    [name]: value,
  });
}
  };

const handleRegister = async () => {

  const { name, identity, email, password, confirmPassword, dob } = formData;

  if (!name || !identity || !email || !password || !confirmPassword || !dob) {
    setMessage("Please fill all fields");
    return;
  }

  if (!idImage) {
    setMessage("Please upload Aadhaar or Voter ID");
    return;
  }

  if (password !== confirmPassword) {
    setMessage("Passwords do not match");
    return;
  }

  try {

    const data = new FormData();

    // const formattedDOB = dob.split("-").reverse().join("/");

    data.append("name", name);
    // data.append("identity", identity);
    data.append("identity", identity.replace(/\s/g, ""));
    data.append("email", email);
    data.append("password", password);
    // data.append("dob", formattedDOB);
    data.append("dob", dob);
    data.append("idImage", idImage);
    setMessage("Verifying Aadhaar / Voter ID...");
    // STEP 1 VERIFY ID
    const verify = await axios.post(
      "http://localhost:5000/api/verify-identity",
      data
    );

    if (!verify.data.verified) {
      setMessage("ID verification failed");
      return;
    }

    // STEP 2 REGISTER USER
    const res = await axios.post(
  "http://localhost:5000/api/auth/register",
  {
    name,
    identity: identity.replace(/\s/g, ""),
    email,
    password,
    dob,
  }
);

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("role", res.data.role);

    window.dispatchEvent(new Event("storage"));

    setMessage("Registration successful");

    setTimeout(() => {
      navigate("/");
    }, 1000);

  } catch (err) {

    setMessage(err.response?.data?.message || "Registration Failed");

  }

};
  return (
   

    <div className="min-h-screen flex items-center justify-center px-4 pt-17 pb-10 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500">
    <div className="w-full max-w-md mt-10 bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 sm:p-8 text-white">
        <h2 className="text-3xl font-bold text-center mb-6">
          Create <span className="text-[#2dd4bf]">Account</span>
        </h2>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-4 py-3 mb-3 rounded-lg text-black outline-none"
        />

        <input
          type="text"
          name="identity"
          placeholder="Aadhaar OR Voter ID"
          value={formData.identity}
          onChange={handleChange}
          className="w-full px-4 py-3 mb-3 rounded-lg text-black outline-none"
        />

        {/* DOB FIELD */}
        <input
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
          className="w-full px-4 py-3 mb-3 rounded-lg text-black outline-none"
        />

        {age !== null && (
          <p className="text-sm mb-2">
            Age: {age} {eligible ? "✅ Eligible" : "❌ Not Eligible"}
          </p>
        )}

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-4 py-3 mb-3 rounded-lg text-black outline-none"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full px-4 py-3 mb-3 rounded-lg text-black outline-none"
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="w-full px-4 py-3 rounded-lg text-black outline-none mb-4"
        />

 <div className="w-full mb-4">
  <label className="block text-sm mb-2 text-gray-200">
    Upload Aadhaar / Voter ID image 
  </label>

  <div className="flex items-center justify-between bg-white rounded-lg overflow-hidden shadow">

    <span className="px-4 py-3 text-gray-500 text-sm truncate">
      {idImage ? idImage.name : "No file selected"}
    </span>

    <label className="bg-[#2dd4bf] px-4 py-3 text-black font-semibold cursor-pointer hover:opacity-90 transition">
      Browse
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          setIdImage(e.target.files[0]);
          setMessage("Image uploaded");
        }}
        className="hidden"
      />
    </label>

  </div>
</div>

        <button
          onClick={handleRegister}
          className="w-full py-3 bg-[#2dd4bf] text-black font-semibold rounded-lg hover:opacity-90 transition"
        >
          Register
        </button>

        {message && (
          <p className="text-center text-sm mt-4">
            {message}
          </p>
        )}

        <p className="text-center mt-6 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="underline font-semibold">
            Login
          </Link>
        </p>

      </div>
      
    </div>
  );
};

export default Register;