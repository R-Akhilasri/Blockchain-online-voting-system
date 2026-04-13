import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Trophy,
  BarChart3,
  CheckCircle,
  Upload,
  Search,
  Filter,
  Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function ManageResults() {

const navigate = useNavigate();

const [search,setSearch] = useState("");
const [filter,setFilter] = useState("all");
const [elections,setElections] = useState([]);
const [showPopup,setShowPopup] = useState(false);
const [selectedElection,setSelectedElection] = useState(null);
const [winners,setWinners] = useState({});

const openPopup = async (election) => {
  try {

    const token = localStorage.getItem("token");

    const res = await axios.get(
      `${API}/results/${election._id}`,
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      }
    );

    setSelectedElection(res.data);
    setShowPopup(true);

  } catch (err) {
    console.error(err);
  }
};

useEffect(()=>{
loadResults();
},[]);

const loadResults = async () => {
  try {

    const token = localStorage.getItem("token");

    const res = await axios.get(`${API}/elections`);
    setElections(res.data);

    const winnerData = {};

    for (const election of res.data) {

      const result = await axios.get(
        `${API}/results/${election._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (result.data.candidates && result.data.candidates.length > 0) {

        const winner = result.data.candidates.reduce((a, b) =>
          a.votes > b.votes ? a : b
        );

        winnerData[election._id] = winner.name;

      }

    }

    setWinners(winnerData);

  } catch (err) {
    console.error(err);
  }
};

const declareWinner = async (id)=>{
try{

await axios.post(`${API}/results/declare/${id}`);

alert("Winner Declared");

loadResults();

}catch(err){
console.error(err);
}
};

const publishResult = async (id)=>{
try{

await axios.post(`${API}/results/publish/${id}`);

alert("Results Published");

loadResults();

}catch(err){
console.error(err);
}
};

const unpublishResult = async (id)=>{
try{

await axios.post(`${API}/results/unpublish/${id}`);

alert("Results Unpublished");

loadResults();

}catch(err){
console.error(err);
}
};

const getWinner = (candidates) => {
  if (!candidates || candidates.length === 0) return "Pending";

  const winner = candidates.reduce((max, candidate) =>
    candidate.votes > max.votes ? candidate : max
  );

  return `${winner.name} (${winner.votes} votes)`;
};

const filtered = elections.filter((e) => {

  const matchesSearch = e.title
    .toLowerCase()
    .includes(search.toLowerCase());

  // const allowedStatus =
  //   e.status === "live" || e.status === "completed";

  const matchesFilter =
    filter === "all" || e.status === filter || (filter === "published" && e.published);

  return matchesSearch && matchesFilter;

});

const totalElections = elections.length;

const published = elections.filter(
(e)=>e.published === true
).length;

const winnersDeclared = elections.filter(
(e)=>e.status === "completed"
).length;

const pendingPublish = elections.filter(
(e)=>e.status === "completed" && !e.published
).length;

return(

<div className="space-y-6">

{/* Header */}

<div className="flex justify-between items-center">

<h2 className="text-2xl font-bold">
Results Management
</h2>

</div>

{/* Stats Cards */}

<div className="grid grid-cols-1 md:grid-cols-4 gap-4">

<div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">

<BarChart3 className="text-blue-600" size={32}/>

<div>

<p className="text-gray-500 text-sm">
Total Elections
</p>

<p className="text-xl font-bold">
{totalElections}
</p>

</div>

</div>

<div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">

<CheckCircle className="text-green-600" size={32}/>

<div>

<p className="text-gray-500 text-sm">
Published
</p>

<p className="text-xl font-bold">
{published}
</p>

</div>

</div>

<div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">

<Trophy className="text-yellow-600" size={32}/>

<div>

<p className="text-gray-500 text-sm">
Winners Declared
</p>

<p className="text-xl font-bold">
{published}
</p>

</div>

</div>

<div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">

<Upload className="text-purple-600" size={32}/>

<div>

<p className="text-gray-500 text-sm">
Pending Publish
</p>

<p className="text-xl font-bold">
{pendingPublish}
</p>

</div>

</div>

</div>

{/* Search + Filter */}

<div className="bg-white p-4 rounded-xl shadow flex flex-col md:flex-row gap-4 justify-between">

<div className="flex items-center gap-2 border px-3 py-2 rounded-lg w-full md:w-1/3">

<Search size={18}/>

<input
type="text"
placeholder="Search election..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
className="outline-none w-full"
/>

</div>

<div className="flex items-center gap-2 border px-3 py-2 rounded-lg">

<Filter size={18}/>

<select
value={filter}
onChange={(e)=>setFilter(e.target.value)}
className="outline-none"
>

<option value="all">All</option>
<option value="live">Live</option>
<option value="completed">Completed</option>
<option value="published">Published</option>

</select>

</div>

</div>

{/* Results Table */}

<div className="bg-white rounded-xl shadow overflow-hidden">

<table className="w-full">

<thead className="bg-gray-100 text-left">

<tr>

<th className="p-3">Election</th>
<th className="p-3">Date</th>
<th className="p-3">Votes</th>
<th className="p-3">Winner</th>
<th className="p-3">Status</th>
<th className="p-3 text-center">Actions</th>

</tr>

</thead>

<tbody>

{filtered.map((election)=>(

<tr
key={election._id}
className="border-t hover:bg-gray-50"
>

<td className="p-3 font-medium">
{election.title}
</td>

<td className="p-3">
{new Date(election.endDate).toLocaleDateString()}
</td>

<td className="p-3">
{election.votes || election.totalVotes || 0}
</td>

<td className="p-3">
{winners[election._id] || "Pending"}
</td>

<td className="p-3">

<span
className={`px-3 py-1 text-sm rounded-full ${
election.published
? "bg-green-100 text-green-700"
: election.status === "live"
? "bg-blue-100 text-blue-700"
: "bg-gray-100 text-gray-700"
}`}
>

{election.published ? "published" : election.status}

</span>

</td>

<td className="p-3">

<div className="flex justify-center gap-2">

<button
onClick={() => openPopup(election)}
className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded flex items-center gap-1"
>
<Eye size={16}/>
View
</button>



{election.published ? (

<button
onClick={()=>unpublishResult(election._id)}
className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
>
Unpublish
</button>

) : (

<button
onClick={()=>publishResult(election._id)}
disabled={election.status !== "completed"}
className={`px-3 py-1 rounded text-white ${
election.status === "completed"
? "bg-green-600 hover:bg-green-700"
: "bg-gray-400 cursor-not-allowed px-5 py-1"
}`}
>
Publish
</button>

)}
</div>

</td>

</tr>

))}

</tbody>

</table>

{showPopup && selectedElection && (

<div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">

<div className="bg-white rounded-xl shadow-lg w-[500px] p-6">

<div className="flex justify-between items-center mb-4">

<h3 className="text-lg font-bold">Vote Distribution</h3>

<button
onClick={()=>setShowPopup(false)}
className="text-gray-500 text-xl"
>
✕
</button>

</div>

{selectedElection.candidates?.map((candidate)=>{

const totalVotes = selectedElection.candidates.reduce(
(sum,c)=>sum+c.votes,
0
);

const percentage =
totalVotes === 0
? 0
: ((candidate.votes/totalVotes)*100).toFixed(1);

return(

<div key={candidate._id} className="mb-4">

<div className="flex justify-between text-sm mb-1">

<span>{candidate.name}</span>

<span>
{candidate.votes} votes ({percentage}%)
</span>

</div>

<div className="w-full bg-gray-200 rounded h-3">

<div
className="bg-blue-600 h-3 rounded"
style={{width:`${percentage}%`}}
></div>

</div>

</div>

)

})}

</div>

</div>

)}
</div>


</div>

);

}