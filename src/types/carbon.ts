export type CreditStatus = 'ACTIVE' | 'LISTED' | 'TRANSFERRED' | 'RETIRED';

export type ProjectType = 
  | 'Solar Energy'
  | 'Wind Energy'
  | 'Wind Power'
  | 'Reforestation'
  | 'Reforestation & Afforestation'
  | 'Forest Conservation'
  | 'Methane Capture'
  | 'Energy Efficiency'
  | 'Clean Cookstoves'
  | 'Biomass & Biochar'
  | 'Direct Air Capture (DAC)'
  | 'Hydroelectric'
  | 'Waste Management'
  | 'Blue Carbon'
  | 'Other';

export interface ProjectMetadata {
  projectName?: string;
  projectTitle?: string;
  projectType: ProjectType;
  country?: string;
  location?: string;
  vintageYear: number;
  methodology?: string;
  simulatedVerificationStatus?: string;
  co2eQuantity?: number;
  documentHash?: string; // IPFS CID or SHA-256
  developer?: string;
  registryStandard?: string;
  projectDescription?: string;
  coordinates?: string;
  verifierOrganization?: string;
  verificationNotes?: string;
  sdgGoals?: number[];
  imageUri?: string;
}

export interface ProvenanceRecord {
  id: string;
  eventName: 'CreditIssued' | 'CreditListed' | 'ListingCancelled' | 'CreditPurchased' | 'CreditTransferred' | 'CreditRetired';
  stageLabel: string;
  actor: string;
  previousOwner?: string;
  newOwner?: string;
  timestamp: number;
  blockNumber: number;
  txHash: string;
  priceEth?: string;
  status: CreditStatus;
  metadataHash?: string;
  notes?: string;
  beneficiary?: string;
}

export interface CarbonCredit {
  id: number; // Numeric ID
  creditId?: number; // Canonical creditId
  tokenId: string; // e.g. "CC-2026-001"
  projectName?: string;
  projectTitle?: string; // Alias for projectName
  projectType: ProjectType;
  country?: string;
  location?: string;
  vintageYear: number;
  tonnesCO2e: number;
  issuer: string; // Ethereum address of authorized issuer
  currentOwner?: string; // Current owner address
  owner: string; // Alias for currentOwner
  previousOwner?: string; // Previous owner address
  metadataHash?: string;
  ipfsMetadataHash: string; // Alias for metadataHash
  metadata: ProjectMetadata;
  status: CreditStatus;
  createdAt?: number;
  issuedTimestamp: number; // Alias for createdAt
  lastTransferredAt?: number;
  retiredAt?: number;
  retirementTimestamp?: number; // Alias for retiredAt
  retirementReason?: string;
  retirementBeneficiary?: string;
  certificateHash?: string;
  listingPriceEth?: string;
  listingPriceWei?: string;
  listingTimestamp?: number;
  methodology?: string;
  verificationNotes?: string;
  provenanceHistory?: ProvenanceRecord[];
}

export interface MarketListing {
  listingId: number;
  creditId: number;
  seller: string;
  priceEth: string;
  priceWei: string;
  isActive: boolean;
  listedAt: number;
}

export interface RegisteredIssuer {
  address: string;
  name: string;
  organization: string;
  accreditationNumber: string;
  registeredAt: number;
  isActive: boolean;
  creditsIssuedCount: number;
  totalTonnesIssued: number;
}

export interface BlockchainAccount {
  role: 'Admin' | 'Issuer' | 'Seller' | 'Buyer' | 'Unauthorized' | 'Custom';
  address: string;
  label: string;
  name: string;
  balanceEth: number;
  description: string;
  privateKeyMock?: string;
}

export interface BlockchainEvent {
  id: string;
  eventName: 'IssuerRegistered' | 'IssuerRemoved' | 'CreditIssued' | 'CreditListed' | 'ListingCancelled' | 'CreditPurchased' | 'CreditTransferred' | 'CreditRetired';
  blockNumber: number;
  txHash: string;
  timestamp: number;
  params: Record<string, string | number | boolean>;
  message: string;
}

export interface TransactionReceiptData {
  functionName: string;
  txHash: string;
  blockNumber: number;
  from: string;
  to: string;
  creditId?: string | number;
  gasUsed: number;
  gasPriceGwei: number;
  simulatedFeeEth: string;
  timestamp: number;
  status: 'SUCCESS' | 'REVERTED';
  emittedEventName?: string;
  balanceChanges?: {
    account: string;
    label: string;
    deltaEth: string;
    newBalanceEth: number;
  }[];
  detailsNote?: string;
}

export interface TransactionRecord {
  txHash: string;
  blockNumber: number;
  timestamp: number;
  from: string;
  to: string;
  method: string;
  status: 'SUCCESS' | 'REVERTED';
  gasUsed: number;
  valueEth: string;
  errorMessage?: string;
  emittedEvents: BlockchainEvent[];
}

export interface SecurityTestItem {
  id: number;
  title: string;
  category: 'Access Control' | 'State Machine' | 'Double-Spend & Invariants' | 'Financial & Logic';
  description: string;
  inputDescription: string;
  smartContractRule: string;
  attemptAction: string;
  expectedRevert: string;
  solidityModifierOrRequire: string;
}

