import React, { useState } from 'react';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Marketplace } from './components/Marketplace';
import { IssuerDashboard } from './components/IssuerDashboard';
import { Portfolio } from './components/Portfolio';
import { RetirementPage } from './components/RetirementPage';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { BlockchainExplorer } from './components/BlockchainExplorer';
import { HardhatTests } from './components/HardhatTests';
import { DemoWorkflow } from './components/DemoWorkflow';
import { ContractStudio } from './components/ContractStudio';
import { VerifyCredit } from './components/VerifyCredit';
import { SecurityLab } from './components/SecurityLab';
import { CreditDetailsModal } from './components/CreditDetailsModal';
import { TransactionReceiptModal } from './components/TransactionReceiptModal';
import { 
  ShieldCheck, 
  Coins, 
  Layers, 
  FileCheck2, 
  BarChart3, 
  Code2, 
  Leaf, 
  Globe2,
  ExternalLink,
  Info,
  CheckCircle2,
  Activity,
  Sparkles
} from 'lucide-react';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const { 
    currentAccount, 
    allAccounts, 
    switchAccount, 
    contractAddress,
    selectedCreditForDetails,
    closeCreditDetails,
    closeReceiptModal,
    openCertificateModal
  } = useWeb3();

  return (
    <div className="min-h-screen bg-[#0C0E14] text-[#F1F5F9] flex flex-col justify-between selection:bg-[#2A3144] selection:text-white">
      
      <div>
        {/* Navigation Bar */}
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Main View */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all duration-200">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'marketplace' && <Marketplace />}
          {activeTab === 'issuer' && <IssuerDashboard />}
          {activeTab === 'issue_credits' && <IssuerDashboard />}
          {activeTab === 'portfolio' && <Portfolio />}
          {activeTab === 'retirement' && (
            <RetirementPage 
              onViewExplorer={() => setActiveTab('explorer')}
            />
          )}
          {activeTab === 'verify' && (
            <VerifyCredit 
              onOpenCertificate={(credit) => openCertificateModal(credit)}
              onViewExplorer={() => setActiveTab('explorer')}
            />
          )}
          {activeTab === 'analytics' && <AnalyticsDashboard />}
          {activeTab === 'security_lab' && <SecurityLab />}
          {activeTab === 'explorer' && <BlockchainExplorer />}
          {activeTab === 'tests' && <HardhatTests />}
          {activeTab === 'contract_studio' && <ContractStudio />}
          {activeTab === 'guide' && <DemoWorkflow setActiveTab={setActiveTab} />}
        </main>
      </div>

      {/* Global Modals */}
      {selectedCreditForDetails && (
        <CreditDetailsModal
          credit={selectedCreditForDetails}
          onClose={closeCreditDetails}
          onOpenCertificate={(credit) => openCertificateModal(credit)}
          onViewExplorer={() => {
            closeCreditDetails();
            setActiveTab('explorer');
          }}
        />
      )}

      <TransactionReceiptModal
        onViewExplorer={() => {
          closeReceiptModal();
          setActiveTab('explorer');
        }}
      />

      {/* Footer */}
      <footer className="bg-[#0A0C10] text-[#94A3B8] border-t border-[#1E2330] mt-16 pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Brand & Purpose */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#242A3B] to-[#0E1017] flex items-center justify-center border border-[#3A435C] shadow-md">
                  <span className="font-bold text-sm text-emerald-400">CC</span>
                </div>
                <span className="text-base font-bold text-white tracking-tight">CARBONCHAIN Protocol</span>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                An industry-oriented blockchain project designed for smart contract education, carbon market transparency, 
                and decentralized offset verification on Ethereum.
              </p>
              <div className="p-3 rounded-xl bg-[#12151D] border border-[#202432] text-[11px] text-[#CBD5E1]">
                <strong className="text-white">Academic Project Notice: </strong>
                All carbon credit assets, verifications, and wallets are simulated for educational demonstration.
                No claim of legally recognized carbon registration is made.
              </div>
            </div>

            {/* Quick Navigation Links */}
            <div className="md:col-span-3 space-y-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">Platform Modules</span>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition-colors">
                    Overview Dashboard
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('marketplace')} className="hover:text-white transition-colors">
                    Decentralized Marketplace
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('issue_credits')} className="hover:text-white transition-colors">
                    Issuer & Registry Governance
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('portfolio')} className="hover:text-white transition-colors">
                    Credit Owner Portfolio
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('retirement')} className="hover:text-white transition-colors">
                    Proof-of-Retirement Registry
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('explorer')} className="hover:text-white transition-colors">
                    Blockchain Explorer & Events
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('tests')} className="hover:text-white transition-colors">
                    Hardhat Automated Tests
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab('guide')} className="hover:text-white transition-colors">
                    16-Step Simulation Guide
                  </button>
                </li>
              </ul>
            </div>

            {/* Smart Contract Technical Info */}
            <div className="md:col-span-4 space-y-2 text-xs">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">Smart Contract Specifications</span>
              <div className="bg-[#12151D] p-3 rounded-xl border border-[#202432] space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Solidity Pragma:</span>
                  <span className="text-white font-bold">^0.8.20</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">EVM Target:</span>
                  <span className="text-white">Cancun / Merge (ChainId 1337)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Pattern:</span>
                  <span className="text-emerald-400">Checks-Effects-Interactions</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Security:</span>
                  <span className="text-emerald-400">ReentrancyGuard, Custom Errors</span>
                </div>
                <div className="flex justify-between truncate">
                  <span className="text-[#94A3B8]">Contract:</span>
                  <span className="text-amber-400 truncate ml-2">{contractAddress}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom copyright */}
          <div className="border-t border-[#1E2330] pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#94A3B8] gap-2">
            <span>© 2026 CARBONCHAIN • Blockchain Carbon Credit Platform • Academic Simulation</span>
            <div className="flex items-center gap-4">
              <span>Solidity ^0.8.20</span>
              <span>Hardhat</span>
              <span>Ethers.js v6</span>
              <span>React 19</span>
              <span>Tailwind CSS</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <Web3Provider>
      <MainAppContent />
    </Web3Provider>
  );
}
