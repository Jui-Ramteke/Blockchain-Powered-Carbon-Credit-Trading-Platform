import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CarbonCredit } from '../types/carbon';
import { 
  X, 
  Tag, 
  Send, 
  Flame, 
  FileText, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Sparkles,
  ShieldCheck,
  Globe2,
  TreePine,
  Sun,
  Wind,
  Layers,
  Clock,
  Coins,
  History,
  Activity,
  Zap,
  Download,
  Building2,
  Lock,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CreditDetailsModalProps {
  credit: CarbonCredit | null;
  onClose: () => void;
  onOpenCertificate?: (credit: CarbonCredit) => void;
  onViewExplorer?: (txHash?: string) => void;
}

export const CreditDetailsModal: React.FC<CreditDetailsModalProps> = ({
  credit,
  onClose,
  onOpenCertificate,
  onViewExplorer
}) => {
  const { 
    currentAccount, 
    allAccounts,
    listCreditForSale, 
    cancelListing, 
    buyCredit, 
    transferCredit, 
    retireCredit, 
    events,
    contractAddress,
    openCertificateModal
  } = useWeb3();

  const [activeTab, setActiveTab] = useState<'overview' | 'metadata' | 'ownership' | 'marketplace' | 'provenance' | 'retirement' | 'events'>('overview');
  
  // Local Action Form States
  const [listPrice, setListPrice] = useState('1.50');
  const [transferRecipient, setTransferRecipient] = useState('');
  const [retireBeneficiary, setRetireBeneficiary] = useState(currentAccount.name || 'SustainCorp Ltd');
  const [retireReason, setRetireReason] = useState('Voluntary Corporate GHG Emissions Offset FY2026');
  
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!credit) return null;

  const isOwner = credit.owner.toLowerCase() === currentAccount.address.toLowerCase();
  const isAdmin = currentAccount.role === 'Admin';
  const isListed = credit.status === 'LISTED';
  const isRetired = credit.status === 'RETIRED';

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleList = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    const res = await listCreditForSale(credit.id, listPrice);
    setActionLoading(false);
    if (res.success) {
      confetti({ particleCount: 40, spread: 60 });
      setActionSuccess('Credit successfully listed on the marketplace!');
    } else {
      setActionError(res.message);
    }
  };

  const handleCancelListing = async () => {
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    const res = await cancelListing(credit.id);
    setActionLoading(false);
    if (res.success) {
      setActionSuccess('Listing cancelled. Credit returned to ACTIVE status.');
    } else {
      setActionError(res.message);
    }
  };

  const handleBuy = async () => {
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    const res = await buyCredit(credit.id);
    setActionLoading(false);
    if (res.success) {
      confetti({ particleCount: 60, spread: 70 });
      setActionSuccess(`Successfully purchased ${credit.tokenId} for ${credit.listingPriceEth} ETH!`);
    } else {
      setActionError(res.message);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    const res = await transferCredit(credit.id, transferRecipient);
    setActionLoading(false);
    if (res.success) {
      confetti({ particleCount: 40, spread: 50 });
      setActionSuccess(`Ownership successfully transferred to ${transferRecipient}!`);
    } else {
      setActionError(res.message);
    }
  };

  const handleRetire = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    const res = await retireCredit(credit.id, retireBeneficiary, retireReason);
    setActionLoading(false);
    if (res.success) {
      confetti({ particleCount: 80, spread: 90 });
      setActionSuccess('Carbon credit permanently retired and burned on-chain!');
    } else {
      setActionError(res.message);
    }
  };

  const metadataJson = JSON.stringify({
    tokenId: credit.tokenId,
    projectTitle: credit.projectTitle,
    projectType: credit.projectType,
    country: credit.country,
    location: credit.location,
    vintageYear: credit.vintageYear,
    tonnesCO2e: credit.tonnesCO2e,
    issuer: credit.issuer,
    owner: credit.owner,
    status: credit.status,
    methodology: credit.metadata?.methodology || credit.methodology,
    verifierOrganization: credit.metadata?.verifierOrganization || 'GreenCert Verification Ltd',
    verificationStandard: credit.metadata?.registryStandard || 'ISO 14064-2 Verified Protocol',
    projectDescription: credit.metadata?.projectDescription || 'Renewable carbon displacement project.',
    coordinates: credit.metadata?.coordinates || '26.9124° N, 70.9023° E',
    ipfsDocumentHash: credit.ipfsMetadataHash,
    contractAddress: contractAddress,
    sdgGoals: credit.metadata?.sdgGoals || [7, 13]
  }, null, 2);

  const downloadJson = () => {
    const blob = new Blob([metadataJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${credit.tokenId}_metadata.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter events matching this token
  const tokenEvents = events.filter(
    e => e.params.creditId === credit.id || (e.message && e.message.includes(credit.tokenId))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        id="credit-details-modal"
        className="bg-[#11141D] border border-[#262F44] rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden text-slate-200 flex flex-col max-h-[92vh] animate-scaleUp"
      >
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#171C28] via-[#141824] to-[#0F121B] px-6 py-4 border-b border-[#242D40] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#202738] border border-[#313E5C] flex items-center justify-center text-emerald-400 font-mono font-bold text-sm">
              #{credit.id}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  {credit.projectTitle}
                </h3>
                <span className="font-mono text-xs text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/60">
                  {credit.tokenId}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {credit.projectType} • {credit.country} • Vintage {credit.vintageYear} • {credit.tonnesCO2e} tCO2e
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono uppercase border ${
              credit.status === 'RETIRED'
                ? 'bg-purple-950/60 border-purple-800/60 text-purple-300'
                : credit.status === 'LISTED'
                ? 'bg-amber-950/60 border-amber-800/60 text-amber-300'
                : 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300'
            }`}>
              ● {credit.status === 'RETIRED' ? 'PERMANENTLY RETIRED' : credit.status}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#202738] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-[#20273A] bg-[#0C0F16] overflow-x-auto custom-scrollbar shrink-0">
          {[
            { id: 'overview', label: 'Overview', icon: Globe2 },
            { id: 'metadata', label: 'Metadata / IPFS', icon: FileText },
            { id: 'ownership', label: 'Ownership & Transfer', icon: Layers },
            { id: 'marketplace', label: 'Marketplace', icon: Tag },
            { id: 'provenance', label: 'Provenance Timeline', icon: Clock },
            { id: 'retirement', label: 'Retirement & Certificate', icon: Flame },
            { id: 'events', label: `Events (${tokenEvents.length})`, icon: Activity },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setActionError('');
                  setActionSuccess('');
                }}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${
                  isActive
                    ? 'bg-[#151A26] text-white border-emerald-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-[#121622]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          
          {/* Notifications / Alerts */}
          {actionError && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-300 flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {actionSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-start gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Stat Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Quantity</span>
                  <span className="text-base font-black font-mono text-emerald-400">{credit.tonnesCO2e} tCO2e</span>
                </div>
                <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Vintage Year</span>
                  <span className="text-base font-black font-mono text-white">{credit.vintageYear}</span>
                </div>
                <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Project Type</span>
                  <span className="text-xs font-bold text-slate-200">{credit.projectType}</span>
                </div>
                <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Country & Location</span>
                  <span className="text-xs font-bold text-slate-200">{credit.country}</span>
                </div>
              </div>

              {/* Description & Verification */}
              <div className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <TreePine className="w-4 h-4 text-emerald-400" />
                  <span>Project Overview & Environmental Additionality</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {credit.metadata?.projectDescription || 
                    `This project implements verified carbon emission reduction interventions adhering to ISO 14064-2 protocols. Quantified mitigation of ${credit.tonnesCO2e} metric tonnes of carbon dioxide equivalent verified through accredited remote sensing and telemetry.`}
                </p>
                <div className="pt-2 border-t border-[#1D2536] flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span>Methodology: <strong className="text-slate-200">{credit.metadata?.methodology || credit.methodology}</strong></span>
                  <span>Coordinates: <strong className="text-slate-200">{credit.metadata?.coordinates || 'N/A'}</strong></span>
                  <span>Standard: <strong className="text-slate-200">{credit.metadata?.registryStandard || 'ISO 14064-2'}</strong></span>
                </div>
              </div>

              {/* Key Parties */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#0E121B] p-4 rounded-xl border border-[#20293D] space-y-1">
                  <span className="text-slate-400 font-medium">Authorized Issuer / Verifier</span>
                  <div className="font-mono text-xs text-emerald-300 truncate bg-[#141824] p-2 rounded-lg border border-[#263148]">
                    {credit.issuer}
                  </div>
                </div>
                <div className="bg-[#0E121B] p-4 rounded-xl border border-[#20293D] space-y-1">
                  <span className="text-slate-400 font-medium">Current Token Holder</span>
                  <div className="font-mono text-xs text-white truncate bg-[#141824] p-2 rounded-lg border border-[#263148]">
                    {credit.owner} {isOwner && '(You)'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: METADATA / IPFS */}
          {activeTab === 'metadata' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block">
                    Decentralized IPFS Storage Proof
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono">
                    CID: {credit.ipfsMetadataHash}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(metadataJson, 'json')}
                    className="px-3 py-1.5 rounded-xl bg-[#1A2234] hover:bg-[#25304A] text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-[#2E3B56]"
                  >
                    {copiedField === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'json' ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                  <button
                    onClick={downloadJson}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-emerald-500/40"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download JSON</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080A0F] border border-[#1C2334] overflow-x-auto">
                <pre className="font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre">
                  {metadataJson}
                </pre>
              </div>

              <div className="p-3 bg-[#0E121B] rounded-xl border border-[#1F273B] text-[11px] text-slate-400 flex items-center justify-between">
                <span>SIMULATED IPFS METADATA • SHA-256 HASH VERIFIED ON-CHAIN</span>
                <span className="text-emerald-400 font-mono">Status: INTEGRITY OK</span>
              </div>
            </div>
          )}

          {/* TAB 3: OWNERSHIP & TRANSFER */}
          {activeTab === 'ownership' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>On-Chain Ownership Status</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#141824] rounded-xl border border-[#263148]">
                    <span className="text-[10px] text-slate-400 uppercase block mb-0.5">Current Owner</span>
                    <span className="font-mono text-white break-all">{credit.owner}</span>
                  </div>
                  <div className="p-3 bg-[#141824] rounded-xl border border-[#263148]">
                    <span className="text-[10px] text-slate-400 uppercase block mb-0.5">Your Account Address</span>
                    <span className="font-mono text-slate-300 break-all">{currentAccount.address}</span>
                  </div>
                </div>
              </div>

              {/* Direct Transfer Module if Owner & Not Retired & Not Listed */}
              {isOwner && !isRetired && !isListed && (
                <form onSubmit={handleTransfer} className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Send className="w-4 h-4 text-cyan-400" />
                      <span>Peer-to-Peer Ownership Transfer</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Directly transfer this carbon asset to another Ethereum address.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Recipient Address (0x...)
                    </label>
                    <input
                      type="text"
                      value={transferRecipient}
                      onChange={(e) => setTransferRecipient(e.target.value)}
                      placeholder="0x..."
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C12] border border-[#28324A] text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Quick Select Sandbox Wallets */}
                  <div>
                    <span className="text-[11px] text-slate-400 font-semibold block mb-1.5">Quick Select Test Wallets:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {allAccounts
                        .filter(a => a.address.toLowerCase() !== currentAccount.address.toLowerCase())
                        .map(acc => (
                          <button
                            key={acc.address}
                            type="button"
                            onClick={() => setTransferRecipient(acc.address)}
                            className="p-2.5 rounded-xl text-left bg-[#131824] hover:bg-[#1A2132] border border-[#242E46] transition-colors text-xs"
                          >
                            <span className="font-bold text-white block">{acc.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">{acc.address.slice(0, 14)}...</span>
                          </button>
                        ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{actionLoading ? 'Transferring on EVM...' : 'Confirm Transfer'}</span>
                  </button>
                </form>
              )}

              {isListed && (
                <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/50 text-xs text-amber-300">
                  ⚠️ Direct transfer is locked because this credit is currently listed on the marketplace. Cancel the listing first in the Marketplace tab to enable P2P transfer.
                </div>
              )}

              {isRetired && (
                <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-800/50 text-xs text-purple-300">
                  🔒 This carbon credit is permanently retired and burned on-chain. It cannot be transferred.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MARKETPLACE */}
          {activeTab === 'marketplace' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Tag className="w-4 h-4 text-amber-400" />
                    <span>Marketplace Status</span>
                  </h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                    isListed ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {isListed ? 'ACTIVE LISTING' : 'NOT LISTED'}
                  </span>
                </div>

                {isListed ? (
                  <div className="p-4 bg-[#141824] rounded-xl border border-[#28354E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-slate-400 block">Current Listing Price</span>
                      <span className="text-xl font-black font-mono text-emerald-400">{credit.listingPriceEth} ETH</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        ~${(parseFloat(credit.listingPriceEth || '0') * 2800 / credit.tonnesCO2e).toFixed(2)} USD per tCO2e
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isOwner && (
                        <button
                          onClick={handleBuy}
                          disabled={actionLoading}
                          className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-colors flex items-center gap-2"
                        >
                          <Coins className="w-4 h-4" />
                          <span>{actionLoading ? 'Purchasing...' : `Buy for ${credit.listingPriceEth} ETH`}</span>
                        </button>
                      )}

                      {(isOwner || isAdmin) && (
                        <button
                          onClick={handleCancelListing}
                          disabled={actionLoading}
                          className="px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 font-bold text-xs transition-colors"
                        >
                          Cancel Listing
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-slate-400">
                      This credit is not currently listed for sale on the decentralized orderbook.
                    </p>
                  </div>
                )}
              </div>

              {/* List for Sale Form if Owner and not listed & not retired */}
              {isOwner && !isListed && !isRetired && (
                <form onSubmit={handleList} className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-400" />
                    <span>List Credit on Marketplace</span>
                  </h4>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Listing Price (in ETH)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={listPrice}
                        onChange={(e) => setListPrice(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C12] border border-[#28324A] text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs font-bold text-emerald-400 font-mono">ETH</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Tag className="w-4 h-4" />
                    <span>{actionLoading ? 'Creating Listing on EVM...' : 'Confirm Marketplace Listing'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 5: PROVENANCE TIMELINE */}
          {activeTab === 'provenance' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span>Full Lifecycle Provenance & Audit Trail</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Chronological verification of every mint, transfer, listing, and retirement event.
                  </p>
                </div>
              </div>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#263148]">
                {credit.provenanceHistory?.map((record, rIdx) => (
                  <div key={record.id || rIdx} className="relative group">
                    {/* Timeline Node Dot */}
                    <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-[#11141D] border-2 border-emerald-400 flex items-center justify-center shadow-md">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>

                    {/* Timeline Card */}
                    <div className="bg-[#0E121B] p-4 rounded-xl border border-[#20293D] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">{record.stageLabel}</span>
                          <span className="text-[11px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                            {record.eventName}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-400">
                          Block #{record.blockNumber}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {record.notes}
                      </p>

                      <div className="pt-2 border-t border-[#1C2436] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span>Tx Hash:</span>
                          <span className="text-slate-200 truncate max-w-[160px] sm:max-w-[240px]" title={record.txHash}>
                            {record.txHash}
                          </span>
                        </div>

                        {onViewExplorer && (
                          <button
                            onClick={() => {
                              onClose();
                              onViewExplorer(record.txHash);
                            }}
                            className="px-2 py-1 rounded bg-[#182030] hover:bg-[#222C42] text-emerald-300 flex items-center gap-1 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Verify On Blockchain</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: RETIREMENT & CERTIFICATE */}
          {activeTab === 'retirement' && (
            <div className="space-y-6 animate-fadeIn">
              {isRetired ? (
                <div className="bg-purple-950/20 border border-purple-800/40 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2.5">
                      <Flame className="w-6 h-6 text-purple-400" />
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                          Cryptographic Retirement Certificate Inscribed
                        </h4>
                        <p className="text-xs text-purple-300">
                          Permanently retired and burned on EVM.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (onOpenCertificate) onOpenCertificate(credit);
                        else openCertificateModal(credit);
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Open Official Certificate</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-[#0F0B17] rounded-xl border border-purple-900/30">
                      <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Beneficiary Entity</span>
                      <span className="font-bold text-white text-sm">{credit.retirementBeneficiary}</span>
                    </div>
                    <div className="p-3 bg-[#0F0B17] rounded-xl border border-purple-900/30">
                      <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Offset Purpose</span>
                      <span className="text-slate-300">{credit.retirementReason}</span>
                    </div>
                    <div className="p-3 bg-[#0F0B17] rounded-xl border border-purple-900/30 sm:col-span-2">
                      <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Certificate Hash</span>
                      <span className="font-mono text-purple-300 break-all">{credit.certificateHash}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {isOwner && !isListed ? (
                    <form onSubmit={handleRetire} className="bg-[#0E121B] p-5 rounded-2xl border border-[#20293D] space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                          <Flame className="w-4 h-4 text-purple-400" />
                          <span>Permanently Burn & Inscribe Retirement Certificate</span>
                        </h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Retiring this credit irreversibly burns it to prevent double-claiming and generates an on-chain retirement certificate.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Beneficiary Entity Name (Organization or Individual)
                        </label>
                        <input
                          type="text"
                          value={retireBeneficiary}
                          onChange={(e) => setRetireBeneficiary(e.target.value)}
                          required
                          placeholder="e.g. SustainCorp Ltd / Climate Neutrality 2026"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C12] border border-[#28324A] text-white text-xs focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Retirement Purpose / ESG Claim
                        </label>
                        <textarea
                          rows={2}
                          value={retireReason}
                          onChange={(e) => setRetireReason(e.target.value)}
                          required
                          placeholder="e.g. Offsetting corporate travel and scope 1 emissions"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C12] border border-[#28324A] text-white text-xs focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-900/50 text-[11px] text-purple-300">
                        ⚠️ <strong>Warning:</strong> This action is permanent and cannot be undone on the blockchain ledger.
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
                      >
                        <Flame className="w-4 h-4" />
                        <span>{actionLoading ? 'Burning on EVM...' : 'Burn Asset & Mint Certificate'}</span>
                      </button>
                    </form>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#0E121B] border border-[#20293D] text-xs text-slate-400">
                      {isListed 
                        ? 'This credit is currently listed on the marketplace. Delist first before retiring.' 
                        : 'Only the current token holder can execute irreversible retirement on this asset.'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: BLOCKCHAIN EVENTS */}
          {activeTab === 'events' && (
            <div className="space-y-3 animate-fadeIn">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Raw Solidity Event Logs for Token {credit.tokenId}</span>
              </h4>

              {tokenEvents.length === 0 ? (
                <p className="text-xs text-slate-400 p-4 bg-[#0E121B] rounded-xl border border-[#20293D]">
                  No direct indexed events found for this specific identifier.
                </p>
              ) : (
                <div className="space-y-2">
                  {tokenEvents.map((evt) => (
                    <div key={evt.id} className="p-3.5 rounded-xl bg-[#0E121B] border border-[#20293D] text-xs font-mono space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-emerald-400">event {evt.eventName}</span>
                        <span className="text-slate-400">Block #{evt.blockNumber}</span>
                      </div>
                      <p className="text-slate-300 font-sans text-xs">{evt.message}</p>
                      <div className="text-[11px] text-slate-500 truncate">Tx: {evt.txHash}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#0B0E15] border-t border-[#20283A] flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span className="font-mono text-[11px]">Contract: {contractAddress.slice(0, 14)}...</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1E2536] hover:bg-[#283248] text-white font-semibold text-xs transition-colors"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );
};
