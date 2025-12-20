// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract FaucetToken is ERC20 {
    // Maximum tokens that can ever exist
    uint256 public constant MAX_SUPPLY = 1_000_000 ether;

    // Faucet address allowed to mint
    address public immutable faucet;

    constructor(address _faucet) ERC20("FaucetToken", "FTK") {
        require(_faucet != address(0), "Invalid faucet address");
        faucet = _faucet;
    }

    function mint(address to, uint256 amount) external {
        require(msg.sender == faucet, "Only faucet can mint");
        require(
            totalSupply() + amount <= MAX_SUPPLY,
            "Max supply exceeded"
        );
        _mint(to, amount);
    }
}
