import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  Search, 
  ShieldCheck, 
  CheckCircle2, 
  ExternalLink, 
  Copy, 
  Check, 
  FileCheck2, 
  Flame, 
  Clock, 
  Building2, 
  Globe, 
  Layers, 
  Database,
  ArrowRight,
  Sparkles,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { CarbonCredit } from '../types/carbon';

interface VerifyCreditProps {
  onOpenCreditDetails?: (creditId: number | string) => void;
  onOpenCertificate?: (credit: CarbonCredit) => void;
  onViewExplorer?: (txHash?: string) => void;
}

export const VerifyCredit: React.FC<VerifyCreditProps> = ({
  onOpenCreditDetails,
  onOpenCertificate,
  onViewExplorer,
}) => {
  const { credits, events, openCreditDetails, openCertificateModal, contractAddress } = useWeb3();
  const [searchQuery, setSearchQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [matchedCredit, setMatchedCredit] = useState<CarbonCredit | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleSearch = (queryOverride?: string) => {
    const query = (queryOverride !== undefined ? queryOverride : searchQuery).trim().toLowerCase();
    setSearched(true);

    if (!query) {
      setMatchedCredit(null);
      return;
    }

    const found = credits.find(c => {
      // Check tokenId (CC-2026-001)
      if (c.tokenId.toLowerCase() === query) return true;
      // Check numeric ID
      if (String(c.id) === query) return true;
      // Check Certificate Hash
      if (c.certificateHash && c.certificateHash.toLowerCase() === query) return true;
      // Check Metadata Hash / IPFS
      if (c.ipfsMetadataHash && c.ipfsMetadataHash.toLowerCase().includes(query)) return true;
      // Check Project Title match
      if (c.projectTitle && c.projectTitle.toLowerCase().includes(query)) return true;
      // Check if matches any provenance txHash
      if (c.provenanceHistory?.some(p => p.txHash.toLowerCase() === query)) return true;
      return false;
    });

    setMatchedCredit(found || null);
  };

  const copyToClipboard = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const quickSamples = [
    { label: 'CC-2026-001 (Listed Solar)', query: 'CC-2026-001' },
    { label: 'CC-2026-003 (Retired Amazon)', query: 'CC-2026-003' },
    { label: 'CC-2025-002 (Active Wind)', query: 'CC-2025-002' },
    { label: 'Certificate Hash Search', query: '0x7f9a8b1c4e2d3f0a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a' },
  ];

  return (
    <div id="verify-credit-portal" className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative rounded-2xl bg-gradient-to-br from-[#131722] via-[#10141D] to-[#0A0D14] border border-[#232B3E] p-6 sm:p-8 shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PUBLIC ON-CHAIN VERIFICATION ENGINE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Public Carbon Credit Verification Portal
          </h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Verify ownership, project verification metadata, provenance trading history, and irreversible retirement certificates 
            against the decentralized simulated blockchain ledger in real-time.
          </p>
        </div>

        {/* Search Bar Input */}
        <div className="mt-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter Credit Token ID (e.g. CC-2026-001), Certificate Hash, or Tx Hash..."
                className="w-full pl-12 pr-4 py-3.5 bg-[#0C0F17] border border-[#2B354C] rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
              />
            </div>
            <button
              onClick={() => handleSearch()}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Verify On-Chain</span>
            </button>
          </div>

          {/* Quick Demo Search Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Quick Verify:</span>
            {quickSamples.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSearchQuery(sample.query);
                  handleSearch(sample.query);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#181E2C] hover:bg-[#222A3E] border border-[#2B354C] text-slate-300 hover:text-white transition-colors font-mono text-[11px]"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Result Area */}
      {searched && !matchedCredit && (
        <div className="bg-[#12151E] border border-[#2A3146] rounded-2xl p-8 text-center max-w-xl mx-auto shadow-lg animate-fadeIn">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">No Matching On-Chain Asset Found</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Could not locate any tokenized carbon credit, transaction receipt, or retirement certificate matching <span className="font-mono text-amber-300">"{searchQuery}"</span>.
          </p>
          <div className="text-[11px] text-slate-500 bg-[#0C0F17] p-3 rounded-xl border border-[#1E2436] inline-block text-left">
            💡 <span className="font-semibold text-slate-400">Search Tips:</span> Use canonical identifiers like <code className="text-emerald-400">CC-2026-001</code>, numeric ID <code className="text-emerald-400">1</code>, or exact certificate hash <code className="text-emerald-400">0x7f9a...</code>
          </div>
        </div>
      )}

      {matchedCredit && (
        <div className="bg-[#12151F] border border-[#262F44] rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          
          {/* Status Header */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-[#141A28] to-[#121624] px-6 py-5 border-b border-[#263147] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    VERIFIED ON-CHAIN
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    EVM Standard ISO 14064-2 Compliant
                  </span>
                </div>
                <h2 className="text-xl font-black text-white tracking-tight mt-0.5">
                  {matchedCredit.projectTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono uppercase border ${
                matchedCredit.status === 'RETIRED'
                  ? 'bg-purple-950/60 border-purple-700/60 text-purple-300'
                  : matchedCredit.status === 'LISTED'
                  ? 'bg-amber-950/60 border-amber-700/60 text-amber-300'
                  : 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
              }`}>
                ● {matchedCredit.status === 'RETIRED' ? 'PERMANENTLY RETIRED' : matchedCredit.status}
              </span>

              <button
                onClick={() => {
                  if (onOpenCreditDetails) onOpenCreditDetails(matchedCredit.id);
                  else openCreditDetails(matchedCredit.id);
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#222B3E] hover:bg-[#2C374E] text-white border border-[#344260] transition-colors flex items-center gap-1.5"
              >
                <span>Full Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Main Grid Data */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Top Stat Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Credit Token ID</span>
                <span className="text-base font-black font-mono text-emerald-400">{matchedCredit.tokenId}</span>
              </div>
              <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Volume (CO2e)</span>
                <span className="text-base font-black font-mono text-white">{matchedCredit.tonnesCO2e} tCO2e</span>
              </div>
              <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Project Type</span>
                <span className="text-xs font-bold text-slate-200">{matchedCredit.projectType}</span>
              </div>
              <div className="bg-[#0A0D15] p-3.5 rounded-xl border border-[#1E2638]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Country & Vintage</span>
                <span className="text-xs font-bold text-slate-200">{matchedCredit.country} ({matchedCredit.vintageYear})</span>
              </div>
            </div>

            {/* Verification Detail Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Current Owner */}
              <div className="bg-[#0D1018] p-4 rounded-xl border border-[#20283A] space-y-1">
                <span className="text-xs text-slate-400 font-medium">Current Verified Token Holder</span>
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-white bg-[#141824] p-2.5 rounded-lg border border-[#27324B]">
                  <span className="truncate">{matchedCredit.owner}</span>
                  <button
                    onClick={() => copyToClipboard(matchedCredit.owner, 'owner')}
                    className="p-1 rounded bg-[#202738] hover:bg-[#2C364E] text-slate-300"
                    title="Copy Address"
                  >
                    {copiedField === 'owner' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Authorized Issuer */}
              <div className="bg-[#0D1018] p-4 rounded-xl border border-[#20283A] space-y-1">
                <span className="text-xs text-slate-400 font-medium">Authorized Verifier / Issuer</span>
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-white bg-[#141824] p-2.5 rounded-lg border border-[#27324B]">
                  <span className="truncate">{matchedCredit.issuer}</span>
                  <button
                    onClick={() => copyToClipboard(matchedCredit.issuer, 'issuer')}
                    className="p-1 rounded bg-[#202738] hover:bg-[#2C364E] text-slate-300"
                    title="Copy Address"
                  >
                    {copiedField === 'issuer' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* IPFS Metadata CID */}
              <div className="bg-[#0D1018] p-4 rounded-xl border border-[#20283A] space-y-1">
                <span className="text-xs text-slate-400 font-medium">Simulated IPFS Content Identifier (CID)</span>
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-emerald-300 bg-[#141824] p-2.5 rounded-lg border border-[#27324B]">
                  <span className="truncate">{matchedCredit.ipfsMetadataHash}</span>
                  <button
                    onClick={() => copyToClipboard(matchedCredit.ipfsMetadataHash, 'ipfs')}
                    className="p-1 rounded bg-[#202738] hover:bg-[#2C364E] text-slate-300"
                    title="Copy IPFS CID"
                  >
                    {copiedField === 'ipfs' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Methodology Standard */}
              <div className="bg-[#0D1018] p-4 rounded-xl border border-[#20283A] space-y-1">
                <span className="text-xs text-slate-400 font-medium">Audited Methodology Standard</span>
                <div className="text-xs text-slate-200 bg-[#141824] p-2.5 rounded-lg border border-[#27324B] truncate">
                  {matchedCredit.metadata?.methodology || matchedCredit.methodology || 'ACM0002 Renewable Grid Protocol'}
                </div>
              </div>

            </div>

            {/* Permanent Retirement Section if RETIRED */}
            {matchedCredit.status === 'RETIRED' && (
              <div className="bg-purple-950/20 border border-purple-800/40 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-purple-900/40 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Flame className="w-5 h-5 text-purple-400" />
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                        Immutable Retirement Proof & Offsetting Record
                      </h4>
                      <p className="text-[11px] text-purple-300">
                        Permanently burned on blockchain. Cannot be re-listed or transferred.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (onOpenCertificate) onOpenCertificate(matchedCredit);
                      else openCertificateModal(matchedCredit);
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>View Official Certificate</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-[#0E0B16] p-3 rounded-xl border border-purple-900/30">
                    <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Beneficiary Entity</span>
                    <span className="font-bold text-white">{matchedCredit.retirementBeneficiary || 'SustainCorp Climate Action'}</span>
                  </div>
                  <div className="bg-[#0E0B16] p-3 rounded-xl border border-purple-900/30">
                    <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Retirement Purpose</span>
                    <span className="font-medium text-slate-300">{matchedCredit.retirementReason || 'Voluntary Offset'}</span>
                  </div>
                  <div className="bg-[#0E0B16] p-3 rounded-xl border border-purple-900/30 sm:col-span-2 md:col-span-1">
                    <span className="text-[10px] text-purple-300 uppercase block mb-0.5">Certificate Hash</span>
                    <div className="flex items-center justify-between gap-1 font-mono text-[11px] text-purple-300">
                      <span className="truncate">{matchedCredit.certificateHash}</span>
                      <button
                        onClick={() => copyToClipboard(matchedCredit.certificateHash || '', 'cert')}
                        className="p-1 rounded bg-purple-900/40 text-purple-200"
                        title="Copy Hash"
                      >
                        {copiedField === 'cert' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Provenance Quick View */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <span>On-Chain Provenance Milestones ({matchedCredit.provenanceHistory?.length || 1} Events)</span>
                </h4>
              </div>

              <div className="space-y-2.5">
                {matchedCredit.provenanceHistory?.map((prov, pIdx) => (
                  <div 
                    key={prov.id || pIdx} 
                    className="p-3.5 rounded-xl bg-[#0D1017] border border-[#1E2638] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#182030] text-emerald-400 flex items-center justify-center font-bold text-xs border border-[#28354E]">
                        {pIdx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{prov.stageLabel}</span>
                          <span className="font-mono text-[11px] text-slate-400">Block #{prov.blockNumber}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{prov.notes}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center font-mono text-[11px]">
                      <span className="text-slate-500 truncate max-w-[120px] sm:max-w-[140px]">{prov.txHash}</span>
                      {onViewExplorer && (
                        <button
                          onClick={() => onViewExplorer(prov.txHash)}
                          className="px-2 py-1 rounded bg-[#1A2234] hover:bg-[#242F48] text-slate-300 hover:text-white transition-colors"
                          title="View in Explorer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer Action Bar */}
          <div className="px-6 py-4 bg-[#0A0D14] border-t border-[#1F273A] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 font-mono">
              Contract Address: <span className="text-slate-300">{contractAddress}</span>
            </span>

            <button
              onClick={() => {
                const summary = `CARBON CREDIT VERIFICATION PROOF\nToken ID: ${matchedCredit.tokenId}\nProject: ${matchedCredit.projectTitle}\nTonnes: ${matchedCredit.tonnesCO2e} tCO2e\nStatus: ${matchedCredit.status}\nOwner: ${matchedCredit.owner}\nIssuer: ${matchedCredit.issuer}\nMetadata CID: ${matchedCredit.ipfsMetadataHash}\nContract: ${contractAddress}`;
                copyToClipboard(summary, 'summary');
              }}
              className="px-4 py-2 rounded-xl bg-[#1A2234] hover:bg-[#25304A] border border-[#2D3B58] text-slate-200 font-semibold transition-colors flex items-center gap-1.5"
            >
              {copiedField === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedField === 'summary' ? 'Audit Summary Copied!' : 'Copy Audit Summary'}</span>
            </button>
          </div>

        </div>
      )}

      {/* Trust & Academic Notice */}
      <div className="p-4 rounded-xl bg-[#0F131C] border border-[#1E2536] flex items-start gap-3 text-xs text-slate-400">
        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-300">Decentralized Verification Guarantee: </span>
          The verification state rendered above is computed deterministically from cryptographic event logs and state variables 
          stored in the simulated EVM smart contract ledger.
        </div>
      </div>

    </div>
  );
};
