import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Elections from "./pages/Elections";
import Results from "./pages/Results";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ApplyCandidate from "./pages/ApplyCandidate";
import Vote from "./pages/Vote";
import AdminDashboard from "./pages/AdminDashboard";


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="/elections" element={<Elections />} />
         <Route path="/apply/:id" element={<ApplyCandidate />} />
        <Route path="/results" element={<Results />} />
        <Route path="/register" element={<Register />} />
        <Route path="/vote/:electionId" element={<Vote />} />
        <Route path="/admin" element={<AdminDashboard />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
