import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { ProjectType, ProjectMetadata } from '../types/carbon';
import { 
  Shield, 
  ShieldCheck, 
  PlusCircle, 
  FilePlus, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  Globe2, 
  Calendar, 
  Scale, 
  Hash, 
  Sparkles, 
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const IssuerDashboard: React.FC = () => {
  const { 
    currentAccount, 
    allAccounts, 
    issuers, 
    registerIssuer, 
    deauthorizeIssuer, 
    issueCarbonCredit,
    switchAccount
  } = useWeb3();

  // Admin Registration Form State
  const [newIssuerAddr, setNewIssuerAddr] = useState('');
  const [newOrgName, setNewOrgName] = useState('');
  const [newAccreditation, setNewAccreditation] = useState('');
  const [adminStatusMsg, setAdminStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Mint / Issuance Form State
  const [projectTitle, setProjectTitle] = useState('Sonoran Desert Concentrated Solar & Molten Salt');
  const [projectType, setProjectType] = useState<ProjectType>('Solar Energy');
  const [country, setCountry] = useState('Mexico');
  const [vintageYear, setVintageYear] = useState<number>(2026);
  const [tonnesCO2e, setTonnesCO2e] = useState<number>(25);
  const [methodology, setMethodology] = useState('ACM0002 - Grid-connected electricity generation from renewable sources');
  const [verificationStandard, setVerificationStandard] = useState<'Verified by GoldStandardSim' | 'Verified by VerraSim' | 'Verified by UN-CleanSim'>('Verified by GoldStandardSim');
  const [developer, setDeveloper] = useState('Helios Clean Energy S.A.');
  const [initialOwner, setInitialOwner] = useState(allAccounts.find(a => a.role === 'Seller')?.address || '0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db');
  const [customIpfsHash, setCustomIpfsHash] = useState('QmZtmD2qtW34c9B2t45P84Z4zQ4YJ5w1vL8xG28cKqHn9k');
  
  const [isMinting, setIsMinting] = useState(false);
  const [mintStatusMsg, setMintStatusMsg] = useState<{ type: 'success' | 'error'; text: string; creditId?: number } | null>(null);

  const isAdmin = currentAccount.role === 'Admin';
  const isAuthorizedIssuer = issuers.some(
    i => i.address.toLowerCase() === currentAccount.address.toLowerCase() && i.isActive
  );

  // Handle Admin Register Issuer
  const handleRegisterIssuer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminStatusMsg(null);

    const res = await registerIssuer(newIssuerAddr, newOrgName, newAccreditation);
    if (res.success) {
      setAdminStatusMsg({ type: 'success', text: res.message });
      setNewIssuerAddr('');
      setNewOrgName('');
      setNewAccreditation('');
      confetti({ particleCount: 35, spread: 45 });
    } else {
      setAdminStatusMsg({ type: 'error', text: res.message });
    }
  };

  // Handle Mint Carbon Credit
  const handleIssueCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMinting(true);
    setMintStatusMsg(null);

    const metadata: ProjectMetadata = {
      projectName: projectTitle,
      projectType,
      country,
      vintageYear: Number(vintageYear),
      methodology,
      simulatedVerificationStatus: verificationStandard,
      co2eQuantity: Number(tonnesCO2e),
      documentHash: customIpfsHash,
      developer,
      registryStandard: 'ISO 14064-2 & Gold Standard Voluntary GHG Program',
      projectDescription: `Validated offset project generating ${tonnesCO2e} tCO2e of clean mitigation.`,
      verifierOrganization: currentAccount.name || 'Accredited Verification Authority',
      sdgGoals: [7, 13]
    };

    const res = await issueCarbonCredit(
      projectTitle,
      projectType,
      Number(vintageYear),
      Number(tonnesCO2e),
      `ipfs://${customIpfsHash}`,
      initialOwner,
      metadata
    );

    setIsMinting(false);
    if (res.success) {
      setMintStatusMsg({ 
        type: 'success', 
        text: res.message,
        creditId: res.creditId 
      });
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } else {
      setMintStatusMsg({ type: 'error', text: res.message });
    }
  };

  const fillQuickIssuer = (addr: string) => {
    setNewIssuerAddr(addr);
    setNewOrgName('Verra Carbon Verification Bureau');
    setNewAccreditation('ACCR-VER-2026-88');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Title & Status Banner */}
      <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1E2434] text-white border border-[#2E374D]">
              Role: {currentAccount.role}
            </span>
            <span className="text-xs font-mono text-[#94A3B8]">{currentAccount.address}</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Accreditation & Carbon Credit Issuance Registry
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1 max-w-2xl">
            Simulates the primary market registry where authorized environmental verifiers audit mitigation methodologies
            and mint standardized on-chain carbon tokens for project developers.
          </p>
        </div>

        {/* Quick Role Switch Actions */}
        <div className="flex flex-wrap gap-2">
          {!isAdmin && (
            <button
              onClick={() => {
                const admin = allAccounts.find(a => a.role === 'Admin');
                if (admin) switchAccount(admin.address);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#181B26] hover:bg-[#202432] text-white border border-[#2E3547] transition-colors"
            >
              Switch to Admin (Account 1)
            </button>
          )}
          {!isAuthorizedIssuer && (
            <button
              onClick={() => {
                const issuer = allAccounts.find(a => a.role === 'Issuer');
                if (issuer) switchAccount(issuer.address);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white border border-[#3E4861] transition-colors"
            >
              Switch to Issuer (Account 2)
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Admin Issuer Authority Panel */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432]">
            <div className="flex items-center justify-between border-b border-[#1C202C] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#181B26] flex items-center justify-center text-white border border-[#2E3547]">
                  <Shield className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">1. Admin Issuer Governance</h2>
                  <p className="text-[11px] text-[#94A3B8]">Function: <code className="font-mono text-emerald-400">registerIssuer()</code></p>
                </div>
              </div>
              {isAdmin ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                  Admin Active
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-400 border border-amber-800">
                  Read Only
                </span>
              )}
            </div>

            <form onSubmit={handleRegisterIssuer} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                  Verifier Wallet Address
                </label>
                <input
                  type="text"
                  value={newIssuerAddr}
                  onChange={(e) => setNewIssuerAddr(e.target.value)}
                  placeholder="0x..."
                  required
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono text-white disabled:opacity-60 focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                  Organization / Registry Bureau
                </label>
                <input
                  type="text"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g. GoldStandard Sim Verification Bureau"
                  required
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white disabled:opacity-60 focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                  Accreditation License Code
                </label>
                <input
                  type="text"
                  value={newAccreditation}
                  onChange={(e) => setNewAccreditation(e.target.value)}
                  placeholder="e.g. ACCR-ISO14064-2026"
                  required
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono text-white disabled:opacity-60 focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              {adminStatusMsg && (
                <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  adminStatusMsg.type === 'success' 
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' 
                    : 'bg-red-950/80 text-red-300 border border-red-800'
                }`}>
                  {adminStatusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  <span>{adminStatusMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!isAdmin}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] disabled:opacity-40 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md border border-[#3E4861]"
              >
                <UserCheck className="w-4 h-4 text-amber-400" />
                <span>Authorize Issuer On-Chain</span>
              </button>

              {!isAdmin && (
                <p className="text-[11px] text-amber-400 text-center">
                  * Switch to <strong>Account 1 (Admin)</strong> to authorize new issuers on the smart contract.
                </p>
              )}
            </form>

            {/* Quick Fill Helper */}
            {isAdmin && (
              <div className="mt-4 pt-3 border-t border-[#1C202C]">
                <span className="text-[10px] font-bold text-[#64748B] uppercase">Quick Select Demo Verifier:</span>
                <button
                  type="button"
                  onClick={() => fillQuickIssuer('0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2')}
                  className="mt-1 block w-full text-left text-[11px] p-2 rounded-xl bg-[#0A0C10] hover:bg-[#181B26] border border-[#202432] transition-colors"
                >
                  <span className="font-bold text-white">Account 2 (Issuer): 0xAb84...5cb2</span>
                  <span className="text-[10px] text-[#94A3B8] block">Pre-fill Global Climate Standard Verifier</span>
                </button>
              </div>
            )}
          </div>

          {/* List of Authorized Issuers */}
          <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432]">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Authorized Issuers in Registry</span>
              <span className="text-xs font-normal text-[#94A3B8]">{issuers.filter(i => i.isActive).length} Active</span>
            </h3>

            <div className="space-y-2.5">
              {issuers.map((iss) => (
                <div 
                  key={iss.address}
                  className="p-3 rounded-xl bg-[#0A0C10] border border-[#1C202C] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{iss.organization}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      iss.isActive ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {iss.isActive ? 'AUTHORIZED' : 'REVOKED'}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-emerald-400">{iss.address}</p>
                  <div className="flex justify-between items-center text-[10px] text-[#94A3B8] pt-1">
                    <span>Accreditation: {iss.accreditationNumber}</span>
                    <span>Issued: {iss.totalTonnesIssued} tCO2e ({iss.creditsIssuedCount} tokens)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Issue Carbon Credit Form (onlyIssuer) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1C202C] pb-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#181B26] flex items-center justify-center text-white border border-[#2E3547]">
                  <FilePlus className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">2. Mint & Issue Carbon Credit</h2>
                  <p className="text-[11px] text-[#94A3B8]">Function: <code className="font-mono text-emerald-400">issueCarbonCredit()</code></p>
                </div>
              </div>
              {isAuthorizedIssuer ? (
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Authorized Issuer</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-950/80 text-amber-400 border border-amber-800 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>Requires Issuer Role</span>
                </span>
              )}
            </div>

            {/* Issuance Form */}
            <form onSubmit={handleIssueCredit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Project Name / Facility
                  </label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    required
                    placeholder="e.g. Sonoran Desert Solar & Storage"
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Project Type / Sector
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value as ProjectType)}
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  >
                    <option value="Solar Energy">Solar Energy</option>
                    <option value="Reforestation & Afforestation">Reforestation & Afforestation</option>
                    <option value="Wind Power">Wind Power</option>
                    <option value="Methane Capture">Methane Capture</option>
                    <option value="Biomass & Biochar">Biomass & Biochar</option>
                    <option value="Ocean Blue Carbon">Ocean Blue Carbon</option>
                    <option value="Hydroelectric Clean Power">Hydroelectric Clean Power</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Vintage Year
                  </label>
                  <input
                    type="number"
                    min={2020}
                    max={2030}
                    value={vintageYear}
                    onChange={(e) => setVintageYear(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Tonnes CO2e
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tonnesCO2e}
                    onChange={(e) => setTonnesCO2e(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono font-bold text-emerald-400 focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                  Methodology & Standard
                </label>
                <input
                  type="text"
                  value={methodology}
                  onChange={(e) => setMethodology(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Simulated Verification Body
                  </label>
                  <select
                    value={verificationStandard}
                    onChange={(e) => setVerificationStandard(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  >
                    <option value="Verified by GoldStandardSim">GoldStandardSim Verified</option>
                    <option value="Verified by VerraSim">VerraSim VCS Certified</option>
                    <option value="Verified by UN-CleanSim">UN-CleanSim CDM Certified</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                    Project Developer Entity
                  </label>
                  <input
                    type="text"
                    value={developer}
                    onChange={(e) => setDeveloper(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider">
                    Initial Owner Address (Assign Token To)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const seller = allAccounts.find(a => a.role === 'Seller');
                      if (seller) setInitialOwner(seller.address);
                    }}
                    className="text-[10px] text-emerald-400 hover:underline font-bold"
                  >
                    Set to Account 3 (Seller)
                  </button>
                </div>
                <input
                  type="text"
                  value={initialOwner}
                  onChange={(e) => setInitialOwner(e.target.value)}
                  required
                  placeholder="0x4B20... (Seller / Developer wallet)"
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
                  IPFS Metadata Hash (Document Evidence CID)
                </label>
                <input
                  type="text"
                  value={customIpfsHash}
                  onChange={(e) => setCustomIpfsHash(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs font-mono text-[#94A3B8] focus:ring-2 focus:ring-[#384157] focus:outline-none"
                />
              </div>

              {mintStatusMsg && (
                <div className={`p-4 rounded-xl text-xs flex items-start gap-2.5 ${
                  mintStatusMsg.type === 'success' 
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' 
                    : 'bg-red-950/80 text-red-300 border border-red-800'
                }`}>
                  {mintStatusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
                  <div>
                    <span className="font-bold">{mintStatusMsg.text}</span>
                    {mintStatusMsg.creditId && (
                      <p className="text-[11px] text-emerald-300 mt-1">
                        Credit #{mintStatusMsg.creditId} is now active and held by {initialOwner.slice(0, 8)}... View in Marketplace or Portfolio!
                      </p>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isMinting || !isAuthorizedIssuer}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-[#1E2434] hover:bg-[#2A3144] disabled:opacity-50 text-white shadow-xl transition-all flex items-center justify-center gap-2 border border-[#3E4861]"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{isMinting ? 'Minting Carbon Asset On-Chain...' : `Issue ${tonnesCO2e} tCO2e Token`}</span>
              </button>

              {!isAuthorizedIssuer && (
                <div className="bg-[#0A0C10] p-3 rounded-xl border border-[#202432] text-xs text-[#94A3B8] flex items-center justify-between">
                  <span>Current account is not an accredited issuer.</span>
                  <button
                    type="button"
                    onClick={() => {
                      const issuer = allAccounts.find(a => a.role === 'Issuer');
                      if (issuer) switchAccount(issuer.address);
                    }}
                    className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <span>Switch to Account 2 (Issuer)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            </form>

          </div>
        </div>

      </div>

    </div>
  );
};
