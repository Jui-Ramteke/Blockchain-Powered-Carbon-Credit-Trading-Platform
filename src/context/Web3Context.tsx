import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  CarbonCredit, 
  CreditStatus, 
  ProjectType, 
  ProjectMetadata, 
  RegisteredIssuer, 
  BlockchainAccount, 
  BlockchainEvent, 
  TransactionRecord,
  TransactionReceiptData,
  ProvenanceRecord
} from '../types/carbon';

export const SIMULATED_ACCOUNTS: BlockchainAccount[] = [
  {
    role: 'Admin',
    address: '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4',
    name: 'Platform Protocol Admin',
    label: 'Account 1: Platform Admin',
    balanceEth: 100.0,
    description: 'Protocol Administrator. Authorizes accredited verifiers, manages standard governance.',
  },
  {
    role: 'Issuer',
    address: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
    name: 'GreenCert Verification Ltd',
    label: 'Account 2: GreenCert Verification Ltd (AUTHORIZED ISSUER)',
    balanceEth: 50.0,
    description: 'Accredited Carbon Verifier. Audits MRV standards and mints verified tokens.',
  },
  {
    role: 'Seller',
    address: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
    name: 'EcoDevelopments Pvt Ltd',
    label: 'Account 3: EcoDevelopments Pvt Ltd (PROJECT OWNER / SELLER)',
    balanceEth: 12.5,
    description: 'Renewable asset developer and original credit holder. Lists credits on open market.',
  },
  {
    role: 'Buyer',
    address: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
    name: 'SustainCorp Ltd',
    label: 'Account 4: SustainCorp Ltd (BUYER)',
    balanceEth: 45.0,
    description: 'Corporate buyer seeking voluntary carbon credits for Scope 1-3 ESG neutrality.',
  },
  {
    role: 'Unauthorized',
    address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    name: 'Unregistered Wallet',
    label: 'Account 5: Unregistered Wallet (UNAUTHORIZED)',
    balanceEth: 5.0,
    description: 'Unaccredited external wallet used for testing access control reverts (NotAdmin, NotIssuer, NotOwner).',
  },
];

interface Web3ContextType {
  currentAccount: BlockchainAccount;
  allAccounts: BlockchainAccount[];
  switchAccount: (address: string) => void;
  credits: CarbonCredit[];
  issuers: RegisteredIssuer[];
  events: BlockchainEvent[];
  transactions: TransactionRecord[];
  blockNumber: number;
  contractAddress: string;
  isMetaMaskConnected: boolean;
  connectMetaMask: () => Promise<void>;
  
  // Modals & Details State
  selectedCreditForDetails: CarbonCredit | null;
  openCreditDetails: (creditId: number | string) => void;
  closeCreditDetails: () => void;
  
  selectedCertificateCredit: CarbonCredit | null;
  openCertificateModal: (credit: CarbonCredit) => void;
  closeCertificateModal: () => void;

  latestReceipt: TransactionReceiptData | null;
  showReceiptModal: boolean;
  openReceiptModal: (data: TransactionReceiptData) => void;
  closeReceiptModal: () => void;

  showResetModal: boolean;
  setShowResetModal: (show: boolean) => void;

  // Smart Contract Functions
  registerIssuer: (address: string, organization: string, accreditation: string) => Promise<{ success: boolean; message: string; txHash?: string }>;
  deauthorizeIssuer: (address: string) => Promise<{ success: boolean; message: string }>;
  removeIssuer: (address: string) => Promise<{ success: boolean; message: string }>;
  issueCarbonCredit: (
    projectTitle: string,
    projectType: ProjectType,
    vintageYear: number,
    tonnesCO2e: number,
    ipfsMetadataHash: string,
    initialOwner: string,
    metadata: ProjectMetadata
  ) => Promise<{ success: boolean; message: string; creditId?: number; txHash?: string }>;
  listCreditForSale: (creditId: number, priceEth: string) => Promise<{ success: boolean; message: string; txHash?: string }>;
  cancelListing: (creditId: number) => Promise<{ success: boolean; message: string; txHash?: string }>;
  buyCredit: (creditId: number) => Promise<{ success: boolean; message: string; txHash?: string }>;
  transferCredit: (creditId: number, toAddress: string) => Promise<{ success: boolean; message: string; txHash?: string }>;
  retireCredit: (creditId: number, beneficiary: string, reason: string) => Promise<{ success: boolean; message: string; certificateHash?: string; txHash?: string }>;
  resetToInitialDemo: () => void;
  addFaucetFunds: (amount: number) => void;
}

const Web3Context = createContext<Web3ContextType | null>(null);

const STORAGE_KEY = 'carbonchain_blockchain_sim_v2';

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentAccount, setCurrentAccount] = useState<BlockchainAccount>(SIMULATED_ACCOUNTS[0]);
  const [allAccounts, setAllAccounts] = useState<BlockchainAccount[]>(SIMULATED_ACCOUNTS);
  const [blockNumber, setBlockNumber] = useState<number>(18942310);
  const [contractAddress] = useState<string>('0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0');
  const [isMetaMaskConnected, setIsMetaMaskConnected] = useState<boolean>(false);

  // Modals
  const [selectedCreditForDetails, setSelectedCreditForDetails] = useState<CarbonCredit | null>(null);
  const [selectedCertificateCredit, setSelectedCertificateCredit] = useState<CarbonCredit | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<TransactionReceiptData | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);

  // Initial Seed Issuers
  const initialIssuers: RegisteredIssuer[] = [
    {
      address: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      name: 'GreenCert Verification Ltd',
      organization: 'GreenCert Verification Ltd',
      accreditationNumber: 'ACCR-VCS-2026-904',
      registeredAt: Date.now() - 86400000 * 14,
      isActive: true,
      creditsIssuedCount: 3,
      totalTonnesIssued: 160,
    },
    {
      address: '0x617F611264587829123847521098492019485721',
      name: 'GoldStandard Sim Auditor Bureau',
      organization: 'GoldStandard Sim Accreditation Bureau',
      accreditationNumber: 'GS-SIM-88219',
      registeredAt: Date.now() - 86400000 * 30,
      isActive: true,
      creditsIssuedCount: 2,
      totalTonnesIssued: 165,
    }
  ];

  // Initial Seed Credits (5 Academic Simulated Projects)
  const initialCredits: CarbonCredit[] = [
    {
      id: 1,
      creditId: 1,
      tokenId: 'CC-2026-001',
      projectName: 'Rajasthan Solar Farm',
      projectTitle: 'Rajasthan Solar Farm',
      projectType: 'Solar Energy',
      country: 'India',
      location: 'Thar Desert, Rajasthan, India',
      vintageYear: 2026,
      tonnesCO2e: 50,
      issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      currentOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      owner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db', // Seller
      metadataHash: 'ipfs://QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k',
      ipfsMetadataHash: 'ipfs://QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k',
      metadata: {
        projectName: 'Rajasthan Solar Farm',
        projectTitle: 'Rajasthan Solar Farm',
        projectType: 'Solar Energy',
        country: 'India',
        location: 'Thar Desert, Rajasthan, India',
        vintageYear: 2026,
        methodology: 'ACM0002 - Grid-connected electricity generation from renewable sources',
        simulatedVerificationStatus: 'Verified by GreenCert (Academic Prototype)',
        co2eQuantity: 50,
        documentHash: 'QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k',
        developer: 'EcoDevelopments Pvt Ltd',
        registryStandard: 'ISO 14064-2 Simulated Compliance',
        projectDescription: '300MW utility-scale photovoltaic solar park displacing coal-fired generation on the Northern Regional Grid of India.',
        coordinates: '26.9124° N, 70.9023° E',
        verifierOrganization: 'GreenCert Verification Ltd',
        verificationNotes: 'Baseline emission factor 0.82 tCO2/MWh audited under academic prototype standard.',
        sdgGoals: [7, 8, 13]
      },
      status: 'LISTED',
      createdAt: Date.now() - 86400000 * 7,
      issuedTimestamp: Date.now() - 86400000 * 7,
      listingPriceEth: '1.50',
      listingPriceWei: '1500000000000000000',
      listingTimestamp: Date.now() - 86400000 * 2,
      methodology: 'ACM0002 Solar Grid Integration',
      verificationNotes: 'Audited simulation standard GS-SIM-2026',
      provenanceHistory: [
        {
          id: 'prov-1-1',
          eventName: 'CreditIssued',
          stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
          actor: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
          previousOwner: '0x0000000000000000000000000000000000000000',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 7,
          blockNumber: 18942285,
          txHash: '0x34c8d19e0f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1',
          status: 'ACTIVE',
          metadataHash: 'ipfs://QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k',
          notes: 'GreenCert issued 50 tCO2e to EcoDevelopments Pvt Ltd.'
        },
        {
          id: 'prov-1-2',
          eventName: 'CreditListed',
          stageLabel: 'LISTED ON MARKETPLACE',
          actor: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          previousOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 2,
          blockNumber: 18942292,
          txHash: '0x56e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e',
          priceEth: '1.50',
          status: 'LISTED',
          notes: 'EcoDevelopments Pvt Ltd listed credit on marketplace for 1.50 ETH.'
        }
      ]
    },
    {
      id: 2,
      creditId: 2,
      tokenId: 'CC-2025-002',
      projectName: 'Gujarat Wind Energy Project',
      projectTitle: 'Gujarat Wind Energy Project',
      projectType: 'Wind Energy',
      country: 'India',
      location: 'Kutch Coastline, Gujarat, India',
      vintageYear: 2025,
      tonnesCO2e: 75,
      issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      currentOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      owner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db', // Seller
      metadataHash: 'ipfs://QmPxT84zZ1eM45h98KLuR90x1vL8yG28cKqHn9k45P84Z4',
      ipfsMetadataHash: 'ipfs://QmPxT84zZ1eM45h98KLuR90x1vL8yG28cKqHn9k45P84Z4',
      metadata: {
        projectName: 'Gujarat Wind Energy Project',
        projectTitle: 'Gujarat Wind Energy Project',
        projectType: 'Wind Energy',
        country: 'India',
        location: 'Kutch Coastline, Gujarat, India',
        vintageYear: 2025,
        methodology: 'AMS-I.D - Grid connected renewable electricity generation',
        simulatedVerificationStatus: 'Verified by GreenCert (Academic Prototype)',
        co2eQuantity: 75,
        documentHash: 'QmPxT84zZ1eM45h98KLuR90x1vL8yG28cKqHn9k45P84Z4',
        developer: 'EcoDevelopments Pvt Ltd',
        registryStandard: 'UNFCCC CDM Simulated Protocol',
        projectDescription: 'Offshore-influenced 120MW high-capacity wind turbine cluster generating 290 GWh clean annual power.',
        coordinates: '23.2420° N, 69.6669° E',
        verifierOrganization: 'GreenCert Verification Ltd',
        verificationNotes: 'Simulated turbine output verified against regional grid dispatch records.',
        sdgGoals: [7, 9, 13]
      },
      status: 'ACTIVE',
      createdAt: Date.now() - 86400000 * 5,
      issuedTimestamp: Date.now() - 86400000 * 5,
      methodology: 'AMS-I.D Renewable Generation',
      verificationNotes: 'Audited simulation standard CDM-SIM-2025',
      provenanceHistory: [
        {
          id: 'prov-2-1',
          eventName: 'CreditIssued',
          stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
          actor: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
          previousOwner: '0x0000000000000000000000000000000000000000',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 5,
          blockNumber: 18942288,
          txHash: '0x41f8a92b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0',
          status: 'ACTIVE',
          metadataHash: 'ipfs://QmPxT84zZ1eM45h98KLuR90x1vL8yG28cKqHn9k45P84Z4',
          notes: 'GreenCert audited and issued 75 tCO2e to EcoDevelopments Pvt Ltd.'
        }
      ]
    },
    {
      id: 3,
      creditId: 3,
      tokenId: 'CC-2026-003',
      projectName: 'Amazon Reforestation Initiative',
      projectTitle: 'Amazon Reforestation Initiative',
      projectType: 'Reforestation',
      country: 'Brazil',
      location: 'Pará State, Brazilian Amazon Basin',
      vintageYear: 2026,
      tonnesCO2e: 100,
      issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      currentOwner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
      owner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB', // Buyer
      previousOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      metadataHash: 'ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
      ipfsMetadataHash: 'ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
      metadata: {
        projectName: 'Amazon Reforestation Initiative',
        projectTitle: 'Amazon Reforestation Initiative',
        projectType: 'Reforestation',
        country: 'Brazil',
        location: 'Pará State, Brazilian Amazon Basin',
        vintageYear: 2026,
        methodology: 'AR-ACM0003 - Afforestation and reforestation of degraded agricultural lands',
        simulatedVerificationStatus: 'Verified by GreenCert (Academic Prototype)',
        co2eQuantity: 100,
        documentHash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
        developer: 'Amazonia Bio-Preserve Collective',
        registryStandard: 'VCS+CCB Biodiversity Gold Standard',
        projectDescription: 'Replanting 3,200 hectares of degraded cattle pasture with 45 native canopy tree species, restoring watershed ecology.',
        coordinates: '3.4653° S, 62.2159° W',
        verifierOrganization: 'GreenCert Verification Ltd',
        verificationNotes: 'Satellite LiDAR remote sensing biomass estimation simulated data model.',
        sdgGoals: [6, 13, 15]
      },
      status: 'RETIRED',
      createdAt: Date.now() - 86400000 * 12,
      issuedTimestamp: Date.now() - 86400000 * 12,
      retiredAt: Date.now() - 86400000 * 1,
      retirementTimestamp: Date.now() - 86400000 * 1,
      retirementBeneficiary: 'SustainCorp Global Climate Action',
      retirementReason: 'Corporate Scope 1 & 2 Global Emissions Neutrality FY2026',
      certificateHash: '0x7f9a8b1c4e2d3f0a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a',
      methodology: 'AR-ACM0003 Native Biomass Sequestration',
      verificationNotes: 'Permanent Retirement Certificate Generated On-Chain',
      provenanceHistory: [
        {
          id: 'prov-3-1',
          eventName: 'CreditIssued',
          stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
          actor: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
          previousOwner: '0x0000000000000000000000000000000000000000',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 12,
          blockNumber: 18942270,
          txHash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
          status: 'ACTIVE',
          metadataHash: 'ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
          notes: 'GreenCert minted 100 tCO2e to EcoDevelopments Pvt Ltd.'
        },
        {
          id: 'prov-3-2',
          eventName: 'CreditListed',
          stageLabel: 'LISTED ON MARKETPLACE',
          actor: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          previousOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 4,
          blockNumber: 18942282,
          txHash: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c',
          priceEth: '2.40',
          status: 'LISTED',
          notes: 'Listed on marketplace by EcoDevelopments Pvt Ltd for 2.40 ETH.'
        },
        {
          id: 'prov-3-3',
          eventName: 'CreditPurchased',
          stageLabel: 'PURCHASED & OWNERSHIP TRANSFERRED',
          actor: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
          previousOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          newOwner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
          timestamp: Date.now() - 86400000 * 2,
          blockNumber: 18942295,
          txHash: '0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d',
          priceEth: '2.40',
          status: 'ACTIVE',
          notes: 'Purchased by SustainCorp Ltd for 2.40 ETH.'
        },
        {
          id: 'prov-3-4',
          eventName: 'CreditRetired',
          stageLabel: 'PERMANENTLY RETIRED & CERTIFIED',
          actor: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
          previousOwner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
          newOwner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
          timestamp: Date.now() - 86400000 * 1,
          blockNumber: 18942299,
          txHash: '0x78a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
          status: 'RETIRED',
          beneficiary: 'SustainCorp Global Climate Action',
          notes: 'Permanently burned on-chain. Certificate #0x7f9a... generated.'
        }
      ]
    },
    {
      id: 4,
      creditId: 4,
      tokenId: 'CC-2025-004',
      projectName: 'Kenya Clean Cookstove Program',
      projectTitle: 'Kenya Clean Cookstove Program',
      projectType: 'Clean Cookstoves',
      country: 'Kenya',
      location: 'Rift Valley & Western Province, Kenya',
      vintageYear: 2025,
      tonnesCO2e: 40,
      issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      currentOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      owner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db', // Seller
      metadataHash: 'ipfs://QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRCGu6x1AwQH',
      ipfsMetadataHash: 'ipfs://QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRCGu6x1AwQH',
      metadata: {
        projectName: 'Kenya Clean Cookstove Program',
        projectTitle: 'Kenya Clean Cookstove Program',
        projectType: 'Clean Cookstoves',
        country: 'Kenya',
        location: 'Rift Valley & Western Province, Kenya',
        vintageYear: 2025,
        methodology: 'AMS-II.G - Energy efficiency measures in thermal applications of non-renewable biomass',
        simulatedVerificationStatus: 'Verified by GreenCert (Academic Prototype)',
        co2eQuantity: 40,
        documentHash: 'QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRCGu6x1AwQH',
        developer: 'EcoDevelopments Pvt Ltd',
        registryStandard: 'Gold Standard for the Global Goals (Simulated)',
        projectDescription: 'Distribution of 25,000 highly insulated biomass cookstoves to rural communities, reducing fuel wood consumption by 65%.',
        coordinates: '0.0236° S, 37.9062° E',
        verifierOrganization: 'GreenCert Verification Ltd',
        verificationNotes: 'Simulated household usage surveys and thermal efficiency tests.',
        sdgGoals: [1, 3, 5, 13]
      },
      status: 'ACTIVE',
      createdAt: Date.now() - 86400000 * 6,
      issuedTimestamp: Date.now() - 86400000 * 6,
      methodology: 'AMS-II.G Thermal Efficiency',
      verificationNotes: 'Simulated verification standard GS-COOK-2025',
      provenanceHistory: [
        {
          id: 'prov-4-1',
          eventName: 'CreditIssued',
          stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
          actor: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
          previousOwner: '0x0000000000000000000000000000000000000000',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 6,
          blockNumber: 18942286,
          txHash: '0x4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d',
          status: 'ACTIVE',
          metadataHash: 'ipfs://QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRCGu6x1AwQH',
          notes: 'GreenCert issued 40 tCO2e to EcoDevelopments Pvt Ltd.'
        }
      ]
    },
    {
      id: 5,
      creditId: 5,
      tokenId: 'CC-2026-005',
      projectName: 'Blue Carbon Mangrove Restoration',
      projectTitle: 'Blue Carbon Mangrove Restoration',
      projectType: 'Blue Carbon',
      country: 'Indonesia',
      location: 'Sumatra Coastal Estuary, Indonesia',
      vintageYear: 2026,
      tonnesCO2e: 60,
      issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      currentOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      owner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db', // Seller
      metadataHash: 'ipfs://QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
      ipfsMetadataHash: 'ipfs://QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
      metadata: {
        projectName: 'Blue Carbon Mangrove Restoration',
        projectTitle: 'Blue Carbon Mangrove Restoration',
        projectType: 'Blue Carbon',
        country: 'Indonesia',
        location: 'Sumatra Coastal Estuary, Indonesia',
        vintageYear: 2026,
        methodology: 'VM0033 - Methodology for Tidal Wetland and Seagrass Restoration',
        simulatedVerificationStatus: 'Verified by GreenCert (Academic Prototype)',
        co2eQuantity: 60,
        documentHash: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
        developer: 'EcoDevelopments Pvt Ltd',
        registryStandard: 'VCS Tidal Wetlands Standard',
        projectDescription: 'Restoration of 1,800 hectares of degraded coastal mangrove estuaries, sequestering carbon in deep anaerobic sediment.',
        coordinates: '0.7893° N, 102.7304° E',
        verifierOrganization: 'GreenCert Verification Ltd',
        verificationNotes: 'Core sediment carbon density analysis (10x terrestrial soil storage).',
        sdgGoals: [13, 14, 15]
      },
      status: 'LISTED',
      createdAt: Date.now() - 86400000 * 3,
      issuedTimestamp: Date.now() - 86400000 * 3,
      listingPriceEth: '2.20',
      listingPriceWei: '2200000000000000000',
      listingTimestamp: Date.now() - 86400000 * 1,
      methodology: 'VM0033 Blue Carbon Tidal',
      verificationNotes: 'Audited simulation standard VCS-BLUE-2026',
      provenanceHistory: [
        {
          id: 'prov-5-1',
          eventName: 'CreditIssued',
          stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
          actor: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
          previousOwner: '0x0000000000000000000000000000000000000000',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 3,
          blockNumber: 18942290,
          txHash: '0x5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e',
          status: 'ACTIVE',
          metadataHash: 'ipfs://QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
          notes: 'GreenCert issued 60 tCO2e to EcoDevelopments Pvt Ltd.'
        },
        {
          id: 'prov-5-2',
          eventName: 'CreditListed',
          stageLabel: 'LISTED ON MARKETPLACE',
          actor: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          previousOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          newOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
          timestamp: Date.now() - 86400000 * 1,
          blockNumber: 18942296,
          txHash: '0x6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f',
          priceEth: '2.20',
          status: 'LISTED',
          notes: 'EcoDevelopments Pvt Ltd listed credit on marketplace for 2.20 ETH.'
        }
      ]
    }
  ];

  const initialEvents: BlockchainEvent[] = [
    {
      id: 'evt-1',
      eventName: 'IssuerRegistered',
      blockNumber: 18942280,
      txHash: '0x12a9b384c7e6d019f4a8b7c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3',
      timestamp: Date.now() - 86400000 * 14,
      params: {
        issuerAddress: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
        organizationName: 'GreenCert Verification Ltd',
        accreditationNumber: 'ACCR-VCS-2026-904',
      },
      message: 'Admin registered GreenCert Verification Ltd as authorized issuer.',
    },
    {
      id: 'evt-2',
      eventName: 'CreditIssued',
      blockNumber: 18942285,
      txHash: '0x34c8d19e0f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1',
      timestamp: Date.now() - 86400000 * 7,
      params: {
        creditId: 1,
        issuer: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
        initialOwner: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
        projectTitle: 'Rajasthan Solar Farm',
        tonnesCO2e: 50,
      },
      message: '50 tonnes CO2e minted for Rajasthan Solar Farm assigned to 0x4B20...02db',
    },
    {
      id: 'evt-3',
      eventName: 'CreditListed',
      blockNumber: 18942292,
      txHash: '0x56e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e',
      timestamp: Date.now() - 86400000 * 2,
      params: {
        creditId: 1,
        seller: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
        priceWei: '1500000000000000000 (1.50 ETH)',
      },
      message: 'Credit #1 listed on CarbonChain Marketplace by 0x4B20...02db for 1.50 ETH',
    },
    {
      id: 'evt-4',
      eventName: 'CreditRetired',
      blockNumber: 18942299,
      txHash: '0x78a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
      timestamp: Date.now() - 86400000 * 1,
      params: {
        creditId: 3,
        owner: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
        tonnesCO2e: 100,
        beneficiary: 'SustainCorp Global Climate Action',
      },
      message: '100 tonnes CO2e permanently RETIRED on behalf of SustainCorp Global Climate Action. Certificate generated.',
    }
  ];

  const initialTransactions: TransactionRecord[] = [
    {
      txHash: '0x12a9b384c7e6d019f4a8b7c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3',
      blockNumber: 18942280,
      timestamp: Date.now() - 86400000 * 14,
      from: '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4',
      to: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
      method: 'registerIssuer(address,string,string)',
      status: 'SUCCESS',
      gasUsed: 47219,
      valueEth: '0.00',
      emittedEvents: [initialEvents[0]],
    },
    {
      txHash: '0x34c8d19e0f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1',
      blockNumber: 18942285,
      timestamp: Date.now() - 86400000 * 7,
      from: '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2',
      to: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
      method: 'issueCarbonCredit(string,string,uint256,uint256,string,address)',
      status: 'SUCCESS',
      gasUsed: 138542,
      valueEth: '0.00',
      emittedEvents: [initialEvents[1]],
    },
    {
      txHash: '0x56e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e',
      blockNumber: 18942292,
      timestamp: Date.now() - 86400000 * 2,
      from: '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db',
      to: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
      method: 'listCreditForSale(uint256,uint256)',
      status: 'SUCCESS',
      gasUsed: 62890,
      valueEth: '0.00',
      emittedEvents: [initialEvents[2]],
    },
    {
      txHash: '0x78a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
      blockNumber: 18942299,
      timestamp: Date.now() - 86400000 * 1,
      from: '0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB',
      to: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
      method: 'retireCredit(uint256,string,string)',
      status: 'SUCCESS',
      gasUsed: 94120,
      valueEth: '0.00',
      emittedEvents: [initialEvents[3]],
    }
  ];

  const [issuers, setIssuers] = useState<RegisteredIssuer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_issuers');
      return saved ? JSON.parse(saved) : initialIssuers;
    } catch {
      return initialIssuers;
    }
  });

  const [credits, setCredits] = useState<CarbonCredit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_credits');
      return saved ? JSON.parse(saved) : initialCredits;
    } catch {
      return initialCredits;
    }
  });

  const [events, setEvents] = useState<BlockchainEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_events');
      return saved ? JSON.parse(saved) : initialEvents;
    } catch {
      return initialEvents;
    }
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_txs');
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  // Save changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_issuers', JSON.stringify(issuers));
  }, [issuers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_credits', JSON.stringify(credits));
    // If selected credit modal is open, keep its state live synced
    if (selectedCreditForDetails) {
      const updated = credits.find(c => c.id === selectedCreditForDetails.id);
      if (updated) setSelectedCreditForDetails(updated);
    }
    if (selectedCertificateCredit) {
      const updated = credits.find(c => c.id === selectedCertificateCredit.id);
      if (updated) setSelectedCertificateCredit(updated);
    }
  }, [credits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_txs', JSON.stringify(transactions));
  }, [transactions]);

  const generateTxHash = () => {
    return '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  };

  const advanceBlock = () => {
    setBlockNumber(prev => prev + 1);
  };

  const switchAccount = (address: string) => {
    const target = allAccounts.find(a => a.address.toLowerCase() === address.toLowerCase());
    if (target) {
      setCurrentAccount(target);
    }
  };

  const addFaucetFunds = (amount: number) => {
    setAllAccounts(prev => prev.map(acc => {
      if (acc.address.toLowerCase() === currentAccount.address.toLowerCase()) {
        return { ...acc, balanceEth: Number((acc.balanceEth + amount).toFixed(4)) };
      }
      return acc;
    }));
    setCurrentAccount(prev => ({
      ...prev,
      balanceEth: Number((prev.balanceEth + amount).toFixed(4)),
    }));
  };

  const openCreditDetails = (creditId: number | string) => {
    const match = credits.find(c => c.id === Number(creditId) || c.tokenId.toLowerCase() === String(creditId).toLowerCase());
    if (match) {
      setSelectedCreditForDetails(match);
    }
  };

  const closeCreditDetails = () => {
    setSelectedCreditForDetails(null);
  };

  const openCertificateModal = (credit: CarbonCredit) => {
    setSelectedCertificateCredit(credit);
  };

  const closeCertificateModal = () => {
    setSelectedCertificateCredit(null);
  };

  const openReceiptModal = (data: TransactionReceiptData) => {
    setLatestReceipt(data);
    setShowReceiptModal(true);
  };

  const closeReceiptModal = () => {
    setShowReceiptModal(false);
  };

  const connectMetaMask = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
          const userAddr = accounts[0];
          const newAccount: BlockchainAccount = {
            role: 'Custom',
            address: userAddr,
            label: 'MetaMask Connected Wallet',
            name: 'Connected Web3 User',
            balanceEth: 10.0,
            description: 'Live Injected Web3 Provider (EIP-1193)',
          };
          setAllAccounts(prev => {
            if (prev.some(a => a.address.toLowerCase() === userAddr.toLowerCase())) {
              return prev;
            }
            return [...prev, newAccount];
          });
          setCurrentAccount(newAccount);
          setIsMetaMaskConnected(true);
        }
      } catch (err) {
        console.error('MetaMask connection error:', err);
      }
    } else {
      alert('MetaMask browser extension not detected. Running in Full-Fidelity In-Memory EVM Sandbox mode!');
    }
  };

  // -------------------------------------------------------------
  // SMART CONTRACT METHODS (STRICT SOLIDITY RULES & PROVENANCE)
  // -------------------------------------------------------------

  // 1. registerIssuer (onlyAdmin)
  const registerIssuer = async (address: string, organization: string, accreditation: string) => {
    advanceBlock();
    const adminAccount = allAccounts.find(a => a.role === 'Admin');
    
    // Check sender is Admin
    if (currentAccount.address.toLowerCase() !== adminAccount?.address.toLowerCase()) {
      return { success: false, message: 'REVERT: NotContractAdmin() - Only the contract administrator can register issuers.' };
    }

    if (!address || address === '0x0000000000000000000000000000000000000000' || address.length < 10) {
      return { success: false, message: 'REVERT: InvalidAddress() - Provided issuer address is invalid.' };
    }

    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 48512;
    const gasPriceGwei = 16.5;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);

    const newIssuer: RegisteredIssuer = {
      address: address.trim(),
      name: organization.trim(),
      organization: organization.trim(),
      accreditationNumber: accreditation.trim(),
      registeredAt: Date.now(),
      isActive: true,
      creditsIssuedCount: 0,
      totalTonnesIssued: 0,
    };

    setIssuers(prev => {
      const existing = prev.filter(i => i.address.toLowerCase() !== address.toLowerCase());
      return [...existing, newIssuer];
    });

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'IssuerRegistered',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        issuerAddress: address,
        organizationName: organization,
        accreditationNumber: accreditation,
      },
      message: `Admin authorized ${organization} (${accreditation}) at ${address.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'registerIssuer(address,string,string)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `registerIssuer(${address.slice(0, 8)}..., "${organization}")`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'IssuerRegistered',
      detailsNote: `Authorized verifier ${organization} in the on-chain accreditation registry.`
    });

    return { success: true, message: 'Issuer successfully registered and authorized on-chain.', txHash };
  };

  // 2. deauthorizeIssuer (onlyAdmin)
  const deauthorizeIssuer = async (address: string) => {
    advanceBlock();
    const adminAccount = allAccounts.find(a => a.role === 'Admin');
    if (currentAccount.address.toLowerCase() !== adminAccount?.address.toLowerCase()) {
      return { success: false, message: 'REVERT: NotContractAdmin() - Only contract administrator can revoke issuer accreditation.' };
    }

    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 31200;
    const gasPriceGwei = 15.0;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);

    setIssuers(prev => prev.map(i => i.address.toLowerCase() === address.toLowerCase() ? { ...i, isActive: false } : i));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'IssuerRemoved',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        issuerAddress: address,
      },
      message: `Admin revoked authorization for issuer address ${address.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'deauthorizeIssuer(address)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `deauthorizeIssuer(${address.slice(0, 8)}...)`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'IssuerRemoved',
      detailsNote: 'Verifier accreditation status set to inactive.'
    });

    return { success: true, message: 'Issuer authorization revoked.' };
  };

  // 3. issueCarbonCredit (onlyIssuer)
  const issueCarbonCredit = async (
    projectTitle: string,
    projectType: ProjectType,
    vintageYear: number,
    tonnesCO2e: number,
    ipfsMetadataHash: string,
    initialOwner: string,
    metadata: ProjectMetadata
  ) => {
    advanceBlock();

    // Check if caller is authorized issuer
    const isCallerIssuer = issuers.some(
      i => i.address.toLowerCase() === currentAccount.address.toLowerCase() && i.isActive
    );

    if (!isCallerIssuer) {
      return { 
        success: false, 
        message: 'REVERT: NotAuthorizedIssuer() - Caller address is not an accredited verifier in the Issuer Registry.' 
      };
    }

    if (!initialOwner || initialOwner === '0x0000000000000000000000000000000000000000' || initialOwner.length < 10) {
      return { success: false, message: 'REVERT: InvalidAddress() - Initial owner wallet address is invalid.' };
    }

    if (tonnesCO2e <= 0 || !Number.isInteger(Number(tonnesCO2e))) {
      return { success: false, message: 'REVERT: ZeroTonnesNotAllowed() - Tonnes CO2e must be a positive non-zero integer.' };
    }

    const newId = credits.length > 0 ? Math.max(...credits.map(c => c.id)) + 1 : 1;
    const tokenId = `CC-${vintageYear}-${String(newId).padStart(3, '0')}`;
    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 142850;
    const gasPriceGwei = 17.2;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);
    const cid = ipfsMetadataHash || `ipfs://Qm${generateTxHash().slice(2, 46)}/project_${newId}.json`;

    const initialProvenance: ProvenanceRecord = {
      id: `prov-${newId}-1`,
      eventName: 'CreditIssued',
      stageLabel: 'ISSUED & INITIAL OWNER ASSIGNED',
      actor: currentAccount.address,
      previousOwner: '0x0000000000000000000000000000000000000000',
      newOwner: initialOwner.trim(),
      timestamp: Date.now(),
      blockNumber: nextBlock,
      txHash,
      status: 'ACTIVE',
      metadataHash: cid,
      notes: `Audited and minted ${tonnesCO2e} tCO2e for ${projectTitle}. Assigned to ${initialOwner}.`
    };

    const newCredit: CarbonCredit = {
      id: newId,
      creditId: newId,
      tokenId,
      projectName: projectTitle,
      projectTitle,
      projectType,
      country: metadata.country || 'Global',
      location: metadata.location || 'Verified Project Site',
      vintageYear,
      tonnesCO2e,
      ipfsMetadataHash: cid,
      metadataHash: cid,
      metadata: {
        ...metadata,
        projectName: projectTitle,
        projectTitle,
        co2eQuantity: tonnesCO2e,
        vintageYear
      },
      currentOwner: initialOwner.trim(),
      owner: initialOwner.trim(),
      issuer: currentAccount.address,
      status: 'ACTIVE',
      createdAt: Date.now(),
      issuedTimestamp: Date.now(),
      methodology: metadata.methodology || 'Standard Verified Protocol',
      verificationNotes: metadata.verificationNotes || 'Audited simulation standard',
      provenanceHistory: [initialProvenance]
    };

    setCredits(prev => [newCredit, ...prev]);

    // Update issuer stats
    setIssuers(prev => prev.map(iss => {
      if (iss.address.toLowerCase() === currentAccount.address.toLowerCase()) {
        return {
          ...iss,
          creditsIssuedCount: iss.creditsIssuedCount + 1,
          totalTonnesIssued: iss.totalTonnesIssued + tonnesCO2e,
        };
      }
      return iss;
    }));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'CreditIssued',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId: newId,
        issuer: currentAccount.address,
        initialOwner: initialOwner,
        projectTitle,
        projectType,
        vintageYear,
        tonnesCO2e,
      },
      message: `Minted ${tonnesCO2e} tCO2e [${tokenId}] (${projectTitle}) to ${initialOwner.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'issueCarbonCredit(string,string,uint256,uint256,string,address)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `issueCarbonCredit("${projectTitle}", ${tonnesCO2e} tCO2e, ${vintageYear})`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'CreditIssued',
      detailsNote: `Tokenized batch of ${tonnesCO2e} tCO2e under ${metadata.methodology || 'Verified Protocol Standard'}.`
    });

    return { success: true, message: `Carbon Credit ${tokenId} successfully minted!`, creditId: newId, txHash };
  };

  // 4. listCreditForSale (onlyOwner)
  const listCreditForSale = async (creditId: number, priceEth: string) => {
    advanceBlock();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return { success: false, message: 'REVERT: CreditDoesNotExist()' };

    if (credit.owner.toLowerCase() !== currentAccount.address.toLowerCase()) {
      return { success: false, message: 'REVERT: NotCreditOwner() - Only the designated asset owner can list this credit.' };
    }

    if (credit.status === 'RETIRED') {
      return { success: false, message: 'REVERT: CreditAlreadyRetired() - Retired carbon credits are permanently burned and cannot be listed.' };
    }

    if (credit.status === 'LISTED') {
      return { success: false, message: 'REVERT: CreditAlreadyListed() - This credit is already active on the marketplace.' };
    }

    const priceNum = parseFloat(priceEth);
    if (isNaN(priceNum) || priceNum <= 0) {
      return { success: false, message: 'REVERT: InvalidListingPrice() - Listing price must be greater than zero ETH.' };
    }

    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 64200;
    const gasPriceGwei = 15.8;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);
    const priceWei = (BigInt(Math.floor(priceNum * 1e18))).toString();

    const provRecord: ProvenanceRecord = {
      id: `prov-${creditId}-${(credit.provenanceHistory?.length || 0) + 1}`,
      eventName: 'CreditListed',
      stageLabel: 'LISTED ON MARKETPLACE',
      actor: currentAccount.address,
      previousOwner: credit.owner,
      newOwner: credit.owner,
      timestamp: Date.now(),
      blockNumber: nextBlock,
      txHash,
      priceEth,
      status: 'LISTED',
      notes: `Listed on marketplace for ${priceEth} ETH by ${currentAccount.name || currentAccount.address.slice(0, 8)}.`
    };

    setCredits(prev => prev.map(c => {
      if (c.id === creditId) {
        return {
          ...c,
          status: 'LISTED',
          listingPriceEth: priceEth,
          listingPriceWei: priceWei,
          listingTimestamp: Date.now(),
          provenanceHistory: [...(c.provenanceHistory || []), provRecord]
        };
      }
      return c;
    }));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'CreditListed',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId,
        seller: currentAccount.address,
        priceWei: `${priceWei} (${priceEth} ETH)`,
      },
      message: `Credit #${creditId} [${credit.tokenId}] listed for ${priceEth} ETH by ${currentAccount.address.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'listCreditForSale(uint256,uint256)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `listCreditForSale(${credit.tokenId}, ${priceEth} ETH)`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: credit.tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'CreditListed',
      detailsNote: `Placed on open decentralized orderbook at ${priceEth} ETH total.`
    });

    return { success: true, message: `Credit #${creditId} listed on Marketplace for ${priceEth} ETH.`, txHash };
  };

  // 5. cancelListing (onlyOwner or Admin)
  const cancelListing = async (creditId: number) => {
    advanceBlock();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return { success: false, message: 'REVERT: CreditDoesNotExist()' };

    if (credit.status !== 'LISTED') {
      return { success: false, message: 'REVERT: CreditNotListed()' };
    }

    const isAdmin = currentAccount.role === 'Admin';
    const isOwner = credit.owner.toLowerCase() === currentAccount.address.toLowerCase();

    if (!isOwner && !isAdmin) {
      return { success: false, message: 'REVERT: NotCreditOwner() - You are not authorized to cancel this listing.' };
    }

    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 41200;
    const gasPriceGwei = 15.0;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);

    const provRecord: ProvenanceRecord = {
      id: `prov-${creditId}-${(credit.provenanceHistory?.length || 0) + 1}`,
      eventName: 'ListingCancelled',
      stageLabel: 'LISTING CANCELLED / RETURNED TO ACTIVE',
      actor: currentAccount.address,
      previousOwner: credit.owner,
      newOwner: credit.owner,
      timestamp: Date.now(),
      blockNumber: nextBlock,
      txHash,
      status: 'ACTIVE',
      notes: `Listing withdrawn from marketplace by ${currentAccount.name || currentAccount.address.slice(0, 8)}.`
    };

    setCredits(prev => prev.map(c => {
      if (c.id === creditId) {
        return {
          ...c,
          status: 'ACTIVE',
          listingPriceEth: undefined,
          listingPriceWei: undefined,
          listingTimestamp: undefined,
          provenanceHistory: [...(c.provenanceHistory || []), provRecord]
        };
      }
      return c;
    }));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'ListingCancelled',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId,
        seller: currentAccount.address,
      },
      message: `Listing for Credit #${creditId} cancelled. Asset returned to ACTIVE status.`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'cancelListing(uint256)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `cancelListing(${credit.tokenId})`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: credit.tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'ListingCancelled',
      detailsNote: 'Listing delisted and state restored to ACTIVE.'
    });

    return { success: true, message: 'Listing cancelled successfully.', txHash };
  };

  // 6. buyCredit (checks-effects-interactions)
  const buyCredit = async (creditId: number) => {
    advanceBlock();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return { success: false, message: 'REVERT: CreditDoesNotExist()' };

    if (credit.status !== 'LISTED' || !credit.listingPriceEth) {
      return { success: false, message: 'REVERT: ListingInactive() - This credit is not available for purchase on the marketplace.' };
    }

    if (credit.status === 'RETIRED') {
      return { success: false, message: 'REVERT: CreditAlreadyRetired()' };
    }

    if (credit.owner.toLowerCase() === currentAccount.address.toLowerCase()) {
      return { success: false, message: 'REVERT: SelfPurchaseNotAllowed() - You cannot purchase your own listed credit.' };
    }

    const price = parseFloat(credit.listingPriceEth);
    if (currentAccount.balanceEth < price) {
      return { 
        success: false, 
        message: `REVERT: InsufficientBalance() - Wallet balance (${currentAccount.balanceEth} ETH) is lower than listing price (${price} ETH). Request test funds via Faucet.` 
      };
    }

    const sellerAddress = credit.owner;
    const buyerAddress = currentAccount.address;
    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 89450;
    const gasPriceGwei = 17.5;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);

    const provRecord: ProvenanceRecord = {
      id: `prov-${creditId}-${(credit.provenanceHistory?.length || 0) + 1}`,
      eventName: 'CreditPurchased',
      stageLabel: 'PURCHASED & OWNERSHIP TRANSFERRED',
      actor: buyerAddress,
      previousOwner: sellerAddress,
      newOwner: buyerAddress,
      timestamp: Date.now(),
      blockNumber: nextBlock,
      txHash,
      priceEth: credit.listingPriceEth,
      status: 'ACTIVE',
      notes: `Purchased by ${currentAccount.name || buyerAddress.slice(0, 8)} for ${price} ETH from ${sellerAddress.slice(0, 8)}.`
    };

    // 1. CHECKS PASSED
    // 2. EFFECTS: Update credit state & owner
    setCredits(prev => prev.map(c => {
      if (c.id === creditId) {
        return {
          ...c,
          status: 'ACTIVE',
          currentOwner: buyerAddress,
          owner: buyerAddress,
          previousOwner: sellerAddress,
          listingPriceEth: undefined,
          listingPriceWei: undefined,
          listingTimestamp: undefined,
          lastTransferredAt: Date.now(),
          provenanceHistory: [...(c.provenanceHistory || []), provRecord]
        };
      }
      return c;
    }));

    // 3. INTERACTIONS: Transfer test ETH from Buyer to Seller
    const buyerNewBal = Number((currentAccount.balanceEth - price).toFixed(4));
    let sellerNewBal = 0;

    setAllAccounts(prev => prev.map(acc => {
      if (acc.address.toLowerCase() === buyerAddress.toLowerCase()) {
        return { ...acc, balanceEth: buyerNewBal };
      }
      if (acc.address.toLowerCase() === sellerAddress.toLowerCase()) {
        sellerNewBal = Number((acc.balanceEth + price).toFixed(4));
        return { ...acc, balanceEth: sellerNewBal };
      }
      return acc;
    }));

    setCurrentAccount(prev => ({
      ...prev,
      balanceEth: buyerNewBal,
    }));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'CreditPurchased',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId,
        seller: sellerAddress,
        buyer: buyerAddress,
        priceWei: credit.listingPriceWei || `${price} ETH`,
      },
      message: `Purchased Credit #${creditId} for ${price} ETH from ${sellerAddress.slice(0, 8)}...`,
    };

    const transferEvent: BlockchainEvent = {
      id: 'evt-' + (Date.now() + 1),
      eventName: 'CreditTransferred',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId,
        from: sellerAddress,
        to: buyerAddress,
      },
      message: `Ownership of Credit #${creditId} [${credit.tokenId}] transferred to ${buyerAddress.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'buyCredit(uint256)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: `${price} ETH`,
      emittedEvents: [newEvent, transferEvent],
    };

    setEvents(prev => [newEvent, transferEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `buyCredit(${credit.tokenId})`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: credit.tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'CreditPurchased',
      balanceChanges: [
        {
          account: buyerAddress,
          label: currentAccount.name || 'Buyer',
          deltaEth: `-${price} ETH`,
          newBalanceEth: buyerNewBal
        },
        {
          account: sellerAddress,
          label: 'Seller',
          deltaEth: `+${price} ETH`,
          newBalanceEth: sellerNewBal
        }
      ],
      detailsNote: `Atomic state transfer executed. Settlement: ${price} ETH transferred from Buyer to Seller.`
    });

    return { success: true, message: `Successfully purchased Credit #${creditId} for ${price} ETH!`, txHash };
  };

  // 7. transferCredit (onlyOwner)
  const transferCredit = async (creditId: number, toAddress: string) => {
    advanceBlock();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return { success: false, message: 'REVERT: CreditDoesNotExist()' };

    if (credit.owner.toLowerCase() !== currentAccount.address.toLowerCase()) {
      return { success: false, message: 'REVERT: NotCreditOwner() - You are not the owner of this credit.' };
    }

    if (credit.status === 'RETIRED') {
      return { success: false, message: 'REVERT: CreditAlreadyRetired() - Retired credits are non-transferable.' };
    }

    if (credit.status === 'LISTED') {
      return { success: false, message: 'REVERT: CreditAlreadyListed() - Cancel the active marketplace listing before direct transfer.' };
    }

    if (!toAddress || toAddress.length < 10 || toAddress.toLowerCase() === currentAccount.address.toLowerCase()) {
      return { success: false, message: 'REVERT: InvalidAddress() - Destination address is invalid or identical to sender.' };
    }

    const txHash = generateTxHash();
    const nextBlock = blockNumber + 1;
    const gasUsed = 52340;
    const gasPriceGwei = 15.5;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);
    const fromAddress = credit.owner;

    const provRecord: ProvenanceRecord = {
      id: `prov-${creditId}-${(credit.provenanceHistory?.length || 0) + 1}`,
      eventName: 'CreditTransferred',
      stageLabel: 'PEER-TO-PEER TRANSFER',
      actor: fromAddress,
      previousOwner: fromAddress,
      newOwner: toAddress.trim(),
      timestamp: Date.now(),
      blockNumber: nextBlock,
      txHash,
      status: 'ACTIVE',
      notes: `Direct P2P transfer from ${fromAddress.slice(0, 8)} to ${toAddress.slice(0, 8)}.`
    };

    setCredits(prev => prev.map(c => {
      if (c.id === creditId) {
        return {
          ...c,
          currentOwner: toAddress.trim(),
          owner: toAddress.trim(),
          previousOwner: fromAddress,
          lastTransferredAt: Date.now(),
          provenanceHistory: [...(c.provenanceHistory || []), provRecord]
        };
      }
      return c;
    }));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'CreditTransferred',
      blockNumber: nextBlock,
      txHash,
      timestamp: Date.now(),
      params: {
        creditId,
        from: fromAddress,
        to: toAddress.trim(),
      },
      message: `Transferred Credit #${creditId} [${credit.tokenId}] from ${fromAddress.slice(0, 8)}... to ${toAddress.slice(0, 8)}...`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp: Date.now(),
      from: currentAccount.address,
      to: contractAddress,
      method: 'transferCredit(uint256,address)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `transferCredit(${credit.tokenId}, ${toAddress.slice(0, 8)}...)`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: credit.tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp: Date.now(),
      status: 'SUCCESS',
      emittedEventName: 'CreditTransferred',
      detailsNote: `Ownership transferred on-chain to ${toAddress}.`
    });

    return { success: true, message: `Credit #${creditId} successfully transferred to ${toAddress}.`, txHash };
  };

  // 8. retireCredit (onlyOwner)
  const retireCredit = async (creditId: number, beneficiary: string, reason: string) => {
    advanceBlock();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return { success: false, message: 'REVERT: CreditDoesNotExist()' };

    if (credit.owner.toLowerCase() !== currentAccount.address.toLowerCase()) {
      return { success: false, message: 'REVERT: NotCreditOwner() - Only the verified token holder can retire this asset.' };
    }

    if (credit.status === 'RETIRED') {
      return { success: false, message: 'REVERT: CreditAlreadyRetired() - Credit has already been permanently retired and burned.' };
    }

    if (credit.status === 'LISTED') {
      return { success: false, message: 'REVERT: CreditAlreadyListed() - Credit is currently listed on marketplace. Delist first.' };
    }

    if (!beneficiary || beneficiary.trim().length === 0) {
      return { success: false, message: 'Please specify the beneficiary organization or individual for the certificate.' };
    }

    const txHash = generateTxHash();
    const certificateHash = '0x' + generateTxHash().slice(2) + generateTxHash().slice(2, 10);
    const timestamp = Date.now();
    const nextBlock = blockNumber + 1;
    const gasUsed = 98740;
    const gasPriceGwei = 16.8;
    const simulatedFeeEth = ((gasUsed * gasPriceGwei * 1e-9)).toFixed(6);

    const provRecord: ProvenanceRecord = {
      id: `prov-${creditId}-${(credit.provenanceHistory?.length || 0) + 1}`,
      eventName: 'CreditRetired',
      stageLabel: 'PERMANENTLY RETIRED & CERTIFIED',
      actor: currentAccount.address,
      previousOwner: credit.owner,
      newOwner: credit.owner,
      timestamp,
      blockNumber: nextBlock,
      txHash,
      status: 'RETIRED',
      beneficiary: beneficiary.trim(),
      notes: `Permanently retired for "${reason.trim()}". Inscribed beneficiary: ${beneficiary.trim()}. Certificate hash: ${certificateHash.slice(0, 14)}...`
    };

    const updatedCredit: CarbonCredit = {
      ...credit,
      status: 'RETIRED',
      retiredAt: timestamp,
      retirementTimestamp: timestamp,
      retirementBeneficiary: beneficiary.trim(),
      retirementReason: reason.trim() || 'Voluntary Corporate GHG Emissions Offset',
      certificateHash,
      provenanceHistory: [...(credit.provenanceHistory || []), provRecord]
    };

    setCredits(prev => prev.map(c => (c.id === creditId ? updatedCredit : c)));

    const newEvent: BlockchainEvent = {
      id: 'evt-' + Date.now(),
      eventName: 'CreditRetired',
      blockNumber: nextBlock,
      txHash,
      timestamp,
      params: {
        creditId,
        owner: currentAccount.address,
        tonnesCO2e: credit.tonnesCO2e,
        beneficiary: beneficiary.trim(),
        reason: reason.trim() || 'Voluntary Offset',
      },
      message: `${credit.tonnesCO2e} tCO2e [${credit.tokenId}] PERMANENTLY RETIRED on behalf of ${beneficiary.trim()}`,
    };

    const newTx: TransactionRecord = {
      txHash,
      blockNumber: nextBlock,
      timestamp,
      from: currentAccount.address,
      to: contractAddress,
      method: 'retireCredit(uint256,string,string)',
      status: 'SUCCESS',
      gasUsed,
      valueEth: '0.00',
      emittedEvents: [newEvent],
    };

    setEvents(prev => [newEvent, ...prev]);
    setTransactions(prev => [newTx, ...prev]);

    openReceiptModal({
      functionName: `retireCredit(${credit.tokenId}, "${beneficiary.trim()}")`,
      txHash,
      blockNumber: nextBlock,
      from: currentAccount.address,
      to: contractAddress,
      creditId: credit.tokenId,
      gasUsed,
      gasPriceGwei,
      simulatedFeeEth,
      timestamp,
      status: 'SUCCESS',
      emittedEventName: 'CreditRetired',
      detailsNote: `Irreversibly burned on-chain. Certificate minted with cryptographic seal ${certificateHash.slice(0, 16)}...`
    });

    return { 
      success: true, 
      message: `Credit #${creditId} successfully retired! Certificate minted with hash: ${certificateHash.slice(0, 14)}...`,
      certificateHash,
      txHash 
    };
  };

  const resetToInitialDemo = () => {
    localStorage.removeItem(STORAGE_KEY + '_issuers');
    localStorage.removeItem(STORAGE_KEY + '_credits');
    localStorage.removeItem(STORAGE_KEY + '_events');
    localStorage.removeItem(STORAGE_KEY + '_txs');
    localStorage.removeItem(STORAGE_KEY + '_accounts');
    setIssuers(initialIssuers);
    setCredits(initialCredits);
    setEvents(initialEvents);
    setTransactions(initialTransactions);
    setAllAccounts(SIMULATED_ACCOUNTS);
    setCurrentAccount(SIMULATED_ACCOUNTS[0]);
    setShowResetModal(false);
  };

  return (
    <Web3Context.Provider
      value={{
        currentAccount,
        allAccounts,
        switchAccount,
        credits,
        issuers,
        events,
        transactions,
        blockNumber,
        contractAddress,
        isMetaMaskConnected,
        connectMetaMask,
        
        selectedCreditForDetails,
        openCreditDetails,
        closeCreditDetails,

        selectedCertificateCredit,
        openCertificateModal,
        closeCertificateModal,

        latestReceipt,
        showReceiptModal,
        openReceiptModal,
        closeReceiptModal,

        showResetModal,
        setShowResetModal,

        registerIssuer,
        deauthorizeIssuer,
        removeIssuer: deauthorizeIssuer,
        issueCarbonCredit,
        listCreditForSale,
        cancelListing,
        buyCredit,
        transferCredit,
        retireCredit,
        resetToInitialDemo,
        addFaucetFunds,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
