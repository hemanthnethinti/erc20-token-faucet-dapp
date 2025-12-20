import { useState } from "react";
import { ethers } from "ethers";

const FAUCET_ADDRESS = "0x1FE8c69C3D11Ce304e67C02cB8E809a27af89328";

const FAUCET_ABI = [
  "function requestTokens() external",
  "function canClaim(address user) view returns (bool)",
];

function App() {
  const [account, setAccount] = useState(null);
  const [status, setStatus] = useState("");

  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask not found");
      return;
    }
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    setAccount(accounts[0]);
  }

  async function claimTokens() {
    try {
      if (!window.ethereum) return;

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const faucet = new ethers.Contract(
        FAUCET_ADDRESS,
        FAUCET_ABI,
        signer
      );

      setStatus("Sending transaction...");
      const tx = await faucet.requestTokens();
      await tx.wait();

      setStatus("Tokens claimed successfully 🎉");
    } catch (err) {
      console.error(err);
      setStatus("Claim failed (cooldown / limit / paused)");
    }
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>ERC-20 Token Faucet</h1>

      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <>
          <p>Connected: {account}</p>
          <button onClick={claimTokens}>Claim Tokens</button>
        </>
      )}

      <p>{status}</p>
    </div>
  );
}

export default App;
