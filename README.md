# ERC20 Token Faucet DApp

This project implements a complete ERC20 token faucet system deployed on the Sepolia testnet.

## Features
- ERC20 mintable token
- Faucet with 24-hour cooldown
- Lifetime claim limit per user
- Admin pause control
- Fully tested with Hardhat
- Contracts verified on Etherscan

## Tech Stack
- Solidity
- Hardhat
- Ethers.js
- Sepolia Testnet
- Vite + React (frontend scaffold)

## Smart Contracts
- **FaucetToken**: ERC20 token with restricted minting
- **TokenFaucet**: Controls token distribution logic

## Commands
```bash
npx hardhat test
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
