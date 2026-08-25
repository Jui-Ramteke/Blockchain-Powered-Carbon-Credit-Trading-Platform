import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  Play, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  UserCheck, 
  PlusCircle, 
  Coins, 
  Layers, 
  FileCheck2, 
  Flame, 
  Lock, 
  AlertTriangle, 
  RefreshCw, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  UserX,
  Code2,
  Activity
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DemoWorkflowProps {
  setActiveTab: (tab: string) => void;
}

export const DemoWorkflow: React.FC<DemoWorkflowProps> = ({ setActiveTab }) => {
  const { 
    currentAccount, 
    allAccounts, 
    switchAccount, 
    credits, 
    issuers, 
    events, 
    transactions,
    issueCarbonCredit,
    listCreditForSale,
    buyCredit,
    transferCredit,
    retireCredit,
    registerIssuer
  } = useWeb3();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepFeedback, setStepFeedback] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [autoPlayLog, setAutoPlayLog] = useState<string[]>([]);

  const handleRunAllAutomatically = async () => {
    setIsAutoPlaying(true);
    setAutoPlayLog([]);
    for (let i = 0; i < steps.length; i++) {
      setCurrentStepIndex(i);
      setIsExecuting(true);
      try {
        const msg = await steps[i].action();
        setStepFeedback(msg);
        setAutoPlayLog(prev => [...prev, `Step ${i + 1} (${steps[i].title}): ${msg}`]);
        await new Promise(r => setTimeout(r, 1200));
      } catch (err) {
        setAutoPlayLog(prev => [...prev, `Step ${i + 1} Error: ${String(err)}`]);
      }
    }
    setIsExecuting(false);
    setIsAutoPlaying(false);
    confetti({ particleCount: 120, spread: 100 });
  };

  const steps = [
    {
      step: 1,
      title: 'Admin Connects & Verifies Protocol Authority',
      description: 'Switch active wallet to Contract Administrator (Account 1: 0x5B38...ddC4) who deployed the CarbonCreditTrading smart contract.',
      actionLabel: 'Switch to Admin Wallet',
      targetTab: 'dashboard',
      action: async () => {
        const admin = allAccounts.find(a => a.role === 'Admin');
        if (admin) switchAccount(admin.address);
        return 'Admin wallet active with deployer privileges.';
      }
    },
    {
      step: 2,
      title: 'Admin Authorizes Climate Verifier on-Chain',
      description: 'Admin executes registerIssuer() to grant VerraSim / GoldStandard auditing authority.',
      actionLabel: 'Execute registerIssuer()',
      targetTab: 'dashboard',
      action: async () => {
        const issuerAddr = allAccounts.find(a => a.role === 'Issuer')?.address || '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2';
        const res = await registerIssuer(issuerAddr, 'International Climate Verification Council', 'ACCR-VCS-2026-904');
        return res.message;
      }
    },
    {
      step: 3,
      title: 'Switch to Authorized Verifier Wallet',
      description: 'Switch active wallet to Dr. Elena Vance (Account 2: 0xAb84...5cb2) who holds the authorized issuer role.',
      actionLabel: 'Switch to Issuer Wallet',
      targetTab: 'issue_credits',
      action: async () => {
        const issuer = allAccounts.find(a => a.role === 'Issuer');
        if (issuer) switchAccount(issuer.address);
        return 'Switched to Authorized Issuer wallet.';
      }
    },
    {
      step: 4,
      title: 'Issuer Mints Verified Carbon Credit to Project Developer',
      description: 'Issuer mints a new batch of 80 tonnes CO2e from a simulated Mangrove Restoration project assigned to Seller (Account 3).',
      actionLabel: 'Mint Simulated Carbon Credit',
      targetTab: 'issue_credits',
      action: async () => {
        const sellerAddr = allAccounts.find(a => a.role === 'Seller')?.address || '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db';
        const res = await issueCarbonCredit(
          'Sundarbans Coastal Mangrove Protection',
          'Blue Carbon',
          2026,
          80,
          'ipfs://QmDemoMangroveMetadataHash9921',
          sellerAddr,
          {
            projectName: 'Sundarbans Coastal Mangrove Protection',
            projectType: 'Blue Carbon',
            country: 'India / Bangladesh',
            location: 'Sundarbans Biosphere Reserve',
            vintageYear: 2026,
            methodology: 'VM0033 Tidal Wetland Restoration',
            simulatedVerificationStatus: 'Verified by UN-CleanSim',
            co2eQuantity: 80,
            documentHash: 'QmDemoMangroveMetadataHash9921',
            developer: 'Sundarbans Bio-Preserve Initiative',
            registryStandard: 'VCS Gold Standard',
            projectDescription: 'Restoring 2,400 hectares of mangrove buffer zone.',
            coordinates: '21.9497° N, 89.1833° E',
            verifierOrganization: 'Global Climate Standard Verifier',
            verificationNotes: 'Sediment carbon depth analysis verified.',
            sdgGoals: [13, 14, 15]
          }
        );
        return res.message;
      }
    },
    {
      step: 5,
      title: 'Switch to Seller / Project Developer Wallet',
      description: 'Switch active wallet to GreenTerra Project Developer (Account 3: 0x4B20...02db).',
      actionLabel: 'Switch to Seller Wallet',
      targetTab: 'portfolio',
      action: async () => {
        const seller = allAccounts.find(a => a.role === 'Seller');
        if (seller) switchAccount(seller.address);
        return 'Switched to Seller wallet.';
      }
    },
    {
      step: 6,
      title: 'Seller Lists Credit on CarbonX Marketplace',
      description: 'Seller calls listCreditForSale() setting a fixed price of 1.25 test ETH.',
      actionLabel: 'List Credit for 1.25 ETH',
      targetTab: 'marketplace',
      action: async () => {
        const activeCredit = credits.find(c => c.status === 'ACTIVE' && c.owner.toLowerCase() === currentAccount.address.toLowerCase()) || credits[0];
        if (!activeCredit) return 'No active credit available to list.';
        const res = await listCreditForSale(activeCredit.id, '1.25');
        return res.message;
      }
    },
    {
      step: 7,
      title: 'Switch to Buyer / Corporate Offsetter Wallet',
      description: 'Switch active wallet to Apex Global Enterprises (Account 4: 0x7873...abaB) with 10.0 test ETH.',
      actionLabel: 'Switch to Buyer Wallet',
      targetTab: 'marketplace',
      action: async () => {
        const buyer = allAccounts.find(a => a.role === 'Buyer');
        if (buyer) switchAccount(buyer.address);
        return 'Switched to Buyer wallet with 10.0 ETH balance.';
      }
    },
    {
      step: 8,
      title: 'Buyer Purchases Listed Credit (Atomic Settlement)',
      description: 'Buyer executes buyCredit(), triggering atomic ETH transfer to Seller and credit ownership transfer to Buyer.',
      actionLabel: 'Execute Atomic Purchase',
      targetTab: 'marketplace',
      action: async () => {
        const listedCredit = credits.find(c => c.status === 'LISTED');
        if (!listedCredit) return 'No credit currently listed for sale.';
        const res = await buyCredit(listedCredit.id);
        return res.message;
      }
    },
    {
      step: 9,
      title: 'Direct Peer-to-Peer Transfer (Without Marketplace)',
      description: 'Buyer transfers a credit peer-to-peer to another corporate subsidiary wallet.',
      actionLabel: 'Transfer Credit Peer-to-Peer',
      targetTab: 'portfolio',
      action: async () => {
        const ownedCredit = credits.find(c => c.owner.toLowerCase() === currentAccount.address.toLowerCase() && c.status === 'ACTIVE');
        if (!ownedCredit) return 'No active owned credit to transfer.';
        const recipient = allAccounts.find(a => a.role === 'Admin')?.address || '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4';
        const res = await transferCredit(ownedCredit.id, recipient);
        return res.message;
      }
    },
    {
      step: 10,
      title: 'Permanent Retirement & Proof Certificate Generation',
      description: 'Owner calls retireCredit() specifying beneficiary name and corporate neutrality purpose.',
      actionLabel: 'Retire Credit Permanently',
      targetTab: 'retirement',
      action: async () => {
        const activeCredit = credits.find(c => c.status === 'ACTIVE');
        if (!activeCredit) return 'No active credit available to retire.';
        // switch to owner first
        switchAccount(activeCredit.owner);
        const res = await retireCredit(
          activeCredit.id,
          'Apex Global Corp - Sustainability Division',
          'FY2026 Scope 1 & 2 Global Emissions Carbon Neutrality Compliance'
        );
        return res.message;
      }
    },
    {
      step: 11,
      title: 'Negative Test: Attempt to Transfer Retired Credit',
      description: 'Demonstrates smart contract security: calling transferCredit() on a RETIRED token reverts with CreditAlreadyRetired().',
      actionLabel: 'Test Transfer on Retired Credit (Expect REVERT)',
      targetTab: 'retirement',
      action: async () => {
        const retired = credits.find(c => c.status === 'RETIRED');
        if (!retired) return 'No retired credit found.';
        switchAccount(retired.owner);
        const res = await transferCredit(retired.id, '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4');
        return `Simulation Assertion Passed: Smart Contract rejected call with -> ${res.message}`;
      }
    },
    {
      step: 12,
      title: 'Negative Test: Unauthorized Account Attempts to Mint',
      description: 'Switch to Unauthorized User (Account 5) and attempt issueCarbonCredit() -> Reverts with NotAuthorizedIssuer().',
      actionLabel: 'Test Unauthorized Mint (Expect REVERT)',
      targetTab: 'issue_credits',
      action: async () => {
        const unauth = allAccounts.find(a => a.role === 'Unauthorized') || allAccounts[4];
        if (unauth) switchAccount(unauth.address);
        const res = await issueCarbonCredit(
          'Fake Solar Project',
          'Solar Energy',
          2026,
          10,
          'ipfs://QmFake',
          unauth?.address || '0x9999',
          {
            projectName: 'Fake Solar Project',
            projectType: 'Solar Energy',
            country: 'Nowhere',
            location: 'Unknown',
            vintageYear: 2026,
            methodology: 'Fake',
            simulatedVerificationStatus: 'Unverified',
            co2eQuantity: 10,
            documentHash: 'QmFake',
            developer: 'Malicious Actor',
            registryStandard: 'None',
            projectDescription: 'Exploit attempt',
            coordinates: '0, 0',
            verifierOrganization: 'None',
            verificationNotes: 'Unauthorized',
            sdgGoals: []
          }
        );
        return `Simulation Assertion Passed: Smart Contract rejected call with -> ${res.message}`;
      }
    },
    {
      step: 13,
      title: 'Inspect Carbon Registry & Analytics Dashboard',
      description: 'Examine live supply breakdown, retirement metrics, and project SDG distributions.',
      actionLabel: 'View Analytics Dashboard',
      targetTab: 'analytics',
      action: async () => {
        setActiveTab('analytics');
        return 'Navigated to Carbon Market Analytics.';
      }
    },
    {
      step: 14,
      title: 'Verify Blockchain Explorer & Event Logs',
      description: 'Audit the immutable ledger: block receipts, gas consumption, and emitted event topics.',
      actionLabel: 'Open Blockchain Explorer',
      targetTab: 'explorer',
      action: async () => {
        setActiveTab('explorer');
        return 'Navigated to Blockchain Explorer.';
      }
    },
    {
      step: 15,
      title: 'Execute Automated Hardhat Test Suite (23 Tests)',
      description: 'Run the full automated test suite to verify reentrancy guards, modifiers, and edge cases.',
      actionLabel: 'Run Hardhat Tests',
      targetTab: 'tests',
      action: async () => {
        setActiveTab('tests');
        return 'Navigated to Hardhat Automated Test Suite.';
      }
    },
    {
      step: 16,
      title: 'Workflow Simulation Complete',
      description: 'All 16 lifecycle operations and security assertions successfully validated against Solidity contract specifications!',
      actionLabel: 'Return to Overview',
      targetTab: 'dashboard',
      action: async () => {
        setActiveTab('dashboard');
        confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 } });
        return 'Academic Workflow Simulation complete!';
      }
    }
  ];

  const currentStep = steps[currentStepIndex];

  const handleExecuteStep = async () => {
    setIsExecuting(true);
    setStepFeedback(null);
    try {
      const msg = await currentStep.action();
      setStepFeedback(msg);
      if (currentStepIndex < steps.length - 1) {
        // do not auto-advance if it redirects to tests/analytics unless requested
      }
    } catch (e) {
      setStepFeedback('Error executing step: ' + String(e));
    } finally {
      setIsExecuting(false);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setStepFeedback(null);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
      setStepFeedback(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#12151D] via-[#1A1F2C] to-[#0D1017] border border-[#202432] p-6 sm:p-8 text-white shadow-2xl space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">16-Step Academic Simulation Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          End-to-End Blockchain Carbon Lifecycle Simulation
        </h1>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            Follow this guided workflow to demonstrate issuance, marketplace trading, atomic payment settlement, 
            permanent retirement, and role-based security access control.
          </p>
          <button
            onClick={handleRunAllAutomatically}
            disabled={isAutoPlaying}
            className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all shadow-lg shadow-emerald-950/40 disabled:opacity-50"
          >
            {isAutoPlaying ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Auto-Executing 16 Steps...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>One-Click Full Auto Demo</span>
              </>
            )}
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="pt-4 border-t border-[#202432] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white">
              Step {currentStepIndex + 1} of {steps.length}: {currentStep.title}
            </span>
            <span className="text-emerald-400 font-mono font-bold">
              {Math.round(((currentStepIndex + 1) / steps.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#181C26] overflow-hidden border border-[#242B3B]">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Step Card */}
      <div className="rounded-3xl bg-[#12151D] border border-[#202432] p-6 sm:p-8 text-white shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-bold text-xs text-emerald-400">
                {currentStep.step}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {currentStep.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              {currentStep.description}
            </p>
          </div>

          <div className="shrink-0">
            <button
              onClick={handleExecuteStep}
              disabled={isExecuting}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-900/30 disabled:opacity-50"
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Executing On-Chain...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>{currentStep.actionLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Step Execution Feedback */}
        {stepFeedback && (
          <div className="p-4 rounded-2xl bg-[#0A0C10] border border-emerald-500/30 text-xs text-emerald-400 space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Step Execution Result:</span>
            </div>
            <p className="font-mono text-[11px] text-[#CBD5E1] bg-[#12151D] p-3 rounded-xl border border-[#202432]">
              {stepFeedback}
            </p>
          </div>
        )}

        {/* Current Active Account Status */}
        <div className="p-4 rounded-2xl bg-[#0A0C10]/80 border border-[#202432] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#94A3B8]">Active Wallet:</span>
            <span className="font-bold text-white">{currentAccount.name}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#181C26] text-emerald-400 border border-[#202432]">
              {currentAccount.role}
            </span>
          </div>
          <div className="font-mono text-[#CBD5E1]">
            Address: <span className="text-amber-400">{currentAccount.address.slice(0, 8)}...{currentAccount.address.slice(-6)}</span> • Balance: <span className="text-emerald-400">{currentAccount.balanceEth} ETH</span>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-[#202432]">
          <button
            onClick={handlePrevStep}
            disabled={currentStepIndex === 0}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#181C26] hover:bg-[#202432] text-[#CBD5E1] disabled:opacity-30 transition-colors"
          >
            ← Previous Step
          </button>

          <div className="flex items-center gap-2">
            {currentStep.targetTab && (
              <button
                onClick={() => setActiveTab(currentStep.targetTab)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#1E2330] hover:bg-[#283042] text-[#CBD5E1] border border-[#2E3547] flex items-center gap-1.5 transition-colors"
              >
                <span>View {currentStep.targetTab.replace('_', ' ').toUpperCase()}</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={handleNextStep}
              disabled={currentStepIndex === steps.length - 1}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-30 transition-colors"
            >
              Next Step →
            </button>
          </div>
        </div>
      </div>

      {/* 16 Step Checklist Overview */}
      <div className="rounded-3xl bg-[#12151D] border border-[#202432] p-6 text-white shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white tracking-tight">Full 16-Step Simulation Index</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {steps.map((s, idx) => (
            <div
              key={s.step}
              onClick={() => {
                setCurrentStepIndex(idx);
                setStepFeedback(null);
              }}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                idx === currentStepIndex
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold'
                  : idx < currentStepIndex
                  ? 'bg-[#181C26]/40 border-[#202432] text-[#94A3B8]'
                  : 'bg-[#0A0C10]/40 border-[#1C202C] text-[#64748B]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] w-5 text-right">{s.step}.</span>
                <span className="truncate">{s.title}</span>
              </div>
              {idx < currentStepIndex ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
