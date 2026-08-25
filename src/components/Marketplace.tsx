import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CarbonCredit, ProjectType } from '../types/carbon';
import { 
  Coins, 
  Search, 
  Filter, 
  Tag, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Flame, 
  ShieldCheck, 
  Globe2, 
  Calendar, 
  Scale, 
  ArrowUpDown, 
  ExternalLink,
  Sparkles,
  TreePine,
  Sun,
  Wind,
  Info,
  CheckCircle2
} from 'lucide-react';
import { IpfsMetadataModal } from './Modals';
import confetti from 'canvas-confetti';

export const Marketplace: React.FC = () => {
  const { credits, buyCredit, currentAccount, allAccounts, switchAccount, openCreditDetails } = useWeb3();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedVintage, setSelectedVintage] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'tonnes_desc'>('price_asc');
  
  const [inspectingCredit, setInspectingCredit] = useState<CarbonCredit | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [purchaseStatus, setPurchaseStatus] = useState<{ id: number; success: boolean; message: string } | null>(null);

  // Active listings only
  const listedCredits = credits.filter(c => c.status === 'LISTED');

  // Filter & Search
  const filteredListings = listedCredits.filter(c => {
    const matchesSearch = c.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.tokenId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.metadata?.country || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || c.projectType === selectedType;
    const matchesVintage = selectedVintage === 'ALL' || c.vintageYear.toString() === selectedVintage;
    return matchesSearch && matchesType && matchesVintage;
  });

  // Sorting
  filteredListings.sort((a, b) => {
    const priceA = parseFloat(a.listingPriceEth || '0');
    const priceB = parseFloat(b.listingPriceEth || '0');
    if (sortBy === 'price_asc') return priceA - priceB;
    if (sortBy === 'price_desc') return priceB - priceA;
    if (sortBy === 'tonnes_desc') return b.tonnesCO2e - a.tonnesCO2e;
    return 0;
  });

  const handleBuy = async (credit: CarbonCredit) => {
    setBuyingId(credit.id);
    setPurchaseStatus(null);

    const res = await buyCredit(credit.id);
    setBuyingId(null);

    if (res.success) {
      setPurchaseStatus({ id: credit.id, success: true, message: res.message });
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } else {
      setPurchaseStatus({ id: credit.id, success: false, message: res.message });
    }
  };

  const getProjectTypeIcon = (type: ProjectType) => {
    switch (type) {
      case 'Solar Energy':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'Reforestation & Afforestation':
      case 'Biomass & Biochar':
        return <TreePine className="w-4 h-4 text-emerald-400" />;
      case 'Wind Power':
        return <Wind className="w-4 h-4 text-cyan-400" />;
      default:
        return <Globe2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#12151D] via-[#1A1F2C] to-[#0A0C10] rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden border border-[#202432]">
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 backdrop-blur-xs text-xs font-semibold text-[#CBD5E1] border border-white/10">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>Decentralized Voluntary Carbon Marketplace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Trade Verified Carbon Offsets on Blockchain
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            Atomic token trading backed by audited smart contract escrows. All listings enforce reentrancy protection
            and immutable ownership transitions with instant ETH settlement.
          </p>
        </div>
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-[#12151D] rounded-2xl p-4 sm:p-6 shadow-xl border border-[#202432] space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          {/* Search Input */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by project, country, or Token ID..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white placeholder:text-[#64748B] focus:ring-2 focus:ring-[#384157] focus:outline-none"
            />
          </div>

          {/* Project Type Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
            >
              <option value="ALL">All Project Types</option>
              <option value="Solar Energy">Solar Energy</option>
              <option value="Reforestation & Afforestation">Reforestation & Afforestation</option>
              <option value="Wind Power">Wind Power</option>
              <option value="Methane Capture">Methane Capture</option>
              <option value="Biomass & Biochar">Biomass & Biochar</option>
              <option value="Ocean Blue Carbon">Ocean Blue Carbon</option>
            </select>
          </div>

          {/* Vintage Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedVintage}
              onChange={(e) => setSelectedVintage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
            >
              <option value="ALL">All Vintages</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-xs text-white focus:ring-2 focus:ring-[#384157] focus:outline-none"
            >
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="tonnes_desc">Volume: Most Tonnes</option>
            </select>
          </div>

        </div>

        {/* Stats summary pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1C202C] text-xs text-[#94A3B8]">
          <div>
            Showing <strong className="text-white">{filteredListings.length}</strong> active carbon credit listings 
            ({filteredListings.reduce((sum, c) => sum + c.tonnesCO2e, 0)} total tCO2e available)
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span>Active Buyer Wallet:</span>
            <span className="font-mono font-bold text-emerald-400">{currentAccount.label}</span>
            <span className="font-bold text-[#CBD5E1]">({currentAccount.balanceEth.toFixed(2)} ETH available)</span>
          </div>
        </div>

      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="bg-[#12151D] rounded-2xl p-12 text-center border border-[#202432] space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#181B26] text-[#94A3B8] flex items-center justify-center mx-auto border border-[#2E3547]">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No Active Carbon Credit Listings Found</h3>
            <p className="text-xs text-[#94A3B8] max-w-md mx-auto mt-1">
              There are currently no listings matching your filter criteria, or all existing credits are held in active portfolios.
            </p>
          </div>
          <button
            onClick={() => {
              const seller = allAccounts.find(a => a.role === 'Seller');
              if (seller) switchAccount(seller.address);
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#181B26] hover:bg-[#202432] text-white border border-[#2E3547] transition-colors"
          >
            Switch to Seller (Account 3) & List Credits
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((credit) => {
            const isOwner = credit.owner.toLowerCase() === currentAccount.address.toLowerCase();
            const priceEthNum = parseFloat(credit.listingPriceEth || '0');
            const hasSufficientBalance = currentAccount.balanceEth >= priceEthNum;
            const isThisBuying = buyingId === credit.id;

            return (
              <div
                key={credit.id}
                className="bg-[#12151D] rounded-2xl overflow-hidden border border-[#202432] hover:border-[#384157] shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between group"
              >
                <div>
                  
                  {/* Card Top Banner */}
                  <div className="p-5 pb-3 border-b border-[#1C202C] bg-[#0E1017]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#181B26] text-[#CBD5E1] border border-[#2E3547]">
                        {credit.tokenId}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#94A3B8]">
                        {getProjectTypeIcon(credit.projectType)}
                        <span>{credit.projectType}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors leading-snug">
                      {credit.projectTitle}
                    </h3>
                    <p className="text-[11px] text-[#94A3B8] mt-1 line-clamp-2">
                      {credit.metadata?.projectDescription || 'Accredited greenhouse gas emission reduction project.'}
                    </p>
                  </div>

                  {/* Metrics & Metadata Grid */}
                  <div className="p-5 space-y-3">
                    
                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#0A0C10] border border-[#1C202C] text-center">
                      <div>
                        <span className="text-[10px] text-[#64748B] uppercase font-bold block">Volume</span>
                        <span className="text-sm font-black text-white">{credit.tonnesCO2e} t</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#64748B] uppercase font-bold block">Vintage</span>
                        <span className="text-sm font-bold text-[#CBD5E1]">{credit.vintageYear}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#64748B] uppercase font-bold block">Country</span>
                        <span className="text-sm font-bold text-[#CBD5E1] truncate block">
                          {credit.metadata?.country || 'Global'}
                        </span>
                      </div>
                    </div>

                    {/* Verification & Seller info */}
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#94A3B8]">Verification:</span>
                        <span className="font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                          {credit.metadata?.simulatedVerificationStatus?.replace('Verified by ', '') || 'Verified'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#94A3B8]">Seller:</span>
                        <span className="font-mono text-[#CBD5E1]">
                          {credit.owner.slice(0, 6)}...{credit.owner.slice(-4)}
                          {isOwner && ' (You)'}
                        </span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Card Footer: Price & Purchase Action */}
                <div className="p-5 pt-3 border-t border-[#1C202C] bg-[#0E1017] space-y-3">
                  
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-[#64748B] uppercase font-bold block">Listing Price</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-black text-white font-mono">{credit.listingPriceEth}</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">ETH</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block">Unit Price</span>
                      <span className="text-xs font-semibold text-[#94A3B8]">
                        ~${(priceEthNum * 2800 / credit.tonnesCO2e).toFixed(2)}/t
                      </span>
                    </div>
                  </div>

                  {/* Purchase Status Message */}
                  {purchaseStatus && purchaseStatus.id === credit.id && (
                    <div className={`p-2 rounded-lg text-xs ${
                      purchaseStatus.success ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' : 'bg-red-950/80 text-red-300 border border-red-800'
                    }`}>
                      {purchaseStatus.message}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => openCreditDetails(credit.id)}
                      className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#181B26] hover:bg-[#202432] text-white border border-[#2E3547] transition-colors flex items-center justify-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Details & History</span>
                    </button>

                    <button
                      onClick={() => handleBuy(credit)}
                      disabled={isThisBuying || isOwner || !hasSufficientBalance}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-1.5 shadow-md ${
                        isOwner
                          ? 'bg-[#181B26] text-[#64748B] border border-[#202432] cursor-not-allowed'
                          : !hasSufficientBalance
                          ? 'bg-amber-800/80 hover:bg-amber-700 text-amber-200 border border-amber-600'
                          : 'bg-[#202432] hover:bg-[#2A3144] border border-[#3E4861] text-white'
                      }`}
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {isThisBuying 
                          ? 'Purchasing...' 
                          : isOwner 
                          ? 'Your Listing' 
                          : !hasSufficientBalance 
                          ? 'Need Faucet ETH' 
                          : 'Buy Credit'}
                      </span>
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* IPFS Metadata Viewer Modal */}
      <IpfsMetadataModal
        credit={inspectingCredit}
        onClose={() => setInspectingCredit(null)}
      />

    </div>
  );
};
