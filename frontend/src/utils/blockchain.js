import { ethers } from "ethers";
import contractABI from "../contracts/VotingABI.json";

const contractAddress = "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS";

export const getContract = async () => {
  if (!window.ethereum) {
    alert("Install MetaMask");
    return null;
  }

  await window.ethereum.request({ method: "eth_requestAccounts" });

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return new ethers.Contract(contractAddress, contractABI, signer);
};

export const voteOnBlockchain = async (electionId) => {
  try {
    const contract = await getContract();
    const tx = await contract.vote(electionId);
    await tx.wait();
    return true;
  } catch (error) {
    alert(error.reason || "Voting failed");
    return false;
  }
};

export const getVoteCount = async (electionId) => {
  try {
    const contract = await getContract();
    const count = await contract.getVotes(electionId);
    return Number(count);
  } catch (error) {
    return 0;
  }
};
