/**
 * Solidity Source, Hardhat Scripts, Test Suite, Remix Instructions,
 * Architecture Diagrams and Metadata for Blockchain-Powered Carbon Credit Trading Platform.
 */

export const SOLIDITY_CONTRACT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CarbonCreditTrading
 * @author Sustainability Platform Architect & Web3 Engineer
 * @notice Industry-grade Smart Contract for simulated Carbon Credit Issuance, Trading, and Retirement.
 * @dev Implements ERC-721/1155 style asset lifecycle with Checks-Effects-Interactions & ReentrancyGuard.
 * 
 * DISCLAIMER:
 * This contract is designed for academic, demonstration, and course project evaluation.
 * It simulates real-world carbon registries (e.g., Verra, Gold Standard) using test accounts
 * and does not claim to create legally binding or officially recognized carbon assets.
 */

contract CarbonCreditTrading {
    // -------------------------------------------------------------
    // ENUMS & CUSTOM ERRORS
    // -------------------------------------------------------------

    enum CreditStatus {
        ACTIVE,     // Credit is valid, held by owner, eligible for trading/retirement
        LISTED,     // Credit is locked in active marketplace listing
        RETIRED     // Credit is permanently burned/retired with certificate; cannot be transferred or sold
    }

    error NotContractAdmin();
    error NotAuthorizedIssuer();
    error NotCreditOwner();
    error InvalidAddress();
    error ZeroTonnesNotAllowed();
    error CreditDoesNotExist();
    error CreditAlreadyRetired();
    error CreditAlreadyListed();
    error CreditNotListed();
    error InvalidListingPrice();
    error IncorrectEtherAmountSent();
    error CannotBuyOwnListing();
    error TransferFailed();
    error ReentrancyGuardTriggered();

    // -------------------------------------------------------------
    // DATA STRUCTURES
    // -------------------------------------------------------------

    struct CarbonCredit {
        uint256 creditId;
        string projectTitle;
        string projectType;
        uint256 vintageYear;
        uint256 tonnesCO2e;
        string ipfsMetadataHash;      // IPFS CID or URI linking to off-chain project documentation
        address owner;                // Current holding wallet
        address issuer;               // Accredited entity who issued the credit
        CreditStatus status;          // ACTIVE, LISTED, or RETIRED
        uint256 issuedTimestamp;      // Block timestamp of creation
        uint256 retirementTimestamp;  // Block timestamp of permanent retirement (0 if active)
        string retirementReason;      // Purpose / Scope 1-3 offset goal
        string retirementBeneficiary; // Entity / Organization on certificate
    }

    struct Listing {
        uint256 creditId;
        address payable seller;
        uint256 priceWei;
        bool isActive;
        uint256 listedAt;
    }

    struct IssuerDetails {
        string organizationName;
        string accreditationNumber;
        uint256 registeredAt;
        bool isAuthorized;
    }

    // -------------------------------------------------------------
    // STATE VARIABLES
    // -------------------------------------------------------------

    address public immutable admin;
    uint256 private _creditIdCounter;
    uint256 private _totalRetiredTonnes;
    uint256 private _totalIssuedTonnes;

    // Security Reentrancy Lock
    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;
    uint256 private _statusLock;

    // Mappings
    mapping(address => IssuerDetails) public authorizedIssuers;
    mapping(uint256 => CarbonCredit) private _credits;
    mapping(uint256 => Listing) public marketplaceListings;
    mapping(address => uint256[]) private _ownerCreditIds;

    // -------------------------------------------------------------
    // EVENTS
    // -------------------------------------------------------------

    event IssuerRegistered(
        address indexed issuerAddress,
        string organizationName,
        string accreditationNumber,
        uint256 timestamp
    );

    event IssuerDeauthorized(
        address indexed issuerAddress,
        uint256 timestamp
    );

    event CreditIssued(
        uint256 indexed creditId,
        address indexed issuer,
        address indexed initialOwner,
        string projectTitle,
        string projectType,
        uint256 vintageYear,
        uint256 tonnesCO2e,
        string ipfsMetadataHash,
        uint256 timestamp
    );

    event CreditListed(
        uint256 indexed creditId,
        address indexed seller,
        uint256 priceWei,
        uint256 timestamp
    );

    event ListingCancelled(
        uint256 indexed creditId,
        address indexed seller,
        uint256 timestamp
    );

    event CreditPurchased(
        uint256 indexed creditId,
        address indexed seller,
        address indexed buyer,
        uint256 priceWei,
        uint256 timestamp
    );

    event CreditTransferred(
        uint256 indexed creditId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event CreditRetired(
        uint256 indexed creditId,
        address indexed owner,
        uint256 tonnesCO2e,
        string beneficiary,
        string reason,
        uint256 timestamp
    );

    // -------------------------------------------------------------
    // MODIFIERS
    // -------------------------------------------------------------

    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotContractAdmin();
        _;
    }

    modifier onlyIssuer() {
        if (!authorizedIssuers[msg.sender].isAuthorized) revert NotAuthorizedIssuer();
        _;
    }

    modifier onlyOwner(uint256 _creditId) {
        if (_credits[_creditId].owner != msg.sender) revert NotCreditOwner();
        _;
    }

    modifier nonReentrant() {
        if (_statusLock == _ENTERED) revert ReentrancyGuardTriggered();
        _statusLock = _ENTERED;
        _;
        _statusLock = _NOT_ENTERED;
    }

    // -------------------------------------------------------------
    // CONSTRUCTOR
    // -------------------------------------------------------------

    constructor() {
        admin = msg.sender;
        _statusLock = _NOT_ENTERED;
    }

    // -------------------------------------------------------------
    // A. ROLE MANAGEMENT (ADMIN ONLY)
    // -------------------------------------------------------------

    /**
     * @notice Admin registers and authorizes an audited carbon-credit issuing authority
     * @param _issuer Address of the verifier / issuer
     * @param _organization Organization name (e.g., "Global Carbon Standard Sim")
     * @param _accreditation Accreditation code / license
     */
    function registerIssuer(
        address _issuer,
        string calldata _organization,
        string calldata _accreditation
    ) external onlyAdmin {
        if (_issuer == address(0)) revert InvalidAddress();
        
        authorizedIssuers[_issuer] = IssuerDetails({
            organizationName: _organization,
            accreditationNumber: _accreditation,
            registeredAt: block.timestamp,
            isAuthorized: true
        });

        emit IssuerRegistered(_issuer, _organization, _accreditation, block.timestamp);
    }

    /**
     * @notice Admin revokes an issuer's authorization
     */
    function deauthorizeIssuer(address _issuer) external onlyAdmin {
        if (!authorizedIssuers[_issuer].isAuthorized) revert NotAuthorizedIssuer();
        authorizedIssuers[_issuer].isAuthorized = false;
        emit IssuerDeauthorized(_issuer, block.timestamp);
    }

    // -------------------------------------------------------------
    // B. ISSUANCE LOGIC (ISSUER ONLY)
    // -------------------------------------------------------------

    /**
     * @notice Creates a new verified carbon credit asset on-chain
     * @param _projectTitle Name of the carbon offset project
     * @param _projectType Category (e.g., Solar, Forestry, Methane Capture)
     * @param _vintageYear Vintage year when carbon reduction occurred
     * @param _tonnesCO2e Metric tonnes of CO2 equivalent offset
     * @param _ipfsMetadataHash IPFS CID pointing to JSON documentation & audit evidence
     * @param _initialOwner Recipient wallet receiving the tokenized credit
     */
    function issueCarbonCredit(
        string calldata _projectTitle,
        string calldata _projectType,
        uint256 _vintageYear,
        uint256 _tonnesCO2e,
        string calldata _ipfsMetadataHash,
        address _initialOwner
    ) external onlyIssuer returns (uint256 newCreditId) {
        if (_initialOwner == address(0)) revert InvalidAddress();
        if (_tonnesCO2e == 0) revert ZeroTonnesNotAllowed();

        _creditIdCounter++;
        newCreditId = _creditIdCounter;

        _credits[newCreditId] = CarbonCredit({
            creditId: newCreditId,
            projectTitle: _projectTitle,
            projectType: _projectType,
            vintageYear: _vintageYear,
            tonnesCO2e: _tonnesCO2e,
            ipfsMetadataHash: _ipfsMetadataHash,
            owner: _initialOwner,
            issuer: msg.sender,
            status: CreditStatus.ACTIVE,
            issuedTimestamp: block.timestamp,
            retirementTimestamp: 0,
            retirementReason: "",
            retirementBeneficiary: ""
        });

        _ownerCreditIds[_initialOwner].push(newCreditId);
        _totalIssuedTonnes += _tonnesCO2e;

        emit CreditIssued(
            newCreditId,
            msg.sender,
            _initialOwner,
            _projectTitle,
            _projectType,
            _vintageYear,
            _tonnesCO2e,
            _ipfsMetadataHash,
            block.timestamp
        );
    }

    // -------------------------------------------------------------
    // C. MARKETPLACE LOGIC (LIST, BUY, CANCEL)
    // -------------------------------------------------------------

    /**
     * @notice Lists an active carbon credit for sale in the marketplace
     * @param _creditId Unique ID of the credit
     * @param _priceWei Sale price in Wei (test ETH)
     */
    function listCreditForSale(uint256 _creditId, uint256 _priceWei) external onlyOwner(_creditId) {
        CarbonCredit storage credit = _credits[_creditId];
        
        if (credit.status == CreditStatus.RETIRED) revert CreditAlreadyRetired();
        if (credit.status == CreditStatus.LISTED) revert CreditAlreadyListed();
        if (_priceWei == 0) revert InvalidListingPrice();

        credit.status = CreditStatus.LISTED;

        marketplaceListings[_creditId] = Listing({
            creditId: _creditId,
            seller: payable(msg.sender),
            priceWei: _priceWei,
            isActive: true,
            listedAt: block.timestamp
        });

        emit CreditListed(_creditId, msg.sender, _priceWei, block.timestamp);
    }

    /**
     * @notice Cancels an active marketplace listing and returns credit to ACTIVE status
     */
    function cancelListing(uint256 _creditId) external {
        Listing storage listing = marketplaceListings[_creditId];
        if (!listing.isActive) revert CreditNotListed();
        if (listing.seller != msg.sender && msg.sender != admin) revert NotCreditOwner();

        listing.isActive = false;
        _credits[_creditId].status = CreditStatus.ACTIVE;

        emit ListingCancelled(_creditId, msg.sender, block.timestamp);
    }

    /**
     * @notice Purchases a listed credit using test Ether
     * @dev Follows Checks-Effects-Interactions pattern with reentrancy protection
     * @param _creditId Unique ID of the credit being purchased
     */
    function buyCredit(uint256 _creditId) external payable nonReentrant {
        Listing storage listing = marketplaceListings[_creditId];
        CarbonCredit storage credit = _credits[_creditId];

        // 1. CHECKS
        if (!listing.isActive || credit.status != CreditStatus.LISTED) revert CreditNotListed();
        if (credit.status == CreditStatus.RETIRED) revert CreditAlreadyRetired();
        if (msg.value != listing.priceWei) revert IncorrectEtherAmountSent();
        if (listing.seller == msg.sender) revert CannotBuyOwnListing();

        address payable seller = listing.seller;
        uint256 price = listing.priceWei;

        // 2. EFFECTS
        listing.isActive = false;
        credit.status = CreditStatus.ACTIVE;
        address previousOwner = credit.owner;
        credit.owner = msg.sender;

        _removeOwnerCredit(previousOwner, _creditId);
        _ownerCreditIds[msg.sender].push(_creditId);

        // 3. INTERACTIONS
        (bool success, ) = seller.call{value: price}("");
        if (!success) revert TransferFailed();

        emit CreditPurchased(_creditId, seller, msg.sender, price, block.timestamp);
        emit CreditTransferred(_creditId, previousOwner, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------
    // D. PEER-TO-PEER TRANSFER LOGIC
    // -------------------------------------------------------------

    /**
     * @notice Direct transfer of active credit to another wallet without marketplace
     */
    function transferCredit(uint256 _creditId, address _to) external onlyOwner(_creditId) {
        if (_to == address(0)) revert InvalidAddress();
        if (_to == msg.sender) revert InvalidAddress();

        CarbonCredit storage credit = _credits[_creditId];
        if (credit.status == CreditStatus.RETIRED) revert CreditAlreadyRetired();
        if (credit.status == CreditStatus.LISTED) revert CreditAlreadyListed();

        address from = credit.owner;
        credit.owner = _to;

        _removeOwnerCredit(from, _creditId);
        _ownerCreditIds[_to].push(_creditId);

        emit CreditTransferred(_creditId, from, _to, block.timestamp);
    }

    // -------------------------------------------------------------
    // E. RETIREMENT LOGIC (PERMANENT OFFSET / BURN)
    // -------------------------------------------------------------

    /**
     * @notice Permanently retires carbon credit to claim environmental offset.
     * @dev Once retired, status becomes RETIRED. Cannot be listed, transferred, or re-retired.
     * @param _creditId Unique ID of credit
     * @param _beneficiary Name of person or corporate entity claiming the offset
     * @param _reason Specific offset purpose (e.g. "Corporate Scope 2 Emissions 2026")
     */
    function retireCredit(
        uint256 _creditId,
        string calldata _beneficiary,
        string calldata _reason
    ) external onlyOwner(_creditId) {
        CarbonCredit storage credit = _credits[_creditId];
        
        if (credit.status == CreditStatus.RETIRED) revert CreditAlreadyRetired();
        if (credit.status == CreditStatus.LISTED) revert CreditAlreadyListed();

        credit.status = CreditStatus.RETIRED;
        credit.retirementTimestamp = block.timestamp;
        credit.retirementBeneficiary = _beneficiary;
        credit.retirementReason = _reason;

        _totalRetiredTonnes += credit.tonnesCO2e;

        emit CreditRetired(
            _creditId,
            msg.sender,
            credit.tonnesCO2e,
            _beneficiary,
            _reason,
            block.timestamp
        );
    }

    // -------------------------------------------------------------
    // F. VIEW & HELPER FUNCTIONS
    // -------------------------------------------------------------

    function getCreditDetails(uint256 _creditId) external view returns (CarbonCredit memory) {
        if (_creditId == 0 || _creditId > _creditIdCounter) revert CreditDoesNotExist();
        return _credits[_creditId];
    }

    function getOwnerCredits(address _owner) external view returns (uint256[] memory) {
        return _ownerCreditIds[_owner];
    }

    function getTotalIssuedCredits() external view returns (uint256) {
        return _creditIdCounter;
    }

    function getTotalImpactStats() external view returns (uint256 issuedTonnes, uint256 retiredTonnes) {
        return (_totalIssuedTonnes, _totalRetiredTonnes);
    }

    function isIssuerAuthorized(address _issuer) external view returns (bool) {
        return authorizedIssuers[_issuer].isAuthorized;
    }

    // Internal helper to prune credit array when ownership transfers
    function _removeOwnerCredit(address _owner, uint256 _creditId) internal {
        uint256[] storage ids = _ownerCreditIds[_owner];
        uint256 len = ids.length;
        for (uint256 i = 0; i < len; i++) {
            if (ids[i] == _creditId) {
                ids[i] = ids[len - 1];
                ids.pop();
                break;
            }
        }
    }
}`;

export const HARDHAT_CONFIG_CODE = `require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};
`;

export const HARDHAT_DEPLOY_CODE = `const hre = require("hardhat");

async function main() {
  console.log("----------------------------------------------------");
  console.log("Deploying CarbonCreditTrading to Network:", hre.network.name);
  console.log("----------------------------------------------------");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer Address:", deployer.address);
  console.log("Account Balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  const CarbonCreditTrading = await hre.ethers.getContractFactory("CarbonCreditTrading");
  const contract = await CarbonCreditTrading.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ CarbonCreditTrading deployed successfully to:", contractAddress);
  console.log("Contract Admin set to:", await contract.admin());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
`;

export const HARDHAT_TEST_CODE = `const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarbonCreditTrading - Comprehensive 18 Test Case Suite", function () {
  let CarbonCreditTrading;
  let contract;
  let admin, issuer, seller, buyer, unauthorized;
  const VINTAGE_YEAR = 2026;
  const TONNES_10 = 10;
  const IPFS_HASH = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/project_001.json";

  beforeEach(async function () {
    [admin, issuer, seller, buyer, unauthorized] = await ethers.getSigners();
    CarbonCreditTrading = await ethers.getContractFactory("CarbonCreditTrading");
    contract = await CarbonCreditTrading.deploy();
    await contract.waitForDeployment();
  });

  // 1. Admin registers issuer
  it("1. Admin registers issuer successfully", async function () {
    await expect(contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-2026-99"))
      .to.emit(contract, "IssuerRegistered")
      .withArgs(issuer.address, "Global Clean Standard", "ACCR-2026-99", (val) => val > 0);

    const issuerData = await contract.authorizedIssuers(issuer.address);
    expect(issuerData.isAuthorized).to.be.true;
    expect(issuerData.organizationName).to.equal("Global Clean Standard");
  });

  // 2. Unauthorized user cannot register issuer
  it("2. Unauthorized user cannot register issuer (reverts NotContractAdmin)", async function () {
    await expect(
      contract.connect(unauthorized).registerIssuer(issuer.address, "Fake Registry", "BAD-01")
    ).to.be.revertedWithCustomError(contract, "NotContractAdmin");
  });

  // 3. Authorized issuer creates carbon credit
  it("3. Authorized issuer creates carbon credit successfully", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");

    await expect(
      contract.connect(issuer).issueCarbonCredit(
        "Solar Clean Grid Project",
        "Solar Energy",
        VINTAGE_YEAR,
        TONNES_10,
        IPFS_HASH,
        seller.address
      )
    )
      .to.emit(contract, "CreditIssued")
      .withArgs(1, issuer.address, seller.address, "Solar Clean Grid Project", "Solar Energy", VINTAGE_YEAR, TONNES_10, IPFS_HASH, (val) => val > 0);

    const credit = await contract.getCreditDetails(1);
    expect(credit.owner).to.equal(seller.address);
    expect(credit.tonnesCO2e).to.equal(TONNES_10);
    expect(credit.status).to.equal(0); // ACTIVE
  });

  // 4. Unauthorized address cannot issue
  it("4. Unauthorized address cannot issue credit (reverts NotAuthorizedIssuer)", async function () {
    await expect(
      contract.connect(unauthorized).issueCarbonCredit(
        "Invalid Project",
        "Solar Energy",
        VINTAGE_YEAR,
        TONNES_10,
        IPFS_HASH,
        seller.address
      )
    ).to.be.revertedWithCustomError(contract, "NotAuthorizedIssuer");
  });

  // 5. Zero-tonne credit rejected
  it("5. Zero-tonne credit rejected (reverts ZeroTonnesNotAllowed)", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await expect(
      contract.connect(issuer).issueCarbonCredit(
        "Zero Tonne Project",
        "Solar Energy",
        VINTAGE_YEAR,
        0,
        IPFS_HASH,
        seller.address
      )
    ).to.be.revertedWithCustomError(contract, "ZeroTonnesNotAllowed");
  });

  // 6. Owner lists credit
  it("6. Owner lists active credit for sale", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    const priceWei = ethers.parseEther("0.25");
    await expect(contract.connect(seller).listCreditForSale(1, priceWei))
      .to.emit(contract, "CreditListed")
      .withArgs(1, seller.address, priceWei, (val) => val > 0);

    const credit = await contract.getCreditDetails(1);
    expect(credit.status).to.equal(1); // LISTED
  });

  // 7. Non-owner listing rejected
  it("7. Non-owner listing rejected (reverts NotCreditOwner)", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    const priceWei = ethers.parseEther("0.25");
    await expect(
      contract.connect(unauthorized).listCreditForSale(1, priceWei)
    ).to.be.revertedWithCustomError(contract, "NotCreditOwner");
  });

  // 8. Buyer purchases credit & 9. Ownership changes & 10. Seller receives test payment & 11. Listing closes
  it("8-11. Buyer purchases listed credit: ownership transfers, payment sent, listing closes", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    const priceWei = ethers.parseEther("0.5");
    await contract.connect(seller).listCreditForSale(1, priceWei);

    const sellerBalBefore = await ethers.provider.getBalance(seller.address);

    await expect(contract.connect(buyer).buyCredit(1, { value: priceWei }))
      .to.emit(contract, "CreditPurchased")
      .withArgs(1, seller.address, buyer.address, priceWei, (val) => val > 0);

    const sellerBalAfter = await ethers.provider.getBalance(seller.address);
    expect(sellerBalAfter - sellerBalBefore).to.equal(priceWei);

    const credit = await contract.getCreditDetails(1);
    expect(credit.owner).to.equal(buyer.address);
    expect(credit.status).to.equal(0); // Returned to ACTIVE under new owner

    const listing = await contract.marketplaceListings(1);
    expect(listing.isActive).to.be.false;
  });

  // 12. Owner transfers active credit
  it("12. Owner transfers active credit directly to another wallet", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    await expect(contract.connect(seller).transferCredit(1, buyer.address))
      .to.emit(contract, "CreditTransferred")
      .withArgs(1, seller.address, buyer.address, (val) => val > 0);

    const credit = await contract.getCreditDetails(1);
    expect(credit.owner).to.equal(buyer.address);
  });

  // 13. Owner retires credit
  it("13. Owner retires credit and records timestamp, beneficiary & reason", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    await expect(
      contract.connect(seller).retireCredit(1, "Acme Green Corp", "Scope 2 Clean Energy Offset 2026")
    )
      .to.emit(contract, "CreditRetired")
      .withArgs(1, seller.address, 10, "Acme Green Corp", "Scope 2 Clean Energy Offset 2026", (val) => val > 0);

    const credit = await contract.getCreditDetails(1);
    expect(credit.status).to.equal(2); // RETIRED
    expect(credit.retirementBeneficiary).to.equal("Acme Green Corp");
    expect(credit.retirementTimestamp).to.be.greaterThan(0);
  });

  // 14. Non-owner retirement rejected
  it("14. Non-owner retirement rejected (reverts NotCreditOwner)", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);

    await expect(
      contract.connect(unauthorized).retireCredit(1, "Fake Corp", "Hacked Offset")
    ).to.be.revertedWithCustomError(contract, "NotCreditOwner");
  });

  // 15. Retired credit cannot transfer
  it("15. Retired credit cannot be transferred (reverts CreditAlreadyRetired)", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);
    await contract.connect(seller).retireCredit(1, "Acme", "Retirement");

    await expect(
      contract.connect(seller).transferCredit(1, buyer.address)
    ).to.be.revertedWithCustomError(contract, "CreditAlreadyRetired");
  });

  // 16. Retired credit cannot list
  it("16. Retired credit cannot be listed (reverts CreditAlreadyRetired)", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);
    await contract.connect(seller).retireCredit(1, "Acme", "Retirement");

    await expect(
      contract.connect(seller).listCreditForSale(1, ethers.parseEther("0.1"))
    ).to.be.revertedWithCustomError(contract, "CreditAlreadyRetired");
  });

  // 17. Double purchase prevented / Incorrect payment
  it("17. Double purchase or incorrect price rejected", async function () {
    await contract.connect(admin).registerIssuer(issuer.address, "Global Clean Standard", "ACCR-01");
    await contract.connect(issuer).issueCarbonCredit("Solar Project", "Solar Energy", 2026, 10, IPFS_HASH, seller.address);
    const priceWei = ethers.parseEther("0.5");
    await contract.connect(seller).listCreditForSale(1, priceWei);

    // Insufficient payment
    await expect(
      contract.connect(buyer).buyCredit(1, { value: ethers.parseEther("0.2") })
    ).to.be.revertedWithCustomError(contract, "IncorrectEtherAmountSent");

    // Buy successfully first time
    await contract.connect(buyer).buyCredit(1, { value: priceWei });

    // Second buy attempt by unauthorized
    await expect(
      contract.connect(unauthorized).buyCredit(1, { value: priceWei })
    ).to.be.revertedWithCustomError(contract, "CreditNotListed");
  });

  // 18. Event emission verified
  it("18. All core lifecycle events properly emitted with valid logs", async function () {
    const regTx = await contract.connect(admin).registerIssuer(issuer.address, "EcoAudit Registry", "EA-778");
    const regReceipt = await regTx.wait();
    expect(regReceipt.logs.length).to.be.greaterThan(0);

    const issueTx = await contract.connect(issuer).issueCarbonCredit(
      "Wind Power Generation",
      "Wind Power",
      2026,
      25,
      IPFS_HASH,
      seller.address
    );
    const issueReceipt = await issueTx.wait();
    expect(issueReceipt.logs.length).to.be.greaterThan(0);
  });
});
`;

import { ProjectMetadata } from '../types/carbon';

export const SAMPLE_METADATA_JSON_001: ProjectMetadata = {
  projectName: "Sahara Desert Solar Grid & Battery Storage",
  projectType: "Solar Energy",
  country: "Morocco",
  vintageYear: 2026,
  methodology: "ACM0002 - Grid-connected electricity generation from renewable sources (Simulated)",
  simulatedVerificationStatus: "Verified by GoldStandardSim",
  co2eQuantity: 10,
  documentHash: "QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k",
  developer: "Atlas Clean Power Ltd",
  registryStandard: "ISO 14064-2 Simulated Compliance",
  projectDescription: "50MW high-efficiency photovoltaic power station replacing fossil fuel thermal plant load across regional North African grid.",
  coordinates: "30.4278° N, 9.5981° W",
  verifierOrganization: "Global Clean Energy Auditing Bureau",
  sdgGoals: [7, 8, 13]
};

export const SAMPLE_METADATA_JSON_002: ProjectMetadata = {
  projectName: "Amazon Rain Canopy Native Reforestation",
  projectType: "Reforestation & Afforestation",
  country: "Brazil",
  vintageYear: 2026,
  methodology: "AR-ACM0003 - Afforestation and reforestation of degraded lands",
  simulatedVerificationStatus: "Verified by VerraSim",
  co2eQuantity: 50,
  documentHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  developer: "Amazonia Bio-Preserve Collective",
  registryStandard: "VCS+CCB Biodiversity Gold Standard",
  projectDescription: "Replanting 2,500 hectares of degraded cattle pasture with 40 native canopy tree species, restoring watershed ecology.",
  coordinates: "3.4653° S, 62.2159° W",
  verifierOrganization: "International Rainforest Verification Council",
  sdgGoals: [6, 13, 15]
};

export const SAMPLE_METADATA_JSON_003: ProjectMetadata = {
  projectName: "Nordic Coastal Wind Farm Cluster II",
  projectType: "Wind Power",
  country: "Norway",
  vintageYear: 2025,
  methodology: "AMS-I.D - Grid connected renewable electricity generation",
  simulatedVerificationStatus: "Verified by UN-CleanSim",
  co2eQuantity: 100,
  documentHash: "QmPxT84zZ1eM45h98KLuR90x1vL8yG28cKqHn9k45P84Z4",
  developer: "Nordic Breeze Renewable AS",
  registryStandard: "UNFCCC CDM Simulated Protocol",
  projectDescription: "Offshore direct-drive wind turbines feeding zero-emission power into coastal industrial smelting clusters.",
  coordinates: "60.3913° N, 5.3221° E",
  verifierOrganization: "Scandinavian Veritas Clean Energy",
  sdgGoals: [7, 9, 13]
};

export const REMIX_STEPS_GUIDE = [
  {
    step: 1,
    title: "Open Remix Ethereum IDE",
    action: "Navigate to https://remix.ethereum.org in your web browser.",
    details: "Ensure the File Explorer tab is open in the left sidebar.",
    screenshotTip: "Capture browser showing Remix IDE with workspace ready."
  },
  {
    step: 2,
    title: "Create CarbonCreditTrading.sol",
    action: "In Remix contracts folder, create a new file named `CarbonCreditTrading.sol` and paste the provided Solidity code.",
    details: "Check that pragma version is `^0.8.20` and license is MIT.",
    screenshotTip: "Capture the code editor with CarbonCreditTrading.sol open and formatted."
  },
  {
    step: 3,
    title: "Compile the Smart Contract",
    action: "Go to Solidity Compiler tab. Select compiler version `0.8.20` (or higher) and click 'Compile CarbonCreditTrading.sol'.",
    details: "Ensure green checkmark appears on the compiler tab with 0 errors.",
    screenshotTip: "Capture compiler tab displaying green checkmark indicating successful compilation."
  },
  {
    step: 4,
    title: "Deploy using Remix VM (Cancun / Merge)",
    action: "Switch to 'Deploy & Run Transactions' tab. Set Environment to 'Remix VM (Cancun)'. Use Account 1 (0x5B38...) as deployer/admin. Click Deploy.",
    details: "Contract appears under 'Deployed Contracts'. Admin is permanently set to Account 1.",
    screenshotTip: "Capture the Deployed Contracts accordion showing CarbonCreditTrading address."
  },
  {
    step: 5,
    title: "Admin Registers Authorized Issuer (Account 2)",
    action: "From Account 1 (Admin), expand registerIssuer. Pass Account 2 (0xAb84...) as `_issuer`, 'Global Standard Sim' as `_organization`, and 'ACCR-2026-01' as `_accreditation`. Click transact.",
    details: "Transaction succeeds. Event IssuerRegistered is logged in Remix terminal console.",
    screenshotTip: "Capture terminal output with green check and decoded IssuerRegistered event logs."
  },
  {
    step: 6,
    title: "Issuer (Account 2) Creates Carbon Credit",
    action: "Switch active account to Account 2 (Issuer). Under issueCarbonCredit, input: _projectTitle: 'Solar Clean Grid Project', _projectType: 'Solar Energy', _vintageYear: 2026, _tonnesCO2e: 10, _ipfsMetadataHash: 'ipfs://QmZtmD...', _initialOwner: Account 3 (0x4B20...). Click transact.",
    details: "New Credit ID 1 is minted. Token assigned to Account 3 (Seller).",
    screenshotTip: "Capture CreditIssued event logs showing creditId: 1 and initialOwner: 0x4B20..."
  },
  {
    step: 7,
    title: "Verify Credit Details On-Chain",
    action: "Call getCreditDetails(1).",
    details: "Inspect output: status = 0 (ACTIVE), tonnesCO2e = 10, owner = Account 3 (0x4B20...).",
    screenshotTip: "Capture the decoded output panel showing all tuple fields of CarbonCredit."
  },
  {
    step: 8,
    title: "Credit Owner (Account 3) Lists Credit For Sale",
    action: "Switch active account to Account 3 (Seller). Call listCreditForSale(1, 250000000000000000) [which equals 0.25 ETH in Wei]. Click transact.",
    details: "Credit status changes to 1 (LISTED). Event CreditListed is emitted.",
    screenshotTip: "Capture CreditListed event and getCreditDetails(1) showing status: 1."
  },
  {
    step: 9,
    title: "Buyer (Account 4) Purchases Credit with Test ETH",
    action: "Switch active account to Account 4 (Buyer). In Value box, enter 250000000000000000 Wei (or 0.25 Ether). Call buyCredit(1). Click transact.",
    details: "Checks-effects-interactions executes. 0.25 ETH transferred to Account 3. Ownership transferred to Account 4.",
    screenshotTip: "Capture the transaction receipt and balance increase of Account 3 in Remix."
  },
  {
    step: 10,
    title: "Verify Ownership Changed to Account 4",
    action: "Call getCreditDetails(1).",
    details: "Output owner is now Account 4 (0x7873...), and status is back to 0 (ACTIVE).",
    screenshotTip: "Capture getCreditDetails showing Account 4 as new owner."
  },
  {
    step: 11,
    title: "Buyer (Account 4) Retires Credit",
    action: "From Account 4, call retireCredit(1, 'BioTech Corp', 'Scope 2 Offset FY2026'). Click transact.",
    details: "Credit is permanently retired. Retirement timestamp and beneficiary recorded.",
    screenshotTip: "Capture CreditRetired event showing tonnesCO2e: 10 and beneficiary: 'BioTech Corp'."
  },
  {
    step: 12,
    title: "Verify Status = RETIRED (2)",
    action: "Call getCreditDetails(1) again.",
    details: "Check status = 2 (RETIRED), retirementTimestamp > 0.",
    screenshotTip: "Capture getCreditDetails with status: 2 (RETIRED)."
  },
  {
    step: 13,
    title: "Security Test: Attempt Transfer of Retired Credit",
    action: "From Account 4, attempt to call transferCredit(1, Account 3).",
    details: "Transaction REVERTS with custom error `CreditAlreadyRetired()`. Prevents double-counting.",
    screenshotTip: "Capture red transaction revert alert showing CreditAlreadyRetired error."
  },
  {
    step: 14,
    title: "Security Test: Attempt Listing of Retired Credit",
    action: "From Account 4, attempt to call listCreditForSale(1, 100000000000000000).",
    details: "Transaction REVERTS with `CreditAlreadyRetired()`. Proves irreversible offset guarantee.",
    screenshotTip: "Capture terminal output displaying execution reverted."
  },
  {
    step: 15,
    title: "Audit All Emitted Events in Block Explorer / Console",
    action: "Review Remix console log and decoded logs for IssuerRegistered, CreditIssued, CreditListed, CreditPurchased, CreditTransferred, CreditRetired.",
    details: "All state transitions are cryptographically traceable and immutable.",
    screenshotTip: "Capture the full transaction history table / logs summary for project submission."
  }
];
