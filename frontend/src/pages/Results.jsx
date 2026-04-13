import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trophy, BarChart3, CheckCircle, Users, Vote, Calendar } from "lucide-react";

const API = "http://localhost:5000/api";

export default function Results() {

const [elections, setElections] = useState([]);
const [selectedElection, setSelectedElection] = useState(null);
const [candidates, setCandidates] = useState([]);

const [stats, setStats] = useState({
totalCandidates:0,
totalElections:0,
activeElections:0,
upcomingElections:0,
completedElections:0
});

const role = localStorage.getItem("role");

useEffect(()=>{
loadCompletedElections();
loadStats();
},[]);

const loadStats = async ()=>{
try{
const res = await axios.get(`${API}/dashboard/stats`);
setStats(res.data);
}catch(err){
console.error(err);
}
};

const loadCompletedElections = async ()=>{
try{

const res = await axios.get(`${API}/elections/completed`);

const publishedElections = res.data.filter(
(e)=>e.published === true && e.status === "completed"
);

setElections(publishedElections);

if(publishedElections.length > 0){
selectElection(publishedElections[0]);
}

}catch(err){
console.error(err);
}
};

const selectElection = async (election)=>{
try{

const token = localStorage.getItem("token");

const res = await axios.get(`${API}/results/${election._id}`,{
headers:{
Authorization:`Bearer ${token}`
}
});

setSelectedElection(res.data);
setCandidates(res.data.candidates);

}catch(err){
console.error(err);
}
};

const totalVotes = candidates.reduce((sum,c)=>sum+(c.votes||0),0);

const winner = candidates.reduce((max,c)=>
!max || c.votes > max.votes ? c : max
,null);

const radius = 70;
const circumference = 2*Math.PI*radius;

const colors = [
"#14b8a6",
"#8b5cf6",
"#22c55e",
"#3b82f6",
"#f97316"
];

let accumulated = 0;

const segments = candidates.map((c,index)=>{

const percent = totalVotes ? (c.votes/totalVotes)*100 : 0;

const dash = (percent/100)*circumference;

const segment = {
dashArray:`${dash} ${circumference}`,
dashOffset:-accumulated,
color:colors[index % colors.length]
};

accumulated += dash;

return segment;

});

return(

<div className="p-10 bg-gray-100 min-h-screen">

<h1 className="text-3xl font-bold mb-10">
Election Results
</h1>

{/* DASHBOARD STATS */}

<div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-10">

{role === "admin" && (
<>
<div className="bg-white shadow rounded-xl p-5 text-center">
<Users className="mx-auto text-purple-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.totalCandidates}</p>
<p className="text-sm text-gray-500">Total Candidates</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<BarChart3 className="mx-auto text-gray-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.totalElections}</p>
<p className="text-sm text-gray-500">Total Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<Vote className="mx-auto text-green-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.activeElections}</p>
<p className="text-sm text-gray-500">Active Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<Calendar className="mx-auto text-yellow-500 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.upcomingElections}</p>
<p className="text-sm text-gray-500">Upcoming Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<CheckCircle className="mx-auto text-green-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.completedElections}</p>
<p className="text-sm text-gray-500">Completed Elections</p>
</div>
</>
)}

{role === "voter" && (
<>
<div className="bg-white shadow rounded-xl p-5 text-center">
<CheckCircle className="mx-auto text-green-600 mb-2" size={22}/>
<p className="text-2xl font-bold">
{selectedElection?.userVotes ?? 0}
</p>
<p className="text-sm text-gray-500">Your Vote</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<Vote className="mx-auto text-green-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.activeElections}</p>
<p className="text-sm text-gray-500">Active Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<Calendar className="mx-auto text-yellow-500 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.upcomingElections}</p>
<p className="text-sm text-gray-500">Upcoming Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<CheckCircle className="mx-auto text-green-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.completedElections}</p>
<p className="text-sm text-gray-500">Completed Elections</p>
</div>

<div className="bg-white shadow rounded-xl p-5 text-center">
<BarChart3 className="mx-auto text-gray-600 mb-2" size={22}/>
<p className="text-2xl font-bold">{stats.totalElections}</p>
<p className="text-sm text-gray-500">Total Elections</p>
</div>
</>
)}

</div>

{/* MAIN GRID */}

<div className="grid grid-cols-1 lg:grid-cols-4 gap-10">

{/* LEFT PANEL */}

<div className="lg:col-span-1 bg-white rounded-3xl shadow-lg p-6">

<h2 className="font-semibold mb-6">
Completed Elections
</h2>

{elections.map((e)=>(
<div
key={e._id}
onClick={()=>selectElection(e)}
className={`p-4 rounded-xl mb-3 cursor-pointer border transition ${
selectedElection?.election?._id === e._id
? "border-teal-500 bg-teal-50"
: "border-gray-200 hover:bg-gray-50"
}`}
>

<p className="font-medium">{e.title}</p>

<p className="text-sm text-gray-500">
{e.votes || 0} votes cast
</p>

</div>
))}

</div>

{/* RIGHT PANEL */}

<div className="lg:col-span-3 space-y-8">

{selectedElection && (

<>

{/* RESULT HEADER */}

<div className="bg-white rounded-2xl shadow p-5">

<div className="flex justify-between items-center mb-4">

<div>

<h2 className="text-lg font-semibold">
{selectedElection.election?.title}
</h2>

<p className="text-xs text-gray-500">
Final Results
</p>

</div>

<span className="flex items-center text-green-600 text-xs font-medium">
<CheckCircle size={14} className="mr-1"/>
Verified
</span>

</div>

<div className="grid grid-cols-4 gap-4">

<div className="bg-gray-100 p-3 rounded-lg text-center">
<Users className="mx-auto text-purple-600 mb-1" size={16}/>
<p className="text-base font-semibold">
{selectedElection.totalVoters || 0}
</p>
<p className="text-xs text-gray-500">
Voters
</p>
</div>

<div className="bg-gray-100 p-3 rounded-lg text-center">
<BarChart3 className="mx-auto text-gray-600 mb-1" size={16}/>
<p className="text-base font-semibold">
{selectedElection.totalVotes || 0}
</p>
<p className="text-xs text-gray-500">
Votes
</p>
</div>

<div className="bg-gray-100 p-3 rounded-lg text-center">
<Vote className="mx-auto text-blue-600 mb-1" size={16}/>
<p className="text-base font-semibold">
{selectedElection.turnout || 0}%
</p>
<p className="text-xs text-gray-500">
Turnout
</p>
</div>

<div className="bg-gray-100 p-3 rounded-lg text-center">
<Trophy className="mx-auto text-yellow-500 mb-1" size={16}/>
<p className="text-base font-semibold truncate">
{winner?.name || "N/A"}
</p>
<p className="text-xs text-gray-500">
Winner
</p>
</div>

</div>

</div>

{/* VOTE DISTRIBUTION */}

<div className="bg-white rounded-2xl shadow p-6">

<h2 className="text-lg font-semibold mb-6">
Vote Distribution
</h2>

<div className="flex flex-col md:flex-row items-center gap-10">

<div className="relative">

<svg width="200" height="200" viewBox="0 0 200 200">

<circle
cx="100"
cy="100"
r={radius}
stroke="#e5e7eb"
strokeWidth="22"
fill="none"
/>

{segments.map((seg,i)=>(
<circle
key={i}
cx="100"
cy="100"
r={radius}
stroke={seg.color}
strokeWidth="22"
fill="none"
strokeDasharray={seg.dashArray}
strokeDashoffset={seg.dashOffset}
style={{
transform:"rotate(-90deg)",
transformOrigin:"50% 50%"
}}
/>
))}

</svg>

<div className="absolute inset-0 flex flex-col items-center justify-center">

<p className="text-xl font-bold">
{totalVotes}
</p>

<p className="text-gray-500 text-sm">
Votes
</p>

</div>

</div>

<div className="flex-1 space-y-5 w-full">

{candidates.map((c,index)=>{

const percent = totalVotes
? ((c.votes/totalVotes)*100).toFixed(1)
: 0;

return(

<div key={c._id}>

<div className="flex justify-between text-sm mb-1">

<div className="flex items-center gap-2">

<div
className="w-3 h-3 rounded-full"
style={{
backgroundColor:
colors[index % colors.length]
}}
/>

<span>{c.name}</span>

</div>

<span className="text-gray-600">
{c.votes} votes • {percent}%
</span>

</div>

<div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">

<div
className="h-3 rounded-full transition-all duration-700"
style={{
width:`${percent}%`,
background:colors[index % colors.length]
}}
/>

</div>

</div>

);

})}

</div>

</div>

</div>

{/* BLOCKCHAIN PANEL */}

<div className="bg-white rounded-3xl shadow-lg p-6 flex justify-between items-center">

<div>

<p className="text-sm text-gray-500">
Blockchain Record
</p>

<p className="text-xs text-gray-400 break-all">
Hash: {selectedElection.blockHash || "Not Generated"}
</p>

</div>

<span className="flex items-center text-green-600 text-sm font-medium">
<CheckCircle size={16} className="mr-2"/>
Blockchain Verified
</span>

</div>

</>

)}

</div>

</div>

</div>

);
}