import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  ShieldCheck, 
  Coins, 
  Layers, 
  FileCheck2, 
  BarChart3, 
  Code2, 
  Flame, 
  Globe2, 
  CheckCircle2, 
  AlertTriangle, 
  PlusCircle, 
  ArrowUpRight, 
  ExternalLink, 
  Activity, 
  UserCheck, 
  UserX, 
  Copy, 
  Check, 
  RefreshCw,
  Cpu,
  Lock,
  Search,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { 
    credits, 
    issuers, 
    events, 
    transactions, 
    blockNumber, 
    currentAccount, 
    allAccounts,
    switchAccount,
    registerIssuer,
    deauthorizeIssuer,
    contractAddress
  } = useWeb3();

  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [newIssuerAddr, setNewIssuerAddr] = useState('');
  const [newOrgName, setNewOrgName] = useState('');
  const [newAccreditation, setNewAccreditation] = useState('');
  const [regStatus, setRegStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [issuerSearchTerm, setIssuerSearchTerm] = useState('');

  const isAdmin = currentAccount.role === 'Admin';

  // Metrics calculations
  const totalCreditsCount = credits.length;
  const totalTonnesIssued = credits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const activeCredits = credits.filter(c => c.status === 'ACTIVE');
  const activeTonnes = activeCredits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const listedCredits = credits.filter(c => c.status === 'LISTED');
  const listedTonnes = listedCredits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const retiredCredits = credits.filter(c => c.status === 'RETIRED');
  const retiredTonnes = retiredCredits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const activeIssuersCount = issuers.filter(i => i.isActive).length;
  const totalMarketVolumeEth = listedCredits.reduce((sum, c) => sum + parseFloat(c.listingPriceEth || '0'), 0);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(id);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegStatus(null);
    const res = await registerIssuer(newIssuerAddr, newOrgName, newAccreditation);
    if (res.success) {
      setRegStatus({ success: true, message: res.message });
      setNewIssuerAddr('');
      setNewOrgName('');
      setNewAccreditation('');
      confetti({ particleCount: 40, spread: 50 });
      setTimeout(() => {
        setShowRegisterModal(false);
        setRegStatus(null);
      }, 1800);
    } else {
      setRegStatus({ success: false, message: res.message });
    }
  };

  const filteredIssuers = issuers.filter(i => 
    i.organization.toLowerCase().includes(issuerSearchTerm.toLowerCase()) ||
    i.accreditationNumber.toLowerCase().includes(issuerSearchTerm.toLowerCase()) ||
    i.address.toLowerCase().includes(issuerSearchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Academic Simulation Disclaimer Banner */}
      <div id="academic-disclaimer-banner" className="p-4 sm:p-5 rounded-2xl bg-[#12151D] border border-amber-500/30 text-[#E2E8F0] shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-white uppercase tracking-wider text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Academic Simulation Notice
              </span>
              <span className="text-[#94A3B8] font-mono text-[11px]">Hardhat EVM Local Cancun 1337 • Solidity ^0.8.20</span>
            </div>
            <p className="text-[#CBD5E1] leading-relaxed">
              <strong>Academic Simulation Disclaimer:</strong> This platform is a blockchain prototype developed for educational purposes. 
              All carbon-credit projects, verification records, wallet balances, marketplace transactions and retirement certificates are simulated. 
              They do not represent officially verified or legally recognized carbon credits.
            </p>
            <p className="text-[#94A3B8] text-[11px] leading-relaxed">
              <em>MRV Educational Note:</em> While on-chain token state ensures mathematical immutability and prevents double-spending, 
              real-world carbon market integrity fundamentally relies on off-chain physical Measurement, Reporting, and Verification (MRV) standards.
            </p>
          </div>
        </div>
      </div>

      {/* Protocol Overview Hero Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#12151D] via-[#181C26] to-[#0E1118] border border-[#222838] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Carbon Governance Protocol</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              CARBONCHAIN Protocol Dashboard
            </h1>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Decentralized ecosystem for issuance, trade settlement, and irreversible retirement of tokenized carbon offsets 
              governed by smart contracts with role-based access control.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('issue_credits')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-900/30"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Issue New Credit</span>
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1E2330] hover:bg-[#283042] text-white border border-[#30384D] transition-all"
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Browse Market</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Total Issued */}
        <div className="p-5 rounded-2xl bg-[#12151D] border border-[#202432] shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Total CO2e Minted</span>
            <div className="w-8 h-8 rounded-lg bg-[#1C212D] flex items-center justify-center text-emerald-400">
              <Globe2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white">{totalTonnesIssued} <span className="text-sm font-normal text-[#94A3B8]">tCO2e</span></div>
            <p className="text-[11px] text-[#94A3B8] mt-1">{totalCreditsCount} Simulated Tokenized Batches</p>
          </div>
        </div>

        {/* Active Supply */}
        <div className="p-5 rounded-2xl bg-[#12151D] border border-[#202432] shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Active Supply</span>
            <div className="w-8 h-8 rounded-lg bg-[#1C212D] flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white">{activeTonnes} <span className="text-sm font-normal text-[#94A3B8]">tCO2e</span></div>
            <p className="text-[11px] text-cyan-400 mt-1">{activeCredits.length} Active in Wallets</p>
          </div>
        </div>

        {/* Listed on Market */}
        <div className="p-5 rounded-2xl bg-[#12151D] border border-[#202432] shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Listed on Market</span>
            <div className="w-8 h-8 rounded-lg bg-[#1C212D] flex items-center justify-center text-amber-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white">{listedTonnes} <span className="text-sm font-normal text-[#94A3B8]">tCO2e</span></div>
            <p className="text-[11px] text-amber-300 mt-1">{listedCredits.length} Listings ({totalMarketVolumeEth.toFixed(2)} ETH)</p>
          </div>
        </div>

        {/* Permanently Retired */}
        <div className="p-5 rounded-2xl bg-[#12151D] border border-[#202432] shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Retired Offsets</span>
            <div className="w-8 h-8 rounded-lg bg-[#1C212D] flex items-center justify-center text-purple-400">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white">{retiredTonnes} <span className="text-sm font-normal text-[#94A3B8]">tCO2e</span></div>
            <p className="text-[11px] text-purple-300 mt-1">{retiredCredits.length} Burned with Proof</p>
          </div>
        </div>

      </div>

      {/* Issuer Management Table Section */}
      <div className="rounded-3xl bg-[#12151D] border border-[#202432] p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">Accredited Verifiers & Registry Directory</h2>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Authorized entities granted on-chain permission by contract Admin (<span className="font-mono text-white">0x5B38...ddC4</span>) to mint credits.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search verifiers..."
                value={issuerSearchTerm}
                onChange={(e) => setIssuerSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl bg-[#0A0C10] border border-[#282F40] text-white placeholder-[#64748B] focus:outline-hidden focus:border-emerald-500 w-48 sm:w-60"
              />
            </div>
            {isAdmin && (
              <button
                onClick={() => setShowRegisterModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-sm"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Authorize Verifier</span>
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#202432] bg-[#0A0C10]/60">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181C26] text-[#94A3B8] font-bold uppercase text-[10px] tracking-wider border-b border-[#202432]">
              <tr>
                <th className="py-3 px-4">Verifier Organization</th>
                <th className="py-3 px-4">Wallet Address</th>
                <th className="py-3 px-4">Accreditation #</th>
                <th className="py-3 px-4 text-center">Batches Minted</th>
                <th className="py-3 px-4 text-center">Total Tonnes</th>
                <th className="py-3 px-4 text-center">Registry Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C212D] text-[#CBD5E1]">
              {filteredIssuers.map((iss) => {
                const isSelected = iss.address.toLowerCase() === currentAccount.address.toLowerCase();
                return (
                  <tr key={iss.address} className="hover:bg-[#141822] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#202638] flex items-center justify-center font-bold text-xs text-emerald-400">
                          {iss.organization.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div>{iss.organization}</div>
                          <div className="text-[10px] text-[#94A3B8] font-normal">{iss.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#94A3B8]">
                      <div className="flex items-center gap-1.5">
                        <span>{iss.address.slice(0, 8)}...{iss.address.slice(-6)}</span>
                        <button
                          onClick={() => handleCopy(iss.address, iss.address)}
                          className="hover:text-white"
                          title="Copy address"
                        >
                          {copiedAddress === iss.address ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-400 text-[11px]">
                      {iss.accreditationNumber}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-white">
                      {iss.creditsIssuedCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                      {iss.totalTonnesIssued} tCO2e
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {iss.isActive ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          Active & Authorized
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                          Revoked
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => switchAccount(iss.address)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                          isSelected
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'bg-[#1E2330] hover:bg-[#283042] text-[#CBD5E1]'
                        }`}
                      >
                        {isSelected ? 'Active Actor' : 'Impersonate'}
                      </button>
                      {isAdmin && iss.isActive && (
                        <button
                          onClick={() => deauthorizeIssuer(iss.address)}
                          className="px-2 py-1 rounded-lg text-[11px] text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-colors"
                          title="Revoke issuer authorization"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Navigation / Feature Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Marketplace */}
        <div 
          onClick={() => setActiveTab('marketplace')}
          className="p-6 rounded-3xl bg-[#12151D] border border-[#202432] hover:border-emerald-500/50 transition-all cursor-pointer group shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Coins className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-emerald-400 transition-colors" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
            Carbon Marketplace
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Browse verified listings, filter by project methodology, country, and vintage, and execute atomic test ETH purchases.
          </p>
        </div>

        {/* Retirement Registry */}
        <div 
          onClick={() => setActiveTab('retirement')}
          className="p-6 rounded-3xl bg-[#12151D] border border-[#202432] hover:border-emerald-500/50 transition-all cursor-pointer group shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-emerald-400 transition-colors" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
            Retirement Proof Registry
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Verify burned offset certificates, inspect cryptographic SHA-256 hashes, and download corporate ESG compliance proofs.
          </p>
        </div>

        {/* Hardhat Test Suite */}
        <div 
          onClick={() => setActiveTab('tests')}
          className="p-6 rounded-3xl bg-[#12151D] border border-[#202432] hover:border-emerald-500/50 transition-all cursor-pointer group shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Code2 className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-emerald-400 transition-colors" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
            Hardhat Automated Tests
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Run 23+ automated test cases covering reentrancy protection, zero-address checks, role modifiers, and event emission.
          </p>
        </div>

      </div>

      {/* Authorize Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-[#12151D] border border-[#282F40] rounded-3xl p-6 max-w-md w-full text-white shadow-2xl space-y-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-[#202432] pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Authorize New Carbon Verifier</h3>
              </div>
              <button onClick={() => setShowRegisterModal(false)} className="text-[#94A3B8] hover:text-white text-lg">×</button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[#CBD5E1] font-semibold">Verifier Ethereum Address (0x...)</label>
                <input
                  type="text"
                  required
                  placeholder="0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2"
                  value={newIssuerAddr}
                  onChange={(e) => setNewIssuerAddr(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0C10] border border-[#282F40] font-mono text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[#CBD5E1] font-semibold">Auditing Organization Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Veritas Climate Standard Bureau"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0C10] border border-[#282F40] text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[#CBD5E1] font-semibold">Accreditation Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ACCR-VCS-2026-99"
                  value={newAccreditation}
                  onChange={(e) => setNewAccreditation(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0A0C10] border border-[#282F40] font-mono text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              {regStatus && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  regStatus.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}>
                  {regStatus.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{regStatus.message}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#202432]">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#181C26] hover:bg-[#202432] text-[#CBD5E1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/30"
                >
                  Confirm Authorization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
