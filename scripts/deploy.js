const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Faucet = await ethers.getContractFactory("TokenFaucet");
  const faucet = await Faucet.deploy();
  await faucet.waitForDeployment();

  const Token = await ethers.getContractFactory("FaucetToken");
  const token = await Token.deploy(await faucet.getAddress());
  await token.waitForDeployment();

  await faucet.setToken(await token.getAddress());

  console.log("Faucet deployed to:", await faucet.getAddress());
  console.log("Token deployed to:", await token.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
