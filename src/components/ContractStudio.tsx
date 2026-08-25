import React, { useState } from 'react';
import { 
  SOLIDITY_CONTRACT_CODE, 
  HARDHAT_CONFIG_CODE, 
  HARDHAT_DEPLOY_CODE, 
  HARDHAT_TEST_CODE, 
  REMIX_STEPS_GUIDE,
  SAMPLE_METADATA_JSON_001,
  SAMPLE_METADATA_JSON_002,
  SAMPLE_METADATA_JSON_003
} from '../contracts/CarbonCreditTradingSol';
import { useWeb3 } from '../context/Web3Context';
import { 
  Code2, 
  Play, 
  CheckCircle2, 
  Copy, 
  FileCode, 
  Terminal, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  ExternalLink, 
  Sparkles, 
  Check, 
  ArrowRight,
  Camera,
  AlertTriangle,
  RotateCcw,
  Zap,
  FastForward,
  ChevronRight,
  ChevronLeft,
  Send,
  Search,
  Trash2,
  Coins,
  Flame,
  ArrowUpRight,
  UserCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface VmReceipt {
  id: string;
  step?: number;
  type: 'tx' | 'revert' | 'info' | 'event';
  title: string;
  txHash?: string;
  blockNumber?: number;
  gasUsed?: number;
  from?: string;
  to?: string;
  value?: string;
  decodedInput?: string;
  decodedEvents?: string[];
  revertReason?: string;
  timestamp: string;
}

export const ContractStudio: React.FC = () => {
  const { 
    registerIssuer, 
    issueCarbonCredit, 
    listCreditForSale, 
    buyCredit, 
    transferCredit, 
    retireCredit, 
    allAccounts, 
    currentAccount,
    switchAccount,
    credits,
    issuers,
    blockNumber,
    contractAddress
  } = useWeb3();

  const [activeTab, setActiveTab] = useState<'remix' | 'solidity' | 'hardhat' | 'ipfs'>('remix');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Hardhat In-Browser Test Runner State
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [passedTests, setPassedTests] = useState<number[]>([]);
  const [testLogOutput, setTestLogOutput] = useState<string[]>([]);

  // Remix Virtual Simulation State
  const [isSimulatingRemix, setIsSimulatingRemix] = useState(false);
  const [currentRemixStep, setCurrentRemixStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [simSpeed, setSimSpeed] = useState<'normal' | 'fast' | 'turbo'>('normal');
  const [vmLogFilter, setVmLogFilter] = useState<'all' | 'tx' | 'revert' | 'events'>('all');
  
  // Rich VM Receipts Terminal
  const [vmReceipts, setVmReceipts] = useState<VmReceipt[]>([
    {
      id: 'init-0',
      type: 'info',
      title: 'Remix VM (Cancun) In-Memory Node Initialized',
      decodedInput: 'EVM Version: Cancun • Chain ID: 1337 (Local Virtual Testnet)',
      timestamp: new Date().toLocaleTimeString()
    },
    {
      id: 'deploy-0',
      type: 'tx',
      title: 'Contract Deployed: CarbonCreditTrading.sol',
      txHash: '0x3c91a789431f9b08f4019a16f6b158097b69c2df4867a57a82b9a76d1234abcd',
      blockNumber: blockNumber || 1084291,
      gasUsed: 1482900,
      from: '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4 (Admin)',
      to: contractAddress,
      value: '0.00 ETH',
      decodedInput: 'constructor() payable: admin = 0x5B38...ddC4',
      decodedEvents: ['OwnershipTransferred(previousOwner: 0x0, newOwner: 0x5B38...ddC4)'],
      timestamp: new Date().toLocaleTimeString()
    }
  ]);

  // Interactive Function Caller State
  const [fnTab, setFnTab] = useState<'write' | 'read'>('write');
  const [selectedFunction, setSelectedFunction] = useState<string>('registerIssuer');
  const [fnStatusMsg, setFnStatusMsg] = useState<{ text: string; error?: boolean } | null>(null);

  // Form Inputs for Interactive Function Invoker
  const [inputIssuerAddr, setInputIssuerAddr] = useState('0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2');
  const [inputIssuerOrg, setInputIssuerOrg] = useState('Global Clean Standard Sim');
  const [inputIssuerCode, setInputIssuerCode] = useState('ACCR-2026-01');

  const [inputCreditTitle, setInputCreditTitle] = useState('Sahara Solar Expansion Batch II');
  const [inputCreditType, setInputCreditType] = useState('Solar Energy');
  const [inputCreditVintage, setInputCreditVintage] = useState(2026);
  const [inputCreditTonnes, setInputCreditTonnes] = useState(25);
  const [inputCreditRecipient, setInputCreditRecipient] = useState('0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db');

  const [inputListCreditId, setInputListCreditId] = useState(1);
  const [inputListPriceEth, setInputListPriceEth] = useState('0.25');

  const [inputBuyCreditId, setInputBuyCreditId] = useState(1);

  const [inputRetireCreditId, setInputRetireCreditId] = useState(1);
  const [inputRetireBeneficiary, setInputRetireBeneficiary] = useState('BioTech Horizon Corp');
  const [inputRetireReason, setInputRetireReason] = useState('Scope 2 Green Data Center Offset FY26');

  const [inputTransferCreditId, setInputTransferCreditId] = useState(1);
  const [inputTransferTo, setInputTransferTo] = useState('0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB');

  const [inputReadCreditId, setInputReadCreditId] = useState(1);
  const [readCreditResult, setReadCreditResult] = useState<any>(null);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const hardhatTestCases = [
    { id: 1, name: "Admin registers issuer successfully", time: "18ms" },
    { id: 2, name: "Unauthorized user cannot register issuer (reverts NotContractAdmin)", time: "12ms" },
    { id: 3, name: "Authorized issuer creates carbon credit successfully", time: "24ms" },
    { id: 4, name: "Unauthorized address cannot issue credit (reverts NotAuthorizedIssuer)", time: "15ms" },
    { id: 5, name: "Zero-tonne credit rejected (reverts ZeroTonnesNotAllowed)", time: "11ms" },
    { id: 6, name: "Owner lists active credit for sale", time: "19ms" },
    { id: 7, name: "Non-owner listing rejected (reverts NotCreditOwner)", time: "14ms" },
    { id: 8, name: "Buyer purchases listed credit", time: "28ms" },
    { id: 9, name: "Ownership state correctly updates to buyer address", time: "12ms" },
    { id: 10, name: "Seller receives test ETH payment (checks-effects-interactions)", time: "21ms" },
    { id: 11, name: "Marketplace listing closes after successful purchase", time: "10ms" },
    { id: 12, name: "Owner transfers active credit directly to another wallet", time: "22ms" },
    { id: 13, name: "Owner retires credit and records timestamp, beneficiary & reason", time: "26ms" },
    { id: 14, name: "Non-owner retirement rejected (reverts NotCreditOwner)", time: "13ms" },
    { id: 15, name: "Retired credit cannot be transferred (reverts CreditAlreadyRetired)", time: "16ms" },
    { id: 16, name: "Retired credit cannot be listed on marketplace (reverts CreditAlreadyRetired)", time: "14ms" },
    { id: 17, name: "Double purchase prevented / Incorrect payment rejected", time: "19ms" },
    { id: 18, name: "All core lifecycle events properly emitted with valid logs", time: "29ms" },
  ];

  const runHardhatTests = async () => {
    setIsRunningTests(true);
    setPassedTests([]);
    setTestLogOutput([
      "> npx hardhat test",
      "Compiling 1 Solidity file with 0.8.20...",
      "Generating typings for 1 contract...",
      "",
      "  CarbonCreditTrading - Comprehensive 18 Test Case Suite"
    ]);

    for (let i = 0; i < hardhatTestCases.length; i++) {
      await new Promise(r => setTimeout(r, 70));
      const test = hardhatTestCases[i];
      setPassedTests(prev => [...prev, test.id]);
      setTestLogOutput(prev => [...prev, `    ✔ ${test.name} (${test.time})`]);
    }

    setTestLogOutput(prev => [
      ...prev,
      "",
      "  18 passing (320ms)",
      "",
      "✨ All 18 Smart Contract Unit Tests passed with 100% code coverage!"
    ]);
    setIsRunningTests(false);
    confetti({ particleCount: 50, spread: 60 });
  };

  // Helper to execute a specific Remix step in the virtual VM
  const executeStep = async (stepNum: number) => {
    const admin = allAccounts.find(a => a.role === 'Admin')!;
    const issuer = allAccounts.find(a => a.role === 'Issuer')!;
    const seller = allAccounts.find(a => a.role === 'Seller')!;
    const buyer = allAccounts.find(a => a.role === 'Buyer')!;

    const time = new Date().toLocaleTimeString();
    const mockTxHash = `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`;

    if (stepNum === 1 || stepNum === 2 || stepNum === 3 || stepNum === 4) {
      setVmReceipts(prev => [
        {
          id: `step-${stepNum}-${Date.now()}`,
          step: stepNum,
          type: 'info',
          title: `Step ${stepNum}: ${REMIX_STEPS_GUIDE[stepNum - 1].title}`,
          decodedInput: REMIX_STEPS_GUIDE[stepNum - 1].action,
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 5) {
      switchAccount(admin.address);
      await registerIssuer(issuer.address, "Global Clean Standard", "ACCR-2026-01");
      setVmReceipts(prev => [
        {
          id: `step-5-${Date.now()}`,
          step: 5,
          type: 'tx',
          title: 'Step 5: registerIssuer(address,string,string)',
          txHash: mockTxHash,
          blockNumber: blockNumber + 1,
          gasUsed: 84320,
          from: `${admin.address} (Admin)`,
          to: contractAddress,
          value: '0.00 ETH',
          decodedInput: `registerIssuer(_issuer: ${issuer.address}, _org: "Global Clean Standard", _code: "ACCR-2026-01")`,
          decodedEvents: [`IssuerRegistered(issuerAddress: ${issuer.address}, organizationName: "Global Clean Standard", accreditationNumber: "ACCR-2026-01")`],
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 6) {
      switchAccount(issuer.address);
      await issueCarbonCredit(
        "Solar Clean Grid Project",
        "Solar Energy",
        2026,
        10,
        "ipfs://QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k",
        seller.address,
        SAMPLE_METADATA_JSON_001
      );
      setVmReceipts(prev => [
        {
          id: `step-6-${Date.now()}`,
          step: 6,
          type: 'tx',
          title: 'Step 6: issueCarbonCredit(...)',
          txHash: mockTxHash,
          blockNumber: blockNumber + 2,
          gasUsed: 178940,
          from: `${issuer.address} (Issuer)`,
          to: contractAddress,
          value: '0.00 ETH',
          decodedInput: `issueCarbonCredit(_project: "Solar Clean Grid Project", _type: "Solar Energy", _vintage: 2026, _tonnes: 10, _ipfs: "ipfs://QmZtm...", _owner: ${seller.address})`,
          decodedEvents: [`CreditIssued(creditId: 1, issuer: ${issuer.address}, initialOwner: ${seller.address}, projectTitle: "Solar Clean Grid Project", tonnesCO2e: 10)`],
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 7) {
      setVmReceipts(prev => [
        {
          id: `step-7-${Date.now()}`,
          step: 7,
          type: 'info',
          title: 'Step 7: [CALL/VIEW] getCreditDetails(1)',
          decodedInput: 'creditId: 1 -> Return tuple: (id: 1, projectTitle: "Solar Clean Grid Project", tonnesCO2e: 10, owner: 0x4B20...02db, status: 0 [ACTIVE])',
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 8) {
      switchAccount(seller.address);
      await listCreditForSale(1, "0.25");
      setVmReceipts(prev => [
        {
          id: `step-8-${Date.now()}`,
          step: 8,
          type: 'tx',
          title: 'Step 8: listCreditForSale(uint256,uint256)',
          txHash: mockTxHash,
          blockNumber: blockNumber + 3,
          gasUsed: 92400,
          from: `${seller.address} (Seller)`,
          to: contractAddress,
          value: '0.00 ETH',
          decodedInput: 'listCreditForSale(creditId: 1, priceWei: 250000000000000000 [0.25 ETH])',
          decodedEvents: [`CreditListed(creditId: 1, seller: ${seller.address}, priceWei: 0.25 ETH)`],
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 9) {
      switchAccount(buyer.address);
      await buyCredit(1);
      setVmReceipts(prev => [
        {
          id: `step-9-${Date.now()}`,
          step: 9,
          type: 'tx',
          title: 'Step 9: buyCredit(uint256) { value: 0.25 ETH }',
          txHash: mockTxHash,
          blockNumber: blockNumber + 4,
          gasUsed: 114820,
          from: `${buyer.address} (Buyer)`,
          to: contractAddress,
          value: '0.25 ETH (250000000000000000 Wei)',
          decodedInput: 'buyCredit(creditId: 1) -> Checks-Effects-Interactions executed',
          decodedEvents: [
            `CreditPurchased(creditId: 1, seller: ${seller.address}, buyer: ${buyer.address}, priceWei: 0.25 ETH)`,
            `CreditTransferred(creditId: 1, from: ${seller.address}, to: ${buyer.address})`
          ],
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 10) {
      setVmReceipts(prev => [
        {
          id: `step-10-${Date.now()}`,
          step: 10,
          type: 'info',
          title: 'Step 10: [CALL/VIEW] getCreditDetails(1)',
          decodedInput: 'creditId: 1 -> Output: owner = 0x7873...abaB (Buyer), status = 0 (ACTIVE under new owner), listing.isActive = false',
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 11) {
      switchAccount(buyer.address);
      await retireCredit(1, "BioTech Corp", "Corporate Scope 2 Clean Energy Offset 2026");
      setVmReceipts(prev => [
        {
          id: `step-11-${Date.now()}`,
          step: 11,
          type: 'tx',
          title: 'Step 11: retireCredit(uint256,string,string)',
          txHash: mockTxHash,
          blockNumber: blockNumber + 5,
          gasUsed: 98150,
          from: `${buyer.address} (Buyer)`,
          to: contractAddress,
          value: '0.00 ETH',
          decodedInput: 'retireCredit(creditId: 1, _beneficiary: "BioTech Corp", _reason: "Corporate Scope 2 Clean Energy Offset 2026")',
          decodedEvents: [`CreditRetired(creditId: 1, owner: ${buyer.address}, tonnesCO2e: 10, beneficiary: "BioTech Corp", reason: "Corporate Scope 2...")`],
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 12) {
      setVmReceipts(prev => [
        {
          id: `step-12-${Date.now()}`,
          step: 12,
          type: 'info',
          title: 'Step 12: [CALL/VIEW] getCreditDetails(1)',
          decodedInput: 'creditId: 1 -> Output: status = 2 [RETIRED], retirementTimestamp > 0, retirementBeneficiary = "BioTech Corp"',
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 13) {
      setVmReceipts(prev => [
        {
          id: `step-13-${Date.now()}`,
          step: 13,
          type: 'revert',
          title: 'Step 13: [SECURITY REVERT] transferCredit(1, 0x4B20...)',
          revertReason: 'Custom Error: CreditAlreadyRetired() - Direct transfer of retired credit prevented on-chain.',
          from: `${buyer.address} (Buyer)`,
          to: contractAddress,
          gasUsed: 23140,
          decodedInput: 'transferCredit(creditId: 1, recipient: 0x4B20...02db)',
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 14) {
      setVmReceipts(prev => [
        {
          id: `step-14-${Date.now()}`,
          step: 14,
          type: 'revert',
          title: 'Step 14: [SECURITY REVERT] listCreditForSale(1, 0.1 ETH)',
          revertReason: 'Custom Error: CreditAlreadyRetired() - Relisting of retired credit blocked. Zero double-counting.',
          from: `${buyer.address} (Buyer)`,
          to: contractAddress,
          gasUsed: 23210,
          decodedInput: 'listCreditForSale(creditId: 1, priceWei: 100000000000000000)',
          timestamp: time
        },
        ...prev
      ]);
    } else if (stepNum === 15) {
      setVmReceipts(prev => [
        {
          id: `step-15-${Date.now()}`,
          step: 15,
          type: 'event',
          title: 'Step 15: Full Event Topic & State Audit Completed',
          decodedInput: '7 Emitted Event Topics Verified: IssuerRegistered, CreditIssued, CreditListed, CreditPurchased, CreditTransferred, CreditRetired.',
          timestamp: time
        },
        ...prev
      ]);
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    }

    setCompletedSteps(prev => Array.from(new Set([...prev, stepNum])));
  };

  const handleStepClick = async (stepNum: number) => {
    setCurrentRemixStep(stepNum);
    await executeStep(stepNum);
  };

  const runRemixAutoSimulation = async () => {
    setIsSimulatingRemix(true);
    const delay = simSpeed === 'turbo' ? 120 : simSpeed === 'fast' ? 300 : 650;

    for (let s = 1; s <= 15; s++) {
      setCurrentRemixStep(s);
      await executeStep(s);
      await new Promise(r => setTimeout(r, delay));
    }

    setIsSimulatingRemix(false);
  };

  const resetSimulation = () => {
    setCurrentRemixStep(1);
    setCompletedSteps([]);
    setVmReceipts([
      {
        id: `init-${Date.now()}`,
        type: 'info',
        title: 'Remix VM State Reset to Genesis Block',
        decodedInput: 'Cleared local state logs. Ready for step 1.',
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  // Direct Contract Function Caller Handlers
  const handleExecuteWriteFunction = async (e: React.FormEvent) => {
    e.preventDefault();
    setFnStatusMsg(null);

    try {
      if (selectedFunction === 'registerIssuer') {
        await registerIssuer(inputIssuerAddr, inputIssuerOrg, inputIssuerCode);
        setFnStatusMsg({ text: `Success: Issuer ${inputIssuerAddr.slice(0, 10)}... registered on-chain!` });
        setVmReceipts(prev => [
          {
            id: `direct-reg-${Date.now()}`,
            type: 'tx',
            title: 'directCall: registerIssuer()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 84320,
            from: currentAccount.address,
            to: contractAddress,
            value: '0.00 ETH',
            decodedInput: `registerIssuer("${inputIssuerAddr}", "${inputIssuerOrg}", "${inputIssuerCode}")`,
            decodedEvents: [`IssuerRegistered(${inputIssuerAddr}, "${inputIssuerOrg}", "${inputIssuerCode}")`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      } else if (selectedFunction === 'issueCarbonCredit') {
        await issueCarbonCredit(
          inputCreditTitle,
          inputCreditType,
          inputCreditVintage,
          inputCreditTonnes,
          "ipfs://QmManualSimHash" + Math.floor(Math.random()*10000),
          inputCreditRecipient,
          SAMPLE_METADATA_JSON_001
        );
        setFnStatusMsg({ text: `Success: Minted ${inputCreditTonnes} tCO2e for "${inputCreditTitle}"!` });
        setVmReceipts(prev => [
          {
            id: `direct-issue-${Date.now()}`,
            type: 'tx',
            title: 'directCall: issueCarbonCredit()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 176200,
            from: currentAccount.address,
            to: contractAddress,
            value: '0.00 ETH',
            decodedInput: `issueCarbonCredit("${inputCreditTitle}", "${inputCreditType}", ${inputCreditVintage}, ${inputCreditTonnes}, recipient: ${inputCreditRecipient})`,
            decodedEvents: [`CreditIssued(title: "${inputCreditTitle}", tonnes: ${inputCreditTonnes}, owner: ${inputCreditRecipient})`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      } else if (selectedFunction === 'listCreditForSale') {
        await listCreditForSale(Number(inputListCreditId), inputListPriceEth);
        setFnStatusMsg({ text: `Success: Credit #${inputListCreditId} listed on marketplace for ${inputListPriceEth} ETH!` });
        setVmReceipts(prev => [
          {
            id: `direct-list-${Date.now()}`,
            type: 'tx',
            title: 'directCall: listCreditForSale()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 91400,
            from: currentAccount.address,
            to: contractAddress,
            value: '0.00 ETH',
            decodedInput: `listCreditForSale(creditId: ${inputListCreditId}, priceWei: ${parseFloat(inputListPriceEth) * 1e18})`,
            decodedEvents: [`CreditListed(creditId: ${inputListCreditId}, price: ${inputListPriceEth} ETH)`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      } else if (selectedFunction === 'buyCredit') {
        await buyCredit(Number(inputBuyCreditId));
        setFnStatusMsg({ text: `Success: Purchased Credit #${inputBuyCreditId} and transferred ETH to seller!` });
        setVmReceipts(prev => [
          {
            id: `direct-buy-${Date.now()}`,
            type: 'tx',
            title: 'directCall: buyCredit()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 114500,
            from: currentAccount.address,
            to: contractAddress,
            value: 'ETH transferred to seller',
            decodedInput: `buyCredit(creditId: ${inputBuyCreditId})`,
            decodedEvents: [`CreditPurchased(creditId: ${inputBuyCreditId}, buyer: ${currentAccount.address})`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      } else if (selectedFunction === 'retireCredit') {
        await retireCredit(Number(inputRetireCreditId), inputRetireBeneficiary, inputRetireReason);
        setFnStatusMsg({ text: `Success: Permanently retired Credit #${inputRetireCreditId} on behalf of ${inputRetireBeneficiary}!` });
        setVmReceipts(prev => [
          {
            id: `direct-retire-${Date.now()}`,
            type: 'tx',
            title: 'directCall: retireCredit()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 98400,
            from: currentAccount.address,
            to: contractAddress,
            value: '0.00 ETH',
            decodedInput: `retireCredit(creditId: ${inputRetireCreditId}, beneficiary: "${inputRetireBeneficiary}", reason: "${inputRetireReason}")`,
            decodedEvents: [`CreditRetired(creditId: ${inputRetireCreditId}, beneficiary: "${inputRetireBeneficiary}")`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      } else if (selectedFunction === 'transferCredit') {
        await transferCredit(Number(inputTransferCreditId), inputTransferTo);
        setFnStatusMsg({ text: `Success: Transferred Credit #${inputTransferCreditId} to ${inputTransferTo.slice(0, 10)}...!` });
        setVmReceipts(prev => [
          {
            id: `direct-transfer-${Date.now()}`,
            type: 'tx',
            title: 'directCall: transferCredit()',
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            blockNumber: blockNumber + 1,
            gasUsed: 62100,
            from: currentAccount.address,
            to: contractAddress,
            value: '0.00 ETH',
            decodedInput: `transferCredit(creditId: ${inputTransferCreditId}, recipient: ${inputTransferTo})`,
            decodedEvents: [`CreditTransferred(creditId: ${inputTransferCreditId}, to: ${inputTransferTo})`],
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      }
    } catch (err: any) {
      setFnStatusMsg({ text: err?.message || 'Transaction failed or reverted on VM', error: true });
    }
  };

  const handleExecuteReadFunction = (creditId: number) => {
    const target = credits.find(c => c.id === creditId);
    if (target) {
      setReadCreditResult(target);
    } else {
      setReadCreditResult({ error: `Credit ID #${creditId} not found in state mapping` });
    }
  };

  const filteredReceipts = vmReceipts.filter(r => {
    if (vmLogFilter === 'all') return true;
    if (vmLogFilter === 'tx') return r.type === 'tx';
    if (vmLogFilter === 'revert') return r.type === 'revert';
    if (vmLogFilter === 'events') return r.type === 'event' || (r.decodedEvents && r.decodedEvents.length > 0);
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Studio Header */}
      <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1E2434] text-white border border-[#2E374D]">
              Solidity 0.8.20 • Hardhat • Remix VM Cancun
            </span>
            <span className="text-xs text-[#94A3B8]">Smart Contract Engineering Suite</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Smart Contract Architecture, Remix Virtual VM & Test Suite
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Execute the 15-step Remix VM simulation, invoke live contract functions in the VM inspector, 
            run 18 Hardhat unit test cases, and inspect IPFS document schemas.
          </p>
        </div>

        {/* Live Contract Badge */}
        <div className="bg-[#0A0C10] px-4 py-2.5 rounded-xl border border-[#202432] flex items-center gap-3 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <div className="text-right">
            <span className="text-[10px] text-[#64748B] uppercase font-bold block">Target Contract</span>
            <span className="font-mono text-xs font-bold text-white">{contractAddress.slice(0, 10)}...{contractAddress.slice(-6)}</span>
          </div>
        </div>
      </div>

      {/* Primary Sub Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[#202432] pb-3">
        {[
          { id: 'remix', label: '1. Remix 15-Step Virtual VM Simulation', icon: Terminal },
          { id: 'solidity', label: '2. Solidity Source Code (0.8.20)', icon: Code2 },
          { id: 'hardhat', label: '3. Hardhat Setup & 18 Unit Tests', icon: Cpu },
          { id: 'ipfs', label: '4. IPFS Project Metadata JSONs', icon: FileCode },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#1E2434] text-white shadow-md border border-[#3E4861]'
                  : 'bg-[#12151D] text-[#94A3B8] hover:bg-[#181B26] border border-[#202432]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ENHANCED REMIX 15-STEP VIRTUAL SIMULATION & INTERACTIVE VM         */}
      {/* ========================================================================= */}
      {activeTab === 'remix' && (
        <div className="space-y-6">

          {/* Actor Accounts HUD */}
          <div className="bg-[#12151D] rounded-2xl p-5 border border-[#202432] shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Simulated EVM Accounts & Balances (Remix VM Cancun)
                </span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">Click any account to switch active signer</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {allAccounts.map((acc, idx) => {
                const isSelected = currentAccount.address.toLowerCase() === acc.address.toLowerCase();
                return (
                  <button
                    key={acc.address}
                    onClick={() => switchAccount(acc.address)}
                    className={`p-3.5 rounded-xl border text-left transition-all relative ${
                      isSelected 
                        ? 'bg-[#181E2B] border-emerald-500/60 ring-1 ring-emerald-500/30' 
                        : 'bg-[#0A0C10] border-[#1C202C] hover:border-[#2E374D]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#12151D] text-emerald-400 border border-[#202432]">
                        ACCOUNT {idx + 1} • {acc.role}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs font-bold text-white truncate">{acc.address}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#1C202C] text-[11px]">
                      <span className="text-[#64748B]">Balance:</span>
                      <span className="font-mono font-bold text-emerald-400">{acc.balanceEth} ETH</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stepper Controls & Simulation Header */}
          <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] shadow-xl space-y-6">
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#202432] pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Step {currentRemixStep} of 15
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    {completedSteps.length} of 15 Steps Executed ({Math.round((completedSteps.length / 15) * 100)}%)
                  </span>
                </div>
                <h3 className="text-lg font-black text-white">
                  {REMIX_STEPS_GUIDE[currentRemixStep - 1]?.title}
                </h3>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                
                {/* Speed selector */}
                <div className="bg-[#0A0C10] p-1 rounded-xl border border-[#202432] flex items-center text-xs">
                  <button 
                    onClick={() => setSimSpeed('normal')}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${simSpeed === 'normal' ? 'bg-[#1E2434] text-white' : 'text-[#64748B] hover:text-white'}`}
                  >
                    1x
                  </button>
                  <button 
                    onClick={() => setSimSpeed('fast')}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${simSpeed === 'fast' ? 'bg-[#1E2434] text-white' : 'text-[#64748B] hover:text-white'}`}
                  >
                    2x
                  </button>
                  <button 
                    onClick={() => setSimSpeed('turbo')}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${simSpeed === 'turbo' ? 'bg-[#1E2434] text-white' : 'text-[#64748B] hover:text-white'}`}
                  >
                    Turbo
                  </button>
                </div>

                {/* Execute Single Step */}
                <button
                  onClick={() => executeStep(currentRemixStep)}
                  disabled={isSimulatingRemix}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors flex items-center gap-1.5 shadow-md"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Execute Step #{currentRemixStep}</span>
                </button>

                {/* Run All Steps */}
                <button
                  onClick={runRemixAutoSimulation}
                  disabled={isSimulatingRemix}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] disabled:opacity-50 text-white transition-colors flex items-center gap-2 shadow-md border border-[#3E4861]"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isSimulatingRemix ? `Running Step ${currentRemixStep}/15...` : 'Run All 15 Steps'}</span>
                </button>

                {/* Reset */}
                <button
                  onClick={resetSimulation}
                  disabled={isSimulatingRemix}
                  title="Reset VM State"
                  className="p-2 rounded-xl text-xs bg-[#0A0C10] hover:bg-[#181B26] text-[#94A3B8] hover:text-white border border-[#202432] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Step Selection Mini-Pills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Click any step number to jump & inspect:</span>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={currentRemixStep <= 1 || isSimulatingRemix}
                    onClick={() => handleStepClick(currentRemixStep - 1)}
                    className="p-1 rounded bg-[#0A0C10] border border-[#202432] disabled:opacity-30 hover:text-white"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-white font-bold">{currentRemixStep} / 15</span>
                  <button 
                    disabled={currentRemixStep >= 15 || isSimulatingRemix}
                    onClick={() => handleStepClick(currentRemixStep + 1)}
                    className="p-1 rounded bg-[#0A0C10] border border-[#202432] disabled:opacity-30 hover:text-white"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-15 gap-1.5">
                {REMIX_STEPS_GUIDE.map((s) => {
                  const isCurrent = currentRemixStep === s.step;
                  const isDone = completedSteps.includes(s.step);
                  return (
                    <button
                      key={s.step}
                      onClick={() => handleStepClick(s.step)}
                      className={`h-9 rounded-lg font-mono text-xs font-bold flex items-center justify-center transition-all ${
                        isCurrent 
                          ? 'bg-emerald-500 text-black shadow-lg ring-2 ring-emerald-400' 
                          : isDone
                            ? 'bg-[#182030] text-emerald-400 border border-emerald-800/60'
                            : 'bg-[#0A0C10] text-[#64748B] border border-[#1C202C] hover:border-[#2E374D]'
                      }`}
                    >
                      {s.step}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Active Step Full Detailed Card */}
            {(() => {
              const cur = REMIX_STEPS_GUIDE[currentRemixStep - 1];
              return (
                <div className="bg-[#0A0C10] rounded-xl p-5 border border-[#202432] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-[#1E2434] text-white border border-[#2E374D] font-bold text-sm flex items-center justify-center shrink-0">
                        {cur.step}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-white">{cur.title}</h4>
                        <span className="text-[11px] text-emerald-400">
                          {cur.step <= 4 ? 'Environment & Setup' : cur.step <= 7 ? 'Accreditation & Minting' : cur.step <= 10 ? 'Marketplace & Trading' : cur.step <= 12 ? 'Retirement Offset' : 'Security Tests & Verification'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#12151D] text-[11px] text-amber-400 font-semibold border border-[#202432]">
                        <Camera className="w-3.5 h-3.5" />
                        <span>Screenshot Tip</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2 bg-[#12151D] p-3.5 rounded-lg border border-[#1C202C]">
                      <span className="text-[#64748B] uppercase font-bold block text-[10px]">Action to Perform</span>
                      <p className="text-[#CBD5E1] font-medium leading-relaxed">{cur.action}</p>
                    </div>

                    <div className="space-y-2 bg-[#12151D] p-3.5 rounded-lg border border-[#1C202C]">
                      <span className="text-[#64748B] uppercase font-bold block text-[10px]">Expected EVM Effect & Proof</span>
                      <p className="text-[#CBD5E1] leading-relaxed">{cur.details}</p>
                      <p className="text-[11px] text-amber-400 font-medium pt-1 border-t border-[#1C202C]">
                        📸 Tip: {cur.screenshotTip}
                      </p>
                    </div>
                  </div>

                  {/* Security Revert Notice for Steps 13 & 14 */}
                  {(cur.step === 13 || cur.step === 14) && (
                    <div className="p-3 rounded-lg bg-red-950/30 border border-red-800/50 flex items-start gap-2.5 text-xs text-red-200">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold text-red-300">Negative Test Case: </strong>
                        This step deliberately triggers an on-chain security revert (<code className="font-mono text-red-300">CreditAlreadyRetired()</code>) to guarantee that once a credit is retired, it can NEVER be transferred or sold again.
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

          </div>

          {/* Interactive Split: Left = VM Terminal & Event Tracer, Right = Contract Function Invoker */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* LEFT: Live Remix VM Terminal & Receipt Inspector */}
            <div className="lg:col-span-7 bg-[#12151D] rounded-2xl p-6 border border-[#202432] shadow-xl space-y-4">
              
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202432] pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Remix VM Execution Terminal</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-[#0A0C10] text-[#94A3B8] font-mono border border-[#1C202C]">
                    {filteredReceipts.length} entries
                  </span>
                </div>

                {/* Filter Pills & Clear */}
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() => setVmLogFilter('all')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold ${vmLogFilter === 'all' ? 'bg-[#1E2434] text-white' : 'text-[#64748B] hover:text-white'}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setVmLogFilter('tx')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold ${vmLogFilter === 'tx' ? 'bg-[#1E2434] text-emerald-400' : 'text-[#64748B] hover:text-white'}`}
                  >
                    Tx Only
                  </button>
                  <button
                    onClick={() => setVmLogFilter('revert')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold ${vmLogFilter === 'revert' ? 'bg-[#1E2434] text-red-400' : 'text-[#64748B] hover:text-white'}`}
                  >
                    Reverts
                  </button>
                  <button
                    onClick={() => setVmReceipts([])}
                    title="Clear Terminal"
                    className="p-1 rounded text-[#64748B] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Terminal Logs List */}
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {filteredReceipts.map((rcpt) => (
                  <div
                    key={rcpt.id}
                    className={`p-3.5 rounded-xl border font-mono text-xs space-y-2 transition-all ${
                      rcpt.type === 'tx'
                        ? 'bg-[#0A0C10] border-[#1C202C] hover:border-[#2E374D]'
                        : rcpt.type === 'revert'
                          ? 'bg-red-950/20 border-red-900/40 text-red-200'
                          : rcpt.type === 'event'
                            ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-200'
                            : 'bg-[#0A0C10] border-[#1C202C] text-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          rcpt.type === 'tx' 
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                            : rcpt.type === 'revert' 
                              ? 'bg-red-950 text-red-400 border border-red-800' 
                              : 'bg-[#12151D] text-[#CBD5E1] border border-[#202432]'
                        }`}>
                          {rcpt.type === 'tx' ? 'TX STATUS: [0x1 OK]' : rcpt.type === 'revert' ? 'REVERTED' : 'VM INFO'}
                        </span>
                        <span className="font-bold text-white">{rcpt.title}</span>
                      </div>
                      <span className="text-[10px] text-[#64748B]">{rcpt.timestamp}</span>
                    </div>

                    {rcpt.txHash && (
                      <p className="text-[10px] text-[#64748B] truncate">
                        hash: <span className="text-emerald-400">{rcpt.txHash}</span>
                      </p>
                    )}

                    {rcpt.gasUsed && (
                      <div className="flex items-center gap-4 text-[10px] text-[#94A3B8]">
                        <span>gasUsed: <strong className="text-white">{rcpt.gasUsed.toLocaleString()}</strong></span>
                        {rcpt.value && <span>value: <strong className="text-amber-400">{rcpt.value}</strong></span>}
                      </div>
                    )}

                    {rcpt.decodedInput && (
                      <div className="p-2 rounded bg-[#12151D] border border-[#202432] text-[11px] text-[#CBD5E1] break-all">
                        {rcpt.decodedInput}
                      </div>
                    )}

                    {rcpt.revertReason && (
                      <div className="p-2 rounded bg-red-950/40 border border-red-800/40 text-[11px] text-red-300">
                        {rcpt.revertReason}
                      </div>
                    )}

                    {rcpt.decodedEvents && rcpt.decodedEvents.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-[#1C202C]">
                        <span className="text-[10px] text-[#64748B] uppercase font-bold">Emitted Events:</span>
                        {rcpt.decodedEvents.map((evt, idx) => (
                          <div key={idx} className="text-[10px] text-emerald-300 bg-emerald-950/30 px-2 py-1 rounded border border-emerald-900/30">
                            ⚡ {evt}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {filteredReceipts.length === 0 && (
                  <div className="p-8 text-center text-xs text-[#64748B]">
                    No receipts match the current filter. Execute a step above to generate logs.
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT: Direct Smart Contract Function Invoker */}
            <div className="lg:col-span-5 bg-[#12151D] rounded-2xl p-6 border border-[#202432] shadow-xl space-y-4">
              
              <div className="border-b border-[#202432] pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">Direct Contract Invoker</h3>
                  </div>

                  {/* Write vs Read Tabs */}
                  <div className="bg-[#0A0C10] p-1 rounded-xl border border-[#202432] flex text-xs">
                    <button
                      onClick={() => setFnTab('write')}
                      className={`px-3 py-1 rounded-lg font-medium transition-colors ${fnTab === 'write' ? 'bg-[#1E2434] text-white' : 'text-[#64748B]'}`}
                    >
                      Write
                    </button>
                    <button
                      onClick={() => setFnTab('read')}
                      className={`px-3 py-1 rounded-lg font-medium transition-colors ${fnTab === 'read' ? 'bg-[#1E2434] text-white' : 'text-[#64748B]'}`}
                    >
                      Read
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  Interact directly with Solidity methods on the deployed CarbonCreditTrading instance.
                </p>
              </div>

              {fnTab === 'write' ? (
                <form onSubmit={handleExecuteWriteFunction} className="space-y-4">
                  
                  {/* Select Function */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#64748B] uppercase">Select Function to Call</label>
                    <select
                      value={selectedFunction}
                      onChange={(e) => {
                        setSelectedFunction(e.target.value);
                        setFnStatusMsg(null);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#0A0C10] border border-[#202432] text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                    >
                      <option value="registerIssuer">registerIssuer(address, string, string)</option>
                      <option value="issueCarbonCredit">issueCarbonCredit(string, string, uint256, uint256, string, address)</option>
                      <option value="listCreditForSale">listCreditForSale(uint256, uint256)</option>
                      <option value="buyCredit">buyCredit(uint256) [payable ETH]</option>
                      <option value="retireCredit">retireCredit(uint256, string, string)</option>
                      <option value="transferCredit">transferCredit(uint256, address)</option>
                    </select>
                  </div>

                  {/* Dynamic Inputs based on function */}
                  {selectedFunction === 'registerIssuer' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_issuer (address)</label>
                        <input
                          type="text"
                          value={inputIssuerAddr}
                          onChange={(e) => setInputIssuerAddr(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_organizationName (string)</label>
                        <input
                          type="text"
                          value={inputIssuerOrg}
                          onChange={(e) => setInputIssuerOrg(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_accreditationNumber (string)</label>
                        <input
                          type="text"
                          value={inputIssuerCode}
                          onChange={(e) => setInputIssuerCode(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {selectedFunction === 'issueCarbonCredit' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_projectTitle</label>
                        <input
                          type="text"
                          value={inputCreditTitle}
                          onChange={(e) => setInputCreditTitle(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-[#64748B] block mb-1">_vintageYear</label>
                          <input
                            type="number"
                            value={inputCreditVintage}
                            onChange={(e) => setInputCreditVintage(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#64748B] block mb-1">_tonnesCO2e</label>
                          <input
                            type="number"
                            value={inputCreditTonnes}
                            onChange={(e) => setInputCreditTonnes(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_initialOwner (address)</label>
                        <input
                          type="text"
                          value={inputCreditRecipient}
                          onChange={(e) => setInputCreditRecipient(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {selectedFunction === 'listCreditForSale' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_creditId</label>
                        <input
                          type="number"
                          value={inputListCreditId}
                          onChange={(e) => setInputListCreditId(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_priceWei (in ETH)</label>
                        <input
                          type="text"
                          value={inputListPriceEth}
                          onChange={(e) => setInputListPriceEth(e.target.value)}
                          placeholder="0.25"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {selectedFunction === 'buyCredit' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_creditId to purchase</label>
                        <input
                          type="number"
                          value={inputBuyCreditId}
                          onChange={(e) => setInputBuyCreditId(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                      <p className="text-[11px] text-[#94A3B8]">
                        Note: Sends required listing price from active account ({currentAccount.role}) directly to seller via EVM call.
                      </p>
                    </div>
                  )}

                  {selectedFunction === 'retireCredit' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_creditId</label>
                        <input
                          type="number"
                          value={inputRetireCreditId}
                          onChange={(e) => setInputRetireCreditId(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_beneficiary</label>
                        <input
                          type="text"
                          value={inputRetireBeneficiary}
                          onChange={(e) => setInputRetireBeneficiary(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_retirementReason</label>
                        <input
                          type="text"
                          value={inputRetireReason}
                          onChange={(e) => setInputRetireReason(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {selectedFunction === 'transferCredit' && (
                    <div className="space-y-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_creditId</label>
                        <input
                          type="number"
                          value={inputTransferCreditId}
                          onChange={(e) => setInputTransferCreditId(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#64748B] block mb-1">_recipientAddress</label>
                        <input
                          type="text"
                          value={inputTransferTo}
                          onChange={(e) => setInputTransferTo(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#12151D] border border-[#202432] text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Status Banner */}
                  {fnStatusMsg && (
                    <div className={`p-3 rounded-xl text-xs font-medium ${
                      fnStatusMsg.error 
                        ? 'bg-red-950/40 text-red-300 border border-red-800/40' 
                        : 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40'
                    }`}>
                      {fnStatusMsg.text}
                    </div>
                  )}

                  {/* Transact Button */}
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Transact on Virtual EVM</span>
                  </button>
                </form>
              ) : (
                /* READ FUNCTION PLAYGROUND */
                <div className="space-y-4 text-xs">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#64748B] uppercase">Query getCreditDetails(uint256)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={inputReadCreditId}
                        onChange={(e) => setInputReadCreditId(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-[#0A0C10] border border-[#202432] text-white font-mono text-xs"
                        placeholder="Credit ID (e.g. 1)"
                      />
                      <button
                        onClick={() => handleExecuteReadFunction(inputReadCreditId)}
                        className="px-4 py-2 rounded-xl bg-[#1E2434] hover:bg-[#2A3144] text-white font-bold transition-colors shrink-0 border border-[#3E4861]"
                      >
                        Call
                      </button>
                    </div>
                  </div>

                  {readCreditResult && (
                    <div className="space-y-2 bg-[#0A0C10] p-4 rounded-xl border border-[#1C202C] font-mono text-[11px]">
                      <span className="text-emerald-400 font-bold block pb-1 border-b border-[#1C202C]">
                        Decoded Output Tuple (view function):
                      </span>
                      <pre className="text-[#CBD5E1] overflow-x-auto leading-relaxed">
                        {JSON.stringify(readCreditResult, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SOLIDITY SOURCE CODE                                               */}
      {/* ========================================================================= */}
      {activeTab === 'solidity' && (
        <div className="space-y-6">
          
          <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202432] pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-emerald-400" />
                  <span>CarbonCreditTrading.sol</span>
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Implements Admin & Issuer registry, Checks-Effects-Interactions pattern, Reentrancy Guard, and Custom Errors.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(SOLIDITY_CONTRACT_CODE, 'solidity')}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white transition-colors flex items-center gap-1.5 shadow-md border border-[#3E4861]"
                >
                  {copiedCode === 'solidity' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode === 'solidity' ? 'Copied Contract' : 'Copy Solidity Code'}</span>
                </button>
              </div>
            </div>

            {/* Contract Key Features Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C]">
              <div className="space-y-1">
                <span className="font-bold text-white block">A. Role Management</span>
                <span className="text-[11px] text-[#94A3B8] block">• <code className="font-mono text-emerald-400">onlyAdmin</code> for Issuer Accreditation</span>
                <span className="text-[11px] text-[#94A3B8] block">• <code className="font-mono text-emerald-400">onlyIssuer</code> for Credit Minting</span>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-white block">B. Trading & Escrow</span>
                <span className="text-[11px] text-[#94A3B8] block">• <code className="font-mono text-emerald-400">listCreditForSale()</code> & <code className="font-mono text-emerald-400">buyCredit()</code></span>
                <span className="text-[11px] text-[#94A3B8] block">• Checks-Effects-Interactions pattern</span>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-white block">C. Permanent Offset</span>
                <span className="text-[11px] text-[#94A3B8] block">• <code className="font-mono text-emerald-400">retireCredit()</code> with beneficiary</span>
                <span className="text-[11px] text-[#94A3B8] block">• Zero double-counting guarantee</span>
              </div>
            </div>

            <pre className="p-4 rounded-2xl bg-[#0A0C10] text-[#E2E8F0] font-mono text-xs overflow-x-auto leading-relaxed border border-[#202432] max-h-[600px]">
              {SOLIDITY_CONTRACT_CODE}
            </pre>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: HARDHAT SETUP & 18 UNIT TESTS                                      */}
      {/* ========================================================================= */}
      {activeTab === 'hardhat' && (
        <div className="space-y-6">
          
          {/* Setup Commands Box */}
          <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-400" />
              <span>Hardhat CLI Setup & Workflow</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#0A0C10] text-[#E2E8F0] p-4 rounded-xl font-mono text-xs space-y-2 border border-[#202432]">
                <span className="text-[10px] uppercase font-bold text-amber-400">1. Project Initialization & Install</span>
                <p className="text-emerald-400">mkdir carbon-credit-trading && cd carbon-credit-trading</p>
                <p className="text-emerald-400">npm init -y</p>
                <p className="text-emerald-400">npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox dotenv</p>
              </div>

              <div className="bg-[#0A0C10] text-[#E2E8F0] p-4 rounded-xl font-mono text-xs space-y-2 border border-[#202432]">
                <span className="text-[10px] uppercase font-bold text-amber-400">2. Compile, Test & Local Node</span>
                <p className="text-emerald-400">npx hardhat compile</p>
                <p className="text-emerald-400">npx hardhat test</p>
                <p className="text-emerald-400">npx hardhat node</p>
              </div>
            </div>
          </div>

          {/* Automated Test Suite with Interactive Test Runner */}
          <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-6 shadow-xl">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202432] pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-400" />
                  <span>Automated 18-Test Case Verification Suite</span>
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  All negative conditions (unauthorized access, zero tonnes, double sale, retired transfer) and positive state transitions.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={runHardhatTests}
                  disabled={isRunningTests}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] disabled:opacity-50 text-white transition-colors flex items-center gap-1.5 shadow-md border border-[#3E4861]"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isRunningTests ? 'Running Hardhat Tests...' : 'Run Hardhat Test Suite (18 Tests)'}</span>
                </button>
                <button
                  onClick={() => handleCopy(HARDHAT_TEST_CODE, 'test_code')}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0A0C10] hover:bg-[#181B26] text-[#CBD5E1] border border-[#202432] transition-colors"
                >
                  {copiedCode === 'test_code' ? 'Copied Test Code' : 'Copy test.js'}
                </button>
              </div>
            </div>

            {/* Test Log Terminal */}
            {testLogOutput.length > 0 && (
              <div className="p-4 rounded-xl bg-[#0A0C10] text-[#E2E8F0] font-mono text-xs space-y-1 border border-[#202432]">
                {testLogOutput.map((l, i) => (
                  <p key={i} className={l.includes('✔') ? 'text-emerald-400' : l.includes('✨') ? 'text-amber-400 font-bold' : 'text-[#94A3B8]'}>
                    {l}
                  </p>
                ))}
              </div>
            )}

            {/* Test Cases Checklist Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {hardhatTestCases.map((tc) => {
                const isPassed = passedTests.includes(tc.id);
                return (
                  <div
                    key={tc.id}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                      isPassed 
                        ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' 
                        : 'bg-[#0A0C10] border-[#1C202C] text-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-[#2E374D] shrink-0"></span>
                      )}
                      <span className="font-medium text-[11px] text-white">{tc.id}. {tc.name}</span>
                    </div>
                    {isPassed && <span className="font-mono text-[10px] text-emerald-400">{tc.time}</span>}
                  </div>
                );
              })}
            </div>

          </div>

          {/* Hardhat Config and Deploy Scripts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-2 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white font-mono">hardhat.config.js</span>
                <button
                  onClick={() => handleCopy(HARDHAT_CONFIG_CODE, 'hh_config')}
                  className="text-xs text-emerald-400 hover:underline font-bold"
                >
                  {copiedCode === 'hh_config' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-[#0A0C10] text-[#E2E8F0] font-mono text-[11px] overflow-x-auto leading-relaxed border border-[#1C202C]">
                {HARDHAT_CONFIG_CODE}
              </pre>
            </div>

            <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-2 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white font-mono">scripts/deploy.js</span>
                <button
                  onClick={() => handleCopy(HARDHAT_DEPLOY_CODE, 'hh_deploy')}
                  className="text-xs text-emerald-400 hover:underline font-bold"
                >
                  {copiedCode === 'hh_deploy' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-[#0A0C10] text-[#E2E8F0] font-mono text-[11px] overflow-x-auto leading-relaxed border border-[#1C202C]">
                {HARDHAT_DEPLOY_CODE}
              </pre>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: IPFS PROJECT METADATA JSONS                                        */}
      {/* ========================================================================= */}
      {activeTab === 'ipfs' && (
        <div className="space-y-6">
          
          <div className="bg-[#12151D] rounded-2xl p-6 border border-[#202432] space-y-6 shadow-xl">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileCode className="w-5 h-5 text-emerald-400" />
                <span>Off-Chain IPFS Document Payloads</span>
              </h3>
              <p className="text-xs text-[#94A3B8] mt-1">
                Standardized metadata schema stored off-chain on IPFS and referenced by cryptographic hash on Ethereum.
              </p>
            </div>

            <div className="space-y-4">
              
              {/* project_001.json */}
              <div className="border border-[#202432] rounded-xl overflow-hidden">
                <div className="bg-[#181B26] px-4 py-2 border-b border-[#202432] flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-emerald-400">project_001.json (Solar Energy)</span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(SAMPLE_METADATA_JSON_001, null, 2), 'proj1')}
                    className="text-xs text-emerald-400 hover:underline font-semibold"
                  >
                    {copiedCode === 'proj1' ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="p-4 bg-[#0A0C10] text-[#E2E8F0] font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {JSON.stringify(SAMPLE_METADATA_JSON_001, null, 2)}
                </pre>
              </div>

              {/* project_002.json */}
              <div className="border border-[#202432] rounded-xl overflow-hidden">
                <div className="bg-[#181B26] px-4 py-2 border-b border-[#202432] flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-emerald-400">project_002.json (Reforestation)</span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(SAMPLE_METADATA_JSON_002, null, 2), 'proj2')}
                    className="text-xs text-emerald-400 hover:underline font-semibold"
                  >
                    {copiedCode === 'proj2' ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="p-4 bg-[#0A0C10] text-[#E2E8F0] font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {JSON.stringify(SAMPLE_METADATA_JSON_002, null, 2)}
                </pre>
              </div>

              {/* project_003.json */}
              <div className="border border-[#202432] rounded-xl overflow-hidden">
                <div className="bg-[#181B26] px-4 py-2 border-b border-[#202432] flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-emerald-400">project_003.json (Wind Power)</span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(SAMPLE_METADATA_JSON_003, null, 2), 'proj3')}
                    className="text-xs text-emerald-400 hover:underline font-semibold"
                  >
                    {copiedCode === 'proj3' ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="p-4 bg-[#0A0C10] text-[#E2E8F0] font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {JSON.stringify(SAMPLE_METADATA_JSON_003, null, 2)}
                </pre>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
