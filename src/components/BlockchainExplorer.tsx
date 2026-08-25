import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  Activity, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronRight, 
  ArrowRight, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Flame,
  FileCheck2,
  Coins,
  Radio,
  Clock
} from 'lucide-react';

export const BlockchainExplorer: React.FC = () => {
  const { transactions, events, blockNumber, contractAddress } = useWeb3();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>('ALL');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [expandedTxHash, setExpandedTxHash] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Filter events and transactions
  const filteredEvents = events.filter(evt => {
    const matchesSearch = 
      evt.txHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      JSON.stringify(evt.params).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedEventFilter === 'ALL' || evt.eventName === selectedEventFilter;
    return matchesSearch && matchesType;
  });

  const getEventBadgeColor = (name: string) => {
    switch (name) {
      case 'CreditIssued':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'CreditPurchased':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'CreditListed':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'CreditRetired':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'CreditTransferred':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'IssuerRegistered':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'ListingCancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#12151D] via-[#1A1F2C] to-[#0D1017] border border-[#202432] p-6 sm:p-8 text-white shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">On-Chain Ledger</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Blockchain Explorer & Event Log
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
              Verify cryptographic event logs, state transitions, gas consumption, and emitted topics directly from the simulated Ethereum EVM ledger.
            </p>
          </div>

          {/* Quick Network Stats */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded-2xl bg-[#0A0C10] border border-[#242B3B] space-y-1">
              <span className="text-[10px] text-[#94A3B8] block uppercase">Network Head</span>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Block #{blockNumber}</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0A0C10] border border-[#242B3B] space-y-1">
              <span className="text-[10px] text-[#94A3B8] block uppercase">Gas Price (Cancun)</span>
              <span className="text-white font-bold">21.0 Gwei</span>
            </div>
          </div>
        </div>

        {/* Contract Address Bar */}
        <div className="p-3 rounded-2xl bg-[#0A0C10]/80 border border-[#202432] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#94A3B8]">Smart Contract:</span>
            <span className="font-mono text-amber-400 font-semibold">{contractAddress}</span>
          </div>
          <button
            onClick={() => handleCopy(contractAddress, 'contract')}
            className="flex items-center gap-1 text-[#94A3B8] hover:text-white transition-colors"
          >
            {copiedHash === 'contract' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Address</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#12151D] border border-[#202432] flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search by TxHash, Event Name, Message, or Parameter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0A0C10] border border-[#282F40] text-white placeholder-[#64748B] focus:outline-hidden focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto scrollbar-none">
          <Filter className="w-4 h-4 text-[#94A3B8] shrink-0" />
          {['ALL', 'CreditIssued', 'CreditListed', 'CreditPurchased', 'CreditTransferred', 'CreditRetired', 'IssuerRegistered'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedEventFilter(t)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-medium transition-all ${
                selectedEventFilter === t
                  ? 'bg-emerald-600 text-white font-bold shadow-sm'
                  : 'bg-[#181B26] text-[#94A3B8] hover:text-white hover:bg-[#202432]'
              }`}
            >
              {t === 'ALL' ? 'All Events' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions & Emitted Events List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#94A3B8] px-1">
          <span>Displaying {filteredEvents.length} Immutable Ledger Event(s)</span>
          <span>Sorted: Latest Block First</span>
        </div>

        <div className="space-y-3">
          {filteredEvents.map((evt) => {
            const isExpanded = expandedTxHash === evt.id;
            return (
              <div 
                key={evt.id}
                className="rounded-2xl bg-[#12151D] border border-[#202432] hover:border-[#2E3547] transition-all p-4 sm:p-5 text-white shadow-xl space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  
                  {/* Top Row: Event badge, Block, TxHash */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getEventBadgeColor(evt.eventName)}`}>
                      {evt.eventName}
                    </span>
                    <span className="font-mono text-xs text-[#94A3B8] bg-[#0A0C10] px-2 py-0.5 rounded-md border border-[#202432]">
                      Block #{evt.blockNumber}
                    </span>
                    <div className="flex items-center gap-1 text-xs font-mono text-[#CBD5E1]">
                      <span>{evt.txHash.slice(0, 10)}...{evt.txHash.slice(-8)}</span>
                      <button
                        onClick={() => handleCopy(evt.txHash, evt.id)}
                        className="hover:text-white p-1"
                        title="Copy TxHash"
                      >
                        {copiedHash === evt.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#94A3B8]" />}
                      </button>
                    </div>
                  </div>

                  {/* Timestamp & Expand button */}
                  <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(evt.timestamp).toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => setExpandedTxHash(isExpanded ? null : evt.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#181B26] hover:bg-[#202432] text-white border border-[#282F40] transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Payload' : 'Inspect Log'}</span>
                      {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Event Summary Message */}
                <p className="text-xs sm:text-sm text-[#CBD5E1] font-medium leading-relaxed bg-[#0A0C10]/60 p-3 rounded-xl border border-[#1A1F2C]">
                  {evt.message}
                </p>

                {/* Expanded Parameter Details */}
                {isExpanded && (
                  <div className="pt-3 border-t border-[#202432] space-y-3 animate-in fade-in duration-150 text-xs">
                    <div className="text-[11px] font-bold text-white uppercase tracking-wider">
                      Decoded ABI Event Parameters
                    </div>
                    <div className="p-3 rounded-xl bg-[#080A0E] border border-[#1E2330] font-mono text-[11px] space-y-1.5">
                      {Object.entries(evt.params).map(([key, val]) => (
                        <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1 border-b border-[#141822] last:border-none">
                          <span className="text-[#94A3B8]">{key}:</span>
                          <span className="text-emerald-400 font-semibold break-all text-left sm:text-right">
                            {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-[#94A3B8] px-1">
                      <span>Gas Consumed: ~{Math.floor(45000 + Math.random() * 80000)} gas</span>
                      <span>Contract Target: {contractAddress.slice(0, 14)}...</span>
                      <span>Status: <strong className="text-emerald-400">1 (SUCCESS)</strong></span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
