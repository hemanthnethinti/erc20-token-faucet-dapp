// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20Mintable {
    function mint(address to, uint256 amount) external;
}

contract TokenFaucet {
    uint256 public constant FAUCET_AMOUNT = 100 ether;
    uint256 public constant COOLDOWN_TIME = 24 hours;
    uint256 public constant MAX_LIFETIME_CLAIM = 1000 ether;

    address public admin;
    bool private paused;
    IERC20Mintable public token;

    mapping(address => uint256) public lastClaimAt;
    mapping(address => uint256) public totalClaimed;

    event TokensClaimed(address indexed user, uint256 amount, uint256 timestamp);
    event FaucetPaused(bool paused);

    constructor() {
        admin = msg.sender;
    }

    function setToken(address tokenAddress) external {
        require(msg.sender == admin, "Only admin");
        require(address(token) == address(0), "Token already set");
        require(tokenAddress != address(0), "Invalid token address");
        token = IERC20Mintable(tokenAddress);
    }

    function requestTokens() external {
        require(address(token) != address(0), "Token not configured");
        require(!paused, "Faucet is paused");
        require(
            block.timestamp >= lastClaimAt[msg.sender] + COOLDOWN_TIME,
            "Cooldown period not elapsed"
        );
        require(
            totalClaimed[msg.sender] + FAUCET_AMOUNT <= MAX_LIFETIME_CLAIM,
            "Lifetime claim limit reached"
        );

        lastClaimAt[msg.sender] = block.timestamp;
        totalClaimed[msg.sender] += FAUCET_AMOUNT;

        token.mint(msg.sender, FAUCET_AMOUNT);

        emit TokensClaimed(msg.sender, FAUCET_AMOUNT, block.timestamp);
    }

    function canClaim(address user) external view returns (bool) {
        if (paused) return false;
        if (address(token) == address(0)) return false;
        if (block.timestamp < lastClaimAt[user] + COOLDOWN_TIME) return false;
        if (totalClaimed[user] >= MAX_LIFETIME_CLAIM) return false;
        return true;
    }

    function remainingAllowance(address user) external view returns (uint256) {
        if (totalClaimed[user] >= MAX_LIFETIME_CLAIM) return 0;
        return MAX_LIFETIME_CLAIM - totalClaimed[user];
    }

    function setPaused(bool _paused) external {
        require(msg.sender == admin, "Only admin");
        paused = _paused;
        emit FaucetPaused(_paused);
    }

    function isPaused() external view returns (bool) {
        return paused;
    }
}
