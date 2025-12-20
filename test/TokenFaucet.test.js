const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Token Faucet", function () {
  let owner, user1, user2;
  let token, faucet;

  const FAUCET_AMOUNT = ethers.parseEther("100");
  const MAX_LIFETIME = ethers.parseEther("1000");
  const DAY = 24 * 60 * 60;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy Faucet (NO constructor args)
    const Faucet = await ethers.getContractFactory("TokenFaucet");
    faucet = await Faucet.deploy();
    await faucet.waitForDeployment();

    // Deploy Token with faucet address
    const Token = await ethers.getContractFactory("FaucetToken");
    token = await Token.deploy(await faucet.getAddress());
    await token.waitForDeployment();

    // Configure faucet with token address (one-time)
    await faucet.setToken(await token.getAddress());
  });

  it("should allow a user to claim tokens successfully", async function () {
    await faucet.connect(user1).requestTokens();

    const balance = await token.balanceOf(user1.address);
    expect(balance).to.equal(FAUCET_AMOUNT);
  });

  it("should enforce 24-hour cooldown", async function () {
    await faucet.connect(user1).requestTokens();

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Cooldown period not elapsed");
  });

  it("should allow claim after cooldown passes", async function () {
    await faucet.connect(user1).requestTokens();

    await ethers.provider.send("evm_increaseTime", [DAY]);
    await ethers.provider.send("evm_mine");

    await faucet.connect(user1).requestTokens();

    const balance = await token.balanceOf(user1.address);
    expect(balance).to.equal(FAUCET_AMOUNT * 2n);
  });

  it("should enforce lifetime claim limit", async function () {
    for (let i = 0; i < 10; i++) {
      await faucet.connect(user1).requestTokens();
      await ethers.provider.send("evm_increaseTime", [DAY]);
      await ethers.provider.send("evm_mine");
    }

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Lifetime claim limit reached");

    const claimed = await faucet.totalClaimed(user1.address);
    expect(claimed).to.equal(MAX_LIFETIME);
  });

  it("should allow admin to pause and block claims", async function () {
    await faucet.connect(owner).setPaused(true);

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Faucet is paused");
  });

  it("should prevent non-admin from pausing", async function () {
    await expect(
      faucet.connect(user1).setPaused(true)
    ).to.be.revertedWith("Only admin");
  });

  it("should track users independently", async function () {
    await faucet.connect(user1).requestTokens();
    await faucet.connect(user2).requestTokens();

    const b1 = await token.balanceOf(user1.address);
    const b2 = await token.balanceOf(user2.address);

    expect(b1).to.equal(FAUCET_AMOUNT);
    expect(b2).to.equal(FAUCET_AMOUNT);
  });
});
