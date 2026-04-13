import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
function Home() {
   const navigate = useNavigate();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    const hiddenElements = document.querySelectorAll(".reveal");
    hiddenElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handleViewElection = () => {

  const role = localStorage.getItem("role");

  if (role === "admin") {
    navigate("/admin");
  } else {
    navigate("/elections");
  }

};

  return (
    <div className="overflow-hidden">

      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-r from-blue-950 to-blue-800 text-white py-28 px-8">

        {/* Background Glow */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-teal-400 opacity-20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500 opacity-20 rounded-full blur-3xl animate-pulse"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <span className="reveal bg-blue-700 px-4 py-1 rounded-full text-sm inline-block">
            ✔ Blockchain Verified
          </span>

          <h1 className="reveal text-5xl font-bold mt-6 leading-tight">
            Democracy Secured by{" "}
            <span className="text-teal-400">Blockchain</span>
          </h1>

          <p className="reveal mt-6 text-lg text-blue-200 max-w-xl">
            Cast your vote with confidence. Our blockchain-based voting system
            ensures complete transparency, immutable records, and verifiable results.
          </p>

      <div className="reveal mt-8 flex gap-4">
  <button
    onClick={handleViewElection}
    className="bg-teal-400 hover:bg-teal-500 hover:scale-105 transform transition px-6 py-3 rounded-lg font-semibold shadow-lg"
  >
    View Elections →
  </button>

  <button
    onClick={() =>
      document
        .getElementById("how-it-works")
        .scrollIntoView({ behavior: "smooth" })
    }
    className="border border-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-900 hover:scale-105 transform transition"
  >
    How It Works
  </button>
</div>

        </div>
      </section>

      {/* STATS SECTION */}
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 text-center gap-6">
          {[
            { value: "99.99%", label: "Uptime" },
            { value: "1M+", label: "Votes Secured" },
            { value: "500+", label: "Elections Held" },
            { value: "0", label: "Security Breaches" }
          ].map((item, index) => (
            <div
              key={index}
              className="reveal bg-gray-50 p-6 rounded-xl shadow hover:shadow-xl hover:-translate-y-2 transform transition"
            >
              <h2 className="text-3xl font-bold text-teal-500">
                {item.value}
              </h2>
              <p className="text-gray-600">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto text-center px-6">
          <h2 className="reveal text-3xl font-bold">
            Built for Trust & Security
          </h2>

          <p className="reveal mt-4 text-gray-600 max-w-2xl mx-auto">
            Our platform combines cutting-edge blockchain technology with
            user-friendly design to create a voting experience that's both secure and accessible.
          </p>

          <div className="mt-12 grid md:grid-cols-4 gap-6">
            {[
              "End-to-End Encryption",
              "Blockchain Immutability",
              "Full Transparency",
              "Instant Verification"
            ].map((title, index) => (
              <div
                key={index}
                className="reveal bg-white p-6 rounded-xl shadow hover:shadow-xl hover:-translate-y-2 transform transition"
              >
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-gray-600 mt-2 text-sm">
                  Secure, transparent and reliable voting experience.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

{/* HOW IT WORKS SECTION */}
<section id="how-it-works" className="py-20 bg-white">
  <div className="max-w-6xl mx-auto px-6 text-center">
    <h2 className="reveal text-3xl font-bold">
      How It Works
    </h2>

    <p className="reveal mt-4 text-gray-600 max-w-2xl mx-auto">
      Our blockchain voting process ensures transparency,
      security and instant verification.
    </p>

    <div className="mt-12 grid md:grid-cols-3 gap-8">

      <div className="reveal bg-gray-50 p-6 rounded-xl shadow">
        <h3 className="font-semibold text-lg">1️⃣ Register</h3>
        <p className="text-gray-600 mt-2 text-sm">
          Create your secure account and verify identity.
        </p>
      </div>

      <div className="reveal bg-gray-50 p-6 rounded-xl shadow">
        <h3 className="font-semibold text-lg">2️⃣ Cast Vote</h3>
        <p className="text-gray-600 mt-2 text-sm">
          Vote securely using blockchain encryption.
        </p>
      </div>

      <div className="reveal bg-gray-50 p-6 rounded-xl shadow">
        <h3 className="font-semibold text-lg">3️⃣ Verify</h3>
        <p className="text-gray-600 mt-2 text-sm">
          Instantly verify your vote on the blockchain.
        </p>
      </div>

    </div>
  </div>
</section>


      {/* FOOTER */}
      <footer className="bg-blue-950 text-white py-10">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h3 className="text-xl font-bold text-teal-400">
            BlockVote
          </h3>
          <p className="text-gray-400 mt-2 text-sm">
            © 2026 BlockVote. Secure Blockchain Voting Platform.
          </p>
        </div>
      </footer>

    </div>
  );
}

export default Home;
