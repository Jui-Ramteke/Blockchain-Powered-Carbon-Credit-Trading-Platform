import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CarbonCredit } from '../types/carbon';
import { 
  FileCheck2, 
  Flame, 
  Search, 
  Download, 
  Printer, 
  ShieldCheck, 
  CheckCircle2, 
  QrCode, 
  Share2, 
  Award,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Globe2,
  Layers,
  Clock,
  Filter,
  X,
  FileCode,
  TreePine
} from 'lucide-react';

interface RetirementPageProps {
  onOpenCreditDetails?: (creditId: number | string) => void;
  onViewExplorer?: (txHash?: string) => void;
}

export const RetirementPage: React.FC<RetirementPageProps> = ({
  onOpenCreditDetails,
  onViewExplorer,
}) => {
  const { credits, contractAddress, openCreditDetails, selectedCertificateCredit, closeCertificateModal } = useWeb3();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProjectType, setFilterProjectType] = useState('All');
  const [filterCountry, setFilterCountry] = useState('All');
  const [filterVintage, setFilterVintage] = useState('All');
  
  const [activeCertificate, setActiveCertificate] = useState<CarbonCredit | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  // Synced with global state if openCertificateModal was triggered
  const currentViewingCert = activeCertificate || selectedCertificateCredit;

  const retiredCredits = credits.filter(c => c.status === 'RETIRED');

  // KPI calculations
  const totalRetiredCredits = retiredCredits.length;
  const totalRetiredCO2e = retiredCredits.reduce((acc, c) => acc + c.tonnesCO2e, 0);
  const uniqueBeneficiaries = new Set(retiredCredits.map(c => c.retirementBeneficiary).filter(Boolean)).size;
  const latestRetiredCredit = retiredCredits.length > 0
    ? [...retiredCredits].sort((a, b) => (b.retirementTimestamp || 0) - (a.retirementTimestamp || 0))[0]
    : null;

  // Filter lists
  const projectTypes = ['All', ...Array.from(new Set(retiredCredits.map(c => c.projectType)))];
  const countries = ['All', ...Array.from(new Set(retiredCredits.map(c => c.country || 'Global')))];
  const vintages = ['All', ...Array.from(new Set(retiredCredits.map(c => String(c.vintageYear))))];

  const filteredRetired = retiredCredits.filter(c => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      (c.projectTitle || '').toLowerCase().includes(term) ||
      c.tokenId.toLowerCase().includes(term) ||
      (c.retirementBeneficiary || '').toLowerCase().includes(term) ||
      (c.certificateHash || '').toLowerCase().includes(term) ||
      (c.country || '').toLowerCase().includes(term);

    const matchesType = filterProjectType === 'All' || c.projectType === filterProjectType;
    const matchesCountry = filterCountry === 'All' || (c.country || 'Global') === filterCountry;
    const matchesVintage = filterVintage === 'All' || String(c.vintageYear) === filterVintage;

    return matchesSearch && matchesType && matchesCountry && matchesVintage;
  });

  const handleCopy = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadProofJson = (credit: CarbonCredit) => {
    const proofData = {
      certificateTitle: 'CARBON CREDIT RETIREMENT CERTIFICATE',
      subtitle: 'Immutable Blockchain Retirement Record',
      certificateHash: credit.certificateHash,
      tokenId: credit.tokenId,
      projectTitle: credit.projectTitle,
      projectType: credit.projectType,
      country: credit.country,
      location: credit.location,
      methodology: credit.metadata?.methodology || credit.methodology,
      vintageYear: credit.vintageYear,
      tonnesCO2e: credit.tonnesCO2e,
      originalIssuer: credit.issuer,
      retiredByOwner: credit.owner,
      retirementBeneficiary: credit.retirementBeneficiary,
      retirementPurpose: credit.retirementReason,
      retirementTimestamp: credit.retirementTimestamp,
      retirementDateFormatted: credit.retirementTimestamp ? new Date(credit.retirementTimestamp).toISOString() : '',
      ipfsMetadataHash: credit.ipfsMetadataHash,
      contractAddress: contractAddress,
      status: 'PERMANENTLY RETIRED',
      verificationStandard: 'ISO 14064-2 Simulated Compliance',
      disclaimer: 'ACADEMIC SIMULATION: For educational demonstration and portfolio purposes only.'
    };

    const blob = new Blob([JSON.stringify(proofData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Retirement_Certificate_${credit.tokenId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const closeCertModal = () => {
    setActiveCertificate(null);
    closeCertificateModal();
  };

  return (
    <div id="public-retirement-registry" className="space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="relative rounded-2xl bg-gradient-to-br from-[#16121F] via-[#120F1A] to-[#0A090F] border border-[#2D2140] p-6 sm:p-8 shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-xs font-semibold border border-purple-500/20">
            <Flame className="w-3.5 h-3.5 text-purple-400" />
            <span>PUBLIC ON-CHAIN RETIREMENT REGISTRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Immutable Proof-of-Retirement Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            When a carbon credit is retired, its state changes permanently to <strong className="text-purple-300">RETIRED</strong> on the smart contract.
            This mathematically eliminates double-counting, burns the token from circulation, and mints an immutable cryptographic certificate.
          </p>
        </div>

        {/* 4 KPI Cards */}
        <div className="mt-6 pt-6 border-t border-[#291F3A] grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#0D0B12] p-3.5 rounded-xl border border-[#231A32]">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Total Retired Credits</span>
            <span className="text-xl font-black font-mono text-purple-400">{totalRetiredCredits} Batches</span>
          </div>
          <div className="bg-[#0D0B12] p-3.5 rounded-xl border border-[#231A32]">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Total Carbon Retired</span>
            <span className="text-xl font-black font-mono text-emerald-400">{totalRetiredCO2e} tCO2e</span>
          </div>
          <div className="bg-[#0D0B12] p-3.5 rounded-xl border border-[#231A32]">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Unique Beneficiaries</span>
            <span className="text-xl font-black font-mono text-cyan-400">{uniqueBeneficiaries} Entities</span>
          </div>
          <div className="bg-[#0D0B12] p-3.5 rounded-xl border border-[#231A32]">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Latest Retirement</span>
            <span className="text-xs font-bold text-slate-200 truncate block">
              {latestRetiredCredit ? `${latestRetiredCredit.tokenId} (${latestRetiredCredit.tonnesCO2e} t)` : 'None'}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#12151F] rounded-2xl p-5 shadow-xl border border-[#222B3E] space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Certificate Hash (0x...), Token ID (e.g. CC-2026-003), Beneficiary, or Country..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#283348] bg-[#0A0D15] text-xs text-white focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:outline-none placeholder-slate-500 font-mono"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 bg-[#0A0D15] px-3 py-1.5 rounded-xl border border-[#283348]">
              <span className="text-slate-400 text-[11px]">Type:</span>
              <select
                value={filterProjectType}
                onChange={(e) => setFilterProjectType(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs font-semibold cursor-pointer"
              >
                {projectTypes.map(t => <option key={t} value={t} className="bg-[#12151F] text-white">{t}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0A0D15] px-3 py-1.5 rounded-xl border border-[#283348]">
              <span className="text-slate-400 text-[11px]">Country:</span>
              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs font-semibold cursor-pointer"
              >
                {countries.map(c => <option key={c} value={c} className="bg-[#12151F] text-white">{c}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0A0D15] px-3 py-1.5 rounded-xl border border-[#283348]">
              <span className="text-slate-400 text-[11px]">Vintage:</span>
              <select
                value={filterVintage}
                onChange={(e) => setFilterVintage(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs font-semibold cursor-pointer"
              >
                {vintages.map(v => <option key={v} value={v} className="bg-[#12151F] text-white">{v}</option>)}
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Searchable Table View */}
      <div className="bg-[#11141E] rounded-2xl border border-[#222B3E] shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#20293D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Permanent Retirement Records ({filteredRetired.length} Certificates)
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Zero Double-Counting Invariant Enforced
          </span>
        </div>

        {filteredRetired.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0A0D14] text-slate-400 flex items-center justify-center mx-auto border border-[#202738]">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">No Retired Credits Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No retirement certificates match your search query. You can retire active credits from your portfolio to burn tokens and generate on-chain certificates.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0A0D15] text-slate-400 font-semibold uppercase text-[10px] border-b border-[#1E2638]">
                <tr>
                  <th className="px-6 py-3.5">Credit ID</th>
                  <th className="px-4 py-3.5">Project Name & Type</th>
                  <th className="px-4 py-3.5">Country / Vintage</th>
                  <th className="px-4 py-3.5">Retired Volume</th>
                  <th className="px-4 py-3.5">Inscribed Beneficiary</th>
                  <th className="px-4 py-3.5">Retirement Date</th>
                  <th className="px-4 py-3.5">Certificate Hash</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1B2234]">
                {filteredRetired.map((credit) => (
                  <tr key={credit.id} className="hover:bg-[#151A27] transition-colors">
                    
                    {/* Token ID */}
                    <td className="px-6 py-4 font-mono font-bold text-purple-300">
                      {credit.tokenId}
                    </td>

                    {/* Project */}
                    <td className="px-4 py-4">
                      <div className="font-bold text-white">{credit.projectTitle}</div>
                      <div className="text-[11px] text-slate-400">{credit.projectType}</div>
                    </td>

                    {/* Country & Vintage */}
                    <td className="px-4 py-4 text-slate-300">
                      <div>{credit.country}</div>
                      <div className="text-[11px] text-slate-500 font-mono">Vintage {credit.vintageYear}</div>
                    </td>

                    {/* Volume */}
                    <td className="px-4 py-4 font-black font-mono text-emerald-400 text-sm">
                      {credit.tonnesCO2e} tCO2e
                    </td>

                    {/* Beneficiary */}
                    <td className="px-4 py-4">
                      <div className="font-bold text-slate-200">{credit.retirementBeneficiary || 'SustainCorp Ltd'}</div>
                      <div className="text-[10px] italic text-slate-400 truncate max-w-[140px]" title={credit.retirementReason}>
                        "{credit.retirementReason || 'Voluntary Offset'}"
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-4 text-slate-300 font-mono text-[11px]">
                      {credit.retirementTimestamp ? new Date(credit.retirementTimestamp).toLocaleDateString() : 'Recent'}
                    </td>

                    {/* Certificate Hash */}
                    <td className="px-4 py-4 font-mono text-[11px] text-purple-300">
                      <span className="truncate max-w-[110px] block" title={credit.certificateHash}>
                        {credit.certificateHash ? credit.certificateHash.slice(0, 10) + '...' : '0x7f9a...'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setActiveCertificate(credit)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 transition-colors flex items-center gap-1"
                          title="View Official Certificate"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Certificate</span>
                        </button>

                        <button
                          onClick={() => {
                            if (onOpenCreditDetails) onOpenCreditDetails(credit.id);
                            else openCreditDetails(credit.id);
                          }}
                          className="p-1.5 rounded-xl bg-[#1D2536] hover:bg-[#283248] text-slate-300 transition-colors"
                          title="View Provenance & Full Details"
                        >
                          <Clock className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FULL ENHANCED CERTIFICATE MODAL */}
      {currentViewingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
          <div className="w-full max-w-4xl bg-[#0F121A] rounded-3xl shadow-2xl border border-[#2B354C] overflow-hidden my-6 text-white animate-scaleUp flex flex-col max-h-[95vh]">
            
            {/* Certificate Top Actions Bar */}
            <div className="bg-[#151924] px-6 py-3.5 flex items-center justify-between border-b border-[#242E44] shrink-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
                <Award className="w-4 h-4 text-purple-400" />
                <span>CARBON CREDIT RETIREMENT CERTIFICATE</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowQrModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#1F273A] hover:bg-[#2A344C] text-slate-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1 border border-[#2F3C57]"
                >
                  <QrCode className="w-3.5 h-3.5 text-purple-400" />
                  <span>QR Seal</span>
                </button>

                <button
                  onClick={() => handleDownloadProofJson(currentViewingCert)}
                  className="px-3 py-1.5 rounded-xl bg-[#1F273A] hover:bg-[#2A344C] text-slate-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1 border border-[#2F3C57]"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{copiedJson ? 'Proof Saved!' : 'Download Proof'}</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-md"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / PDF</span>
                </button>

                <button
                  onClick={closeCertModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#202738] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Certificate Frame */}
            <div className="p-6 sm:p-10 overflow-y-auto custom-scrollbar flex-1 bg-[#090B10]">
              <div 
                id="certificate-printable-canvas"
                className="relative bg-gradient-to-b from-[#12151F] via-[#10131C] to-[#0D0F17] border-2 border-[#2A354D] rounded-3xl p-8 sm:p-12 shadow-2xl text-center space-y-8 overflow-hidden"
              >
                {/* Background Watermark */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
                  <Award className="w-[450px] h-[450px] text-white" />
                </div>

                {/* Certificate Header Banner */}
                <div className="flex flex-col sm:flex-row items-center justify-between border-b border-[#242E46] pb-6 gap-4">
                  <div className="text-center sm:text-left">
                    <span className="text-xs font-mono font-black text-emerald-400 tracking-[0.2em] uppercase block">
                      CARBONCHAIN PROTOCOL REGISTRY
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Standardized Decentralized Environmental Asset Registry
                    </span>
                  </div>

                  <div className="text-center sm:text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Official Certificate ID</span>
                    <span className="font-mono font-bold text-xs text-purple-300">
                      CERT-{currentViewingCert.tokenId}-{currentViewingCert.vintageYear}
                    </span>
                  </div>
                </div>

                {/* Certificate Core Statement */}
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs uppercase tracking-[0.25em] font-extrabold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    CERTIFICATE OF PERMANENT CARBON RETIREMENT
                  </span>
                  
                  <h1 className="text-3xl sm:text-4xl font-serif font-black text-white tracking-tight">
                    {currentViewingCert.tonnesCO2e} Metric Tonnes CO2e
                  </h1>
                  
                  <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                    This certifies that <strong className="text-white">{currentViewingCert.tonnesCO2e} tCO2e</strong> of verified carbon credits have been 
                    permanently retired and irreversibly burned on the simulated Ethereum blockchain.
                  </p>
                </div>

                {/* Beneficiary Plaque */}
                <div className="bg-[#090C12] p-5 rounded-2xl border border-[#222B3E] max-w-xl mx-auto space-y-1.5 shadow-inner">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                    Inscribed Beneficiary Entity
                  </span>
                  <p className="text-xl font-serif font-bold text-purple-300">
                    {currentViewingCert.retirementBeneficiary || 'SustainCorp Ltd'}
                  </p>
                  <p className="text-xs italic text-slate-400">
                    "{currentViewingCert.retirementReason || 'Scope 1 & 2 Voluntary Carbon Neutrality'}"
                  </p>
                </div>

                {/* Comprehensive Project & Audit Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left bg-[#0A0D15] p-5 rounded-2xl border border-[#1E273A] text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Project Title</span>
                    <span className="font-bold text-white block truncate">{currentViewingCert.projectTitle}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Project Type</span>
                    <span className="font-semibold text-slate-300 block">{currentViewingCert.projectType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Country & Vintage</span>
                    <span className="font-semibold text-slate-300 block">{currentViewingCert.country} ({currentViewingCert.vintageYear})</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Methodology Standard</span>
                    <span className="font-semibold text-emerald-400 block truncate">{currentViewingCert.metadata?.methodology || 'ACM0002'}</span>
                  </div>
                </div>

                {/* Signatures & Seal */}
                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-6 pt-6 border-t border-[#222B3E] text-xs">
                  <div className="text-center sm:text-left space-y-1">
                    <div className="h-8 flex items-end justify-center sm:justify-start">
                      <span className="font-serif italic text-base text-slate-200">GreenCert Lead Auditor</span>
                    </div>
                    <div className="border-t border-[#222B3E] pt-1">
                      <span className="text-[10px] text-slate-500 block">Accredited Carbon Verifier</span>
                    </div>
                  </div>

                  {/* Cryptographic Gold Seal */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-18 h-18 rounded-full bg-gradient-to-br from-amber-400 via-amber-600 to-amber-800 p-0.5 shadow-xl flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-[#10131C] text-white flex flex-col items-center justify-center border border-amber-400/60">
                        <Award className="w-6 h-6 text-amber-400" />
                        <span className="text-[7px] font-black tracking-tighter uppercase text-amber-200">IMMUTABLE</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-400 mt-1 uppercase tracking-wider">
                      Zero Double-Counting Invariant
                    </span>
                  </div>

                  <div className="text-center sm:text-right space-y-1">
                    <div className="h-8 flex items-end justify-center sm:justify-end">
                      <span className="font-mono text-xs text-purple-300">0x5B38...ddC4</span>
                    </div>
                    <div className="border-t border-[#222B3E] pt-1">
                      <span className="text-[10px] text-slate-500 block">EVM Consensus Signer</span>
                    </div>
                  </div>
                </div>

                {/* Proof Hash Strip */}
                <div className="bg-[#080A0F] text-slate-300 p-3.5 rounded-xl text-[11px] font-mono flex items-center justify-between border border-[#1E2638] gap-3">
                  <div className="flex items-center gap-2 truncate text-left">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">Proof Hash: {currentViewingCert.certificateHash}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(currentViewingCert.certificateHash || '')}
                    className="shrink-0 px-3 py-1 rounded-lg bg-[#181F2E] hover:bg-[#222B3E] text-slate-200 transition-colors flex items-center gap-1 border border-[#2B374E]"
                  >
                    {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
                  </button>
                </div>

                {/* Prominent Academic Simulation Disclaimer */}
                <div className="text-[10px] text-slate-500 leading-relaxed max-w-lg mx-auto pt-2">
                  <span className="font-bold text-slate-400">ACADEMIC SIMULATION DISCLAIMER: </span>
                  This carbon retirement certificate is generated within an educational blockchain simulation environment. 
                  It is not an official regulatory compliance instrument and represents academic proof-of-concept modeling only.
                </div>

              </div>
            </div>

            {/* Modal Bottom Bar */}
            <div className="px-6 py-3.5 bg-[#12151F] border-t border-[#222B3E] flex items-center justify-between text-xs text-slate-400 shrink-0">
              <span className="font-mono text-[11px]">Contract: {contractAddress}</span>
              <button
                onClick={closeCertModal}
                className="px-5 py-2 rounded-xl bg-[#222B3E] hover:bg-[#2C374E] text-white font-bold text-xs transition-colors"
              >
                Close Certificate
              </button>
            </div>

          </div>
        </div>
      )}

      {/* QR Code Decoded Modal */}
      {showQrModal && currentViewingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#12151F] border border-[#2B354C] rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-purple-400" />
                <span>Cryptographic QR Verification Seal</span>
              </h3>
              <button onClick={() => setShowQrModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated High-Res QR code box */}
            <div className="bg-white p-4 rounded-2xl inline-block shadow-inner">
              <div className="w-48 h-48 bg-slate-900 rounded-xl p-3 flex flex-col items-center justify-center text-center space-y-2">
                <QrCode className="w-24 h-24 text-emerald-400" />
                <span className="font-mono text-[9px] text-slate-300 break-all leading-tight">
                  {currentViewingCert.certificateHash?.slice(0, 24)}...
                </span>
              </div>
            </div>

            <div className="text-left bg-[#0A0D15] p-3 rounded-xl border border-[#1E2638] text-xs font-mono space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Decoded On-Chain Payload:</span>
              <div className="text-emerald-400">Token: {currentViewingCert.tokenId}</div>
              <div className="text-purple-300">Beneficiary: {currentViewingCert.retirementBeneficiary}</div>
              <div className="text-slate-300">Tonnes: {currentViewingCert.tonnesCO2e} tCO2e</div>
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#222B3E] hover:bg-[#2C374E] text-white font-bold text-xs transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
