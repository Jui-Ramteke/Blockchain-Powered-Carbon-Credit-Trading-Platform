import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  Shield, 
  Coins, 
  Layers, 
  FileCheck2, 
  BarChart3, 
  Code2, 
  Wallet, 
  ChevronDown, 
  PlusCircle, 
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Sparkles,
  Search,
  ShieldAlert
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { 
    currentAccount, 
    allAccounts, 
    switchAccount, 
    blockNumber, 
    addFaucetFunds, 
    resetToInitialDemo,
    connectMetaMask,
    isMetaMaskConnected
  } = useWeb3();

  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);

  const handleFaucet = () => {
    addFaucetFunds(5.0);
    setFaucetSuccess(true);
    setTimeout(() => setFaucetSuccess(false), 2000);
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: Shield },
    { id: 'marketplace', label: 'Marketplace', icon: Coins },
    { id: 'issue_credits', label: 'Issue Credits', icon: PlusCircle },
    { id: 'portfolio', label: 'My Portfolio', icon: Layers },
    { id: 'retirement', label: 'Retirement Registry', icon: FileCheck2 },
    { id: 'verify', label: 'Verify Credit', icon: Search },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'security_lab', label: 'Security Lab', icon: ShieldAlert },
    { id: 'explorer', label: 'Explorer', icon: Activity },
    { id: 'tests', label: 'Hardhat Tests', icon: Code2 },
    { id: 'guide', label: '16-Step Guide', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#12151D] text-white shadow-xl border-b border-[#202432]">
      {/* Top Protocol Notice Banner */}
      <div className="bg-[#0A0C10] px-4 py-1.5 text-xs text-[#94A3B8] flex flex-wrap items-center justify-between border-b border-[#1C202C]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#1C202C] text-[#E2E8F0] border border-[#2E3547]">
            ACADEMIC BLOCKCHAIN SIMULATOR
          </span>
          <span className="hidden sm:inline text-[#94A3B8]">
            Carbon Credit Trading & Retirement Platform • Solidity 0.8.20 • Checks-Effects-Interactions
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#CBD5E1]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-mono">Block #{blockNumber.toLocaleString()}</span>
          </div>
          <span className="text-[#333B4F]">|</span>
          <button 
            onClick={resetToInitialDemo}
            title="Reset simulation to initial state"
            className="flex items-center gap-1 text-[#94A3B8] hover:text-white transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#242A3B] to-[#0E1017] border border-[#3A435C] flex items-center justify-center shadow-lg shadow-black/40">
              <span className="text-xl font-black text-emerald-400 tracking-tighter">CC</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white">CARBONCHAIN</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-[#1E2433] text-emerald-400 border border-[#2E374D]">EVM v2</span>
              </div>
              <p className="text-[11px] text-[#94A3B8] leading-tight">Decentralized Carbon Credit Trading Platform</p>
            </div>
          </div>

          {/* Navigation Items (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#0A0C10]/80 p-1.5 rounded-xl border border-[#202432]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#202432] text-white shadow-md font-semibold border border-[#384157]'
                      : 'text-[#94A3B8] hover:text-white hover:bg-[#181B26]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Web3 Wallet & Actor Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Faucet Button */}
            <button
              onClick={handleFaucet}
              title="Request 5.0 simulated ETH from faucet"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#181B26] hover:bg-[#202432] border border-[#2E3547] text-white transition-all shadow-sm"
            >
              {faucetSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">+5 ETH Added</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Faucet (+5 ETH)</span>
                  <span className="sm:hidden">+5 ETH</span>
                </>
              )}
            </button>

            {/* Account Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#181B26] text-white hover:bg-[#202432] transition-colors shadow-sm border border-[#2E3547]"
              >
                <div className="flex flex-col items-start text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span className="text-xs font-bold font-mono">
                      {currentAccount.address.slice(0, 6)}...{currentAccount.address.slice(-4)}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#2A3144] text-white font-medium border border-[#3E4861]">
                      {currentAccount.role}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[#94A3B8]">
                    {currentAccount.balanceEth.toFixed(2)} ETH
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
              </button>

              {/* Dropdown Menu */}
              {isAccountDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#12151D] text-white shadow-2xl border border-[#2E3547] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={() => setIsAccountDropdownOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-[#202432] bg-[#0A0C10]/60">
                    <p className="text-xs font-bold text-white uppercase tracking-wider">Simulated Web3 Actors</p>
                    <p className="text-[11px] text-[#94A3B8]">Switch wallet roles instantly to test role-based permissions:</p>
                  </div>

                  <div className="p-1 space-y-1">
                    {allAccounts.map((acc) => {
                      const isSelected = acc.address.toLowerCase() === currentAccount.address.toLowerCase();
                      return (
                        <button
                          key={acc.address}
                          onClick={() => switchAccount(acc.address)}
                          className={`w-full text-left p-2 rounded-xl flex items-start justify-between transition-colors ${
                            isSelected 
                              ? 'bg-[#202432] text-white border border-[#384157]' 
                              : 'hover:bg-[#181B26] text-[#CBD5E1]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-white'}`}>
                                {acc.label}
                              </span>
                            </div>
                            <p className="text-[11px] font-mono text-[#94A3B8]">
                              {acc.address.slice(0, 10)}...{acc.address.slice(-6)}
                            </p>
                            <p className="text-[10px] mt-0.5 text-[#64748B]">
                              {acc.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              {acc.balanceEth.toFixed(2)} ETH
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-1 pt-2 border-t border-[#202432] px-2">
                    <button
                      onClick={connectMetaMask}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[#181B26] hover:bg-[#202432] text-white border border-[#2E3547] transition-colors"
                    >
                      <Wallet className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isMetaMaskConnected ? 'MetaMask Injected' : 'Connect Real MetaMask Wallet'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-[#202432] scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap ${
                  isActive
                    ? 'bg-[#202432] text-white font-semibold border border-[#384157]'
                    : 'text-[#94A3B8] hover:bg-[#181B26]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
