import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CarbonCredit, CreditStatus } from '../types/carbon';
import { 
  Layers, 
  Tag, 
  Send, 
  Flame, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  ShieldCheck, 
  Sparkles, 
  RefreshCw,
  Wallet,
  ArrowRight
} from 'lucide-react';
import { ListCreditModal, TransferCreditModal, RetireCreditModal, IpfsMetadataModal } from './Modals';

export const Portfolio: React.FC = () => {
  const { credits, currentAccount, cancelListing, allAccounts, switchAccount, openCreditDetails } = useWeb3();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'LISTED' | 'RETIRED'>('ALL');
  
  // Modals state
  const [listingCredit, setListingCredit] = useState<CarbonCredit | null>(null);
  const [transferringCredit, setTransferringCredit] = useState<CarbonCredit | null>(null);
  const [retiringCredit, setRetiringCredit] = useState<CarbonCredit | null>(null);
  const [inspectingCredit, setInspectingCredit] = useState<CarbonCredit | null>(null);
  
  const [cancelStatus, setCancelStatus] = useState<{ id: number; message: string } | null>(null);

  // Filter credits owned by current active wallet
  const ownedCredits = credits.filter(
    c => c.owner.toLowerCase() === currentAccount.address.toLowerCase()
  );

  const displayedCredits = ownedCredits.filter(c => {
    if (statusFilter === 'ALL') return true;
    return c.status === statusFilter;
  });

  const totalOwnedTonnes = ownedCredits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const activeTonnes = ownedCredits.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const listedTonnes = ownedCredits.filter(c => c.status === 'LISTED').reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const retiredTonnes = ownedCredits.filter(c => c.status === 'RETIRED').reduce((sum, c) => sum + c.tonnesCO2e, 0);

  const handleCancelListing = async (creditId: number) => {
    setCancelStatus(null);
    const res = await cancelListing(creditId);
    setCancelStatus({ id: creditId, message: res.message });
  };

  const getStatusBadge = (status: CreditStatus) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            ACTIVE (Hold)
          </span>
        );
      case 'LISTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950/80 text-amber-400 border border-amber-800">
            LISTED ON MARKET
          </span>
        );
      case 'RETIRED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-950/80 text-purple-300 border border-purple-800">
            PERMANENTLY RETIRED
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Portfolio Top Bar */}
      <div className="bg-[#12151D] rounded-2xl p-6 shadow-xl border border-[#202432] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1E2434] text-white border border-[#2E374D]">
              Wallet: {currentAccount.label}
            </span>
            <span className="text-xs font-mono text-[#94A3B8]">{currentAccount.address}</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Carbon Asset Portfolio & Ownership Manager
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Manage your verified on-chain carbon credits. Execute marketplace listings, peer-to-peer transfers, or permanent retirement offset burns.
          </p>
        </div>

        {/* Faucet & Balance Display */}
        <div className="bg-[#0A0C10] px-4 py-2.5 rounded-xl border border-[#202432] text-right">
          <span className="text-[10px] uppercase font-bold text-[#64748B] block">Test Wallet Balance</span>
          <span className="text-base font-black text-emerald-400 font-mono">{currentAccount.balanceEth.toFixed(2)} ETH</span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#12151D] p-5 rounded-2xl border border-[#202432] shadow-xl">
          <span className="text-xs font-bold text-[#94A3B8] uppercase block">Total Portfolio</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-white">{totalOwnedTonnes}</span>
            <span className="text-xs font-bold text-emerald-400">tCO2e</span>
          </div>
          <span className="text-[11px] text-[#64748B]">{ownedCredits.length} tokenized assets held</span>
        </div>

        <div className="bg-[#12151D] p-5 rounded-2xl border border-[#202432] shadow-xl">
          <span className="text-xs font-bold text-emerald-400 uppercase block">Active / Tradable</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-400">{activeTonnes}</span>
            <span className="text-xs font-bold text-emerald-400">tCO2e</span>
          </div>
          <span className="text-[11px] text-[#64748B]">Eligible to list or transfer</span>
        </div>

        <div className="bg-[#12151D] p-5 rounded-2xl border border-[#202432] shadow-xl">
          <span className="text-xs font-bold text-amber-400 uppercase block">Listed on Market</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-amber-400">{listedTonnes}</span>
            <span className="text-xs font-bold text-amber-400">tCO2e</span>
          </div>
          <span className="text-[11px] text-[#64748B]">Locked in active escrow</span>
        </div>

        <div className="bg-[#12151D] p-5 rounded-2xl border border-[#202432] shadow-xl">
          <span className="text-xs font-bold text-purple-400 uppercase block">Retired (Offset)</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-purple-300">{retiredTonnes}</span>
            <span className="text-xs font-bold text-purple-400">tCO2e</span>
          </div>
          <span className="text-[11px] text-[#64748B]">Certificates generated</span>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#202432] pb-3">
        {(['ALL', 'ACTIVE', 'LISTED', 'RETIRED'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              statusFilter === st
                ? 'bg-[#1E2434] text-white shadow-md border border-[#3E4861]'
                : 'bg-[#12151D] text-[#94A3B8] hover:bg-[#181B26] border border-[#202432]'
            }`}
          >
            {st === 'ALL' ? 'All Assets' : st}
          </button>
        ))}
      </div>

      {/* Credits List */}
      {displayedCredits.length === 0 ? (
        <div className="bg-[#12151D] rounded-2xl p-12 text-center border border-[#202432] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0A0C10] text-[#94A3B8] flex items-center justify-center mx-auto border border-[#202432]">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No Carbon Credits in this View</h3>
            <p className="text-xs text-[#94A3B8] max-w-md mx-auto mt-1">
              Current wallet ({currentAccount.label}) has no assets matching the "{statusFilter}" status filter.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              onClick={() => {
                const seller = allAccounts.find(a => a.role === 'Seller');
                if (seller) switchAccount(seller.address);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E2434] text-white hover:bg-[#2A3144] border border-[#3E4861] transition-colors"
            >
              Switch to Account 3 (Seller)
            </button>
            <button
              onClick={() => {
                const buyer = allAccounts.find(a => a.role === 'Buyer');
                if (buyer) switchAccount(buyer.address);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#181B26] text-[#CBD5E1] hover:bg-[#202432] border border-[#2E3547] transition-colors"
            >
              Switch to Account 4 (Buyer)
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayedCredits.map((credit) => {
            const isListed = credit.status === 'LISTED';
            const isRetired = credit.status === 'RETIRED';
            const isActive = credit.status === 'ACTIVE';

            return (
              <div
                key={credit.id}
                className="bg-[#12151D] rounded-2xl border border-[#202432] p-6 shadow-xl flex flex-col justify-between space-y-4"
              >
                <div>
                  
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-[#0A0C10] px-2.5 py-0.5 rounded-lg border border-[#1C202C]">
                      {credit.tokenId}
                    </span>
                    {getStatusBadge(credit.status)}
                  </div>

                  <h3 className="text-base font-bold text-white">{credit.projectTitle}</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {credit.projectType} • Vintage {credit.vintageYear} • {credit.metadata?.country || 'Global'}
                  </p>

                  {/* Volume & Details Table */}
                  <div className="mt-4 p-3.5 rounded-xl bg-[#0A0C10] border border-[#1C202C] grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-[#64748B] uppercase font-bold block">Certified Volume</span>
                      <span className="text-lg font-black text-emerald-400">{credit.tonnesCO2e} tCO2e</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#64748B] uppercase font-bold block">Methodology</span>
                      <span className="text-xs font-semibold text-[#CBD5E1] truncate block">
                        {credit.metadata?.methodology || 'CDM/VCS Standard Protocol'}
                      </span>
                    </div>
                  </div>

                  {/* Specific Status Details */}
                  {isListed && (
                    <div className="mt-3 p-3 rounded-xl bg-amber-950/80 border border-amber-800 text-xs text-amber-300 flex items-center justify-between">
                      <div>
                        <span className="font-bold">Listed for Sale: </span>
                        <span className="font-mono font-bold">{credit.listingPriceEth} ETH</span>
                      </div>
                      <button
                        onClick={() => handleCancelListing(credit.id)}
                        className="px-2.5 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-amber-200 text-[11px] font-bold transition-colors border border-amber-700"
                      >
                        Cancel Listing
                      </button>
                    </div>
                  )}

                  {isRetired && (
                    <div className="mt-3 p-3 rounded-xl bg-[#0A0C10] border border-[#1C202C] text-xs text-white space-y-1">
                      <div className="flex items-center gap-1 font-bold text-purple-300">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>Offset Certificate Issued</span>
                      </div>
                      <p className="text-[11px] text-[#94A3B8]">
                        Beneficiary: <strong className="text-white">{credit.retirementBeneficiary}</strong>
                      </p>
                      <p className="text-[10px] font-mono text-emerald-400 truncate">
                        Hash: {credit.certificateHash}
                      </p>
                    </div>
                  )}

                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-[#1C202C] flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => openCreditDetails(credit.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#0A0C10] hover:bg-[#181B26] text-[#CBD5E1] border border-[#202432] transition-colors flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Details & Provenance</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {isActive && (
                      <>
                        <button
                          onClick={() => setTransferringCredit(credit)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0A0C10] hover:bg-[#181B26] text-[#CBD5E1] border border-[#202432] transition-colors flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Transfer</span>
                        </button>

                        <button
                          onClick={() => setListingCredit(credit)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white transition-colors flex items-center gap-1 border border-[#3E4861]"
                        >
                          <Tag className="w-3.5 h-3.5 text-amber-400" />
                          <span>List for Sale</span>
                        </button>

                        <button
                          onClick={() => setRetiringCredit(credit)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#181B26] hover:bg-[#202432] text-amber-300 transition-colors flex items-center gap-1 border border-[#2E3547]"
                        >
                          <Flame className="w-3.5 h-3.5 text-amber-400" />
                          <span>Retire</span>
                        </button>
                      </>
                    )}

                    {isRetired && (
                      <span className="text-xs font-bold text-purple-300 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Offset Certified</span>
                      </span>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ListCreditModal
        credit={listingCredit}
        onClose={() => setListingCredit(null)}
      />
      
      <TransferCreditModal
        credit={transferringCredit}
        onClose={() => setTransferringCredit(null)}
      />

      <RetireCreditModal
        credit={retiringCredit}
        onClose={() => setRetiringCredit(null)}
      />

      <IpfsMetadataModal
        credit={inspectingCredit}
        onClose={() => setInspectingCredit(null)}
      />

    </div>
  );
};
