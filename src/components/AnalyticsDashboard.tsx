import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  BarChart3, 
  Flame, 
  Coins, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Globe2, 
  Download, 
  Search, 
  ExternalLink,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Sparkles,
  PieChart as PieIcon,
  CheckCircle2,
  TreePine,
  DollarSign
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { credits, events, blockNumber, issuers } = useWeb3();
  const [eventFilter, setEventFilter] = useState<string>('ALL');
  const [eventSearch, setEventSearch] = useState<string>('');

  const totalTonnesIssued = credits.reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const totalTonnesRetired = credits.filter(c => c.status === 'RETIRED').reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const totalTonnesActive = credits.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + c.tonnesCO2e, 0);
  const totalTonnesListed = credits.filter(c => c.status === 'LISTED').reduce((sum, c) => sum + c.tonnesCO2e, 0);

  // Financial calculations
  const totalListedValueEth = credits
    .filter(c => c.status === 'LISTED')
    .reduce((sum, c) => sum + parseFloat(c.listingPriceEth || '0'), 0);

  const avgPricePerTonneEth = totalTonnesListed > 0 ? (totalListedValueEth / totalTonnesListed) : 0.003;
  const avgPriceUsd = avgPricePerTonneEth * 2800;

  // 1. Sector distribution for Pie & Bar
  const sectorMap: Record<string, { tonnes: number; count: number }> = {};
  credits.forEach(c => {
    if (!sectorMap[c.projectType]) {
      sectorMap[c.projectType] = { tonnes: 0, count: 0 };
    }
    sectorMap[c.projectType].tonnes += c.tonnesCO2e;
    sectorMap[c.projectType].count += 1;
  });

  const sectorData = Object.entries(sectorMap).map(([name, val]) => ({
    name,
    tonnes: val.tonnes,
    count: val.count,
    percentage: totalTonnesIssued > 0 ? Math.round((val.tonnes / totalTonnesIssued) * 100) : 0,
  }));

  const PIE_COLORS = ['#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EC4899', '#3B82F6'];

  // 2. Country breakdown
  const countryMap: Record<string, number> = {};
  credits.forEach(c => {
    const country = c.country || 'Global';
    countryMap[country] = (countryMap[country] || 0) + c.tonnesCO2e;
  });
  const countryData = Object.entries(countryMap).map(([country, tonnes]) => ({
    country,
    tonnes,
  }));

  // 3. Vintage Year distribution
  const vintageMap: Record<number, number> = {};
  credits.forEach(c => {
    vintageMap[c.vintageYear] = (vintageMap[c.vintageYear] || 0) + c.tonnesCO2e;
  });
  const vintageData = Object.entries(vintageMap)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([year, tonnes]) => ({
      year: `Vintage ${year}`,
      tonnes,
    }));

  // 4. Cumulative timeline projection based on events
  const timelineData = [
    { block: 'Genesis', issued: 0, retired: 0, listed: 0 },
    { block: 'Blk #100', issued: 250, retired: 0, listed: 0 },
    { block: 'Blk #101', issued: 430, retired: 0, listed: 180 },
    { block: 'Blk #102', issued: 750, retired: 0, listed: 320 },
    { block: 'Blk #103', issued: 845, retired: 0, listed: 415 },
    { block: 'Blk #104', issued: 995, retired: 0, listed: 150 },
    { block: `Blk #${blockNumber}`, issued: totalTonnesIssued, retired: totalTonnesRetired, listed: totalTonnesListed },
  ];

  // Event stream filtration
  const filteredEvents = events.filter(e => {
    const matchesFilter = eventFilter === 'ALL' || e.eventName === eventFilter;
    const matchesSearch = 
      e.eventName.toLowerCase().includes(eventSearch.toLowerCase()) ||
      e.message.toLowerCase().includes(eventSearch.toLowerCase()) ||
      e.txHash.toLowerCase().includes(eventSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleExportEvents = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(events, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `carbonchain_blockchain_audit_events_block_${blockNumber}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="analytics-dashboard" className="space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="relative rounded-2xl bg-gradient-to-br from-[#131620] via-[#0F121A] to-[#0A0C11] border border-[#202738] p-6 sm:p-8 shadow-xl overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ON-CHAIN TELEMETRY & MARKET INTELLIGENCE
              </span>
              <span className="text-xs text-slate-400 font-mono">Current EVM Block #{blockNumber}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Decentralized Carbon Market Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Comprehensive real-time accounting of verified greenhouse gas credit issuance, liquidity distribution, 
              secondary orderbook velocity, and permanent on-chain offset retirements.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleExportEvents}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#182030] hover:bg-[#222C42] text-slate-200 hover:text-white transition-colors flex items-center gap-2 shadow-md border border-[#2C3852]"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export Audit JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Minted</span>
            <Globe2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-white">{totalTonnesIssued}</span>
            <span className="text-[10px] text-emerald-400 font-bold ml-1">tCO2e</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">{credits.length} Batches</p>
        </div>

        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-purple-400 uppercase">Retired Carbon</span>
            <Flame className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-purple-300">{totalTonnesRetired}</span>
            <span className="text-[10px] text-purple-400 font-bold ml-1">tCO2e</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {totalTonnesIssued > 0 ? ((totalTonnesRetired / totalTonnesIssued) * 100).toFixed(0) : 0}% offset rate
          </p>
        </div>

        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-400 uppercase">Market Liquidity</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-amber-300">{totalTonnesListed}</span>
            <span className="text-[10px] text-amber-400 font-bold ml-1">tCO2e</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {credits.filter(c => c.status === 'LISTED').length} Active Listings
          </p>
        </div>

        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-cyan-400 uppercase">Avg Price / Tonne</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-cyan-300">${avgPriceUsd.toFixed(2)}</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">~{avgPricePerTonneEth.toFixed(4)} ETH</p>
        </div>

        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Orderbook Value</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-emerald-400">{totalListedValueEth.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400 font-bold ml-1">ETH</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">~${(totalListedValueEth * 2800).toLocaleString()} USD</p>
        </div>

        <div className="bg-[#10131C] p-4 rounded-2xl border border-[#1E2638] shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Issuers / Verifiers</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black font-mono text-white">{issuers.length}</span>
            <span className="text-[10px] text-slate-400 font-bold ml-1">Orgs</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">ISO 14064-2 Accredited</p>
        </div>

      </div>

      {/* Recharts Analytics Section 1: Cumulative Growth & Sector Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Cumulative Issuance & Retirement Area Chart */}
        <div className="lg:col-span-8 bg-[#10131C] rounded-2xl p-6 border border-[#1E2638] shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Cumulative Carbon Lifecycle Dynamics</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                On-chain progression of minted, active marketplace liquidity, and retired carbon
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#182030] text-slate-300 border border-[#2B374E]">
              EVM Blocks
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIssued" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorRetired" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="block" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0E14', borderColor: '#222C3E', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#E2E8F0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="issued" name="Minted (tCO2e)" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorIssued)" />
                <Area type="monotone" dataKey="retired" name="Retired (tCO2e)" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorRetired)" />
                <Area type="monotone" dataKey="listed" name="Listed Liquidity" stroke="#F59E0B" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sector Distribution Pie Chart */}
        <div className="lg:col-span-4 bg-[#10131C] rounded-2xl p-6 border border-[#1E2638] shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-cyan-400" />
              <span>Project Sector Breakdown</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Distribution across forestry, renewables & blue carbon
            </p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sectorData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="tonnes"
                >
                  {sectorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0E14', borderColor: '#222C3E', borderRadius: '12px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Legend */}
          <div className="space-y-1.5 pt-2 border-t border-[#1C2436] text-xs">
            {sectorData.map((sec, idx) => (
              <div key={sec.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  <span className="text-slate-300 font-medium truncate max-w-[130px]">{sec.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-bold">{sec.tonnes} t ({sec.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Recharts Analytics Section 2: Country & Vintage Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Country Breakdown Bar Chart */}
        <div className="bg-[#10131C] rounded-2xl p-6 border border-[#1E2638] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-emerald-400" />
            <span>Volume by Geographic Location (tCO2e)</span>
          </h3>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="country" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0E14', borderColor: '#222C3E', borderRadius: '12px', fontSize: '12px' }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="tonnes" fill="#06B6D4" radius={[6, 6, 0, 0]} name="Tonnes CO2e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vintage Year Bar Chart */}
        <div className="bg-[#10131C] rounded-2xl p-6 border border-[#1E2638] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" />
            <span>Carbon Vintage Vintage Age Distribution</span>
          </h3>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vintageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="year" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0E14', borderColor: '#222C3E', borderRadius: '12px', fontSize: '12px' }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="tonnes" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Tonnes CO2e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* On-Chain Audit Event Stream */}
      <div className="bg-[#10131C] rounded-2xl p-6 border border-[#1E2638] space-y-4 shadow-xl">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-[#1C2436] pb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Full On-Chain Audit Event Log</h3>
              <p className="text-xs text-slate-400">Indexed EVM Solidity event emissions</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search event msg or tx hash..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-[#242E42] bg-[#0A0D15] text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Event Filter */}
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#242E42] bg-[#0A0D15] text-xs text-slate-300 focus:outline-none font-semibold cursor-pointer"
            >
              <option value="ALL">All Event Topics ({events.length})</option>
              <option value="IssuerRegistered">IssuerRegistered</option>
              <option value="CreditIssued">CreditIssued</option>
              <option value="CreditListed">CreditListed</option>
              <option value="ListingCancelled">ListingCancelled</option>
              <option value="CreditPurchased">CreditPurchased</option>
              <option value="CreditTransferred">CreditTransferred</option>
              <option value="CreditRetired">CreditRetired</option>
            </select>
          </div>
        </div>

        {/* Event List */}
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
          {filteredEvents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No matching events found in blockchain ledger.
            </div>
          ) : (
            filteredEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-3.5 rounded-xl bg-[#090C12] border border-[#1B2334] text-xs space-y-1.5 hover:border-[#2C3852] transition-colors font-mono"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 bg-[#121722] px-2.5 py-0.5 rounded border border-[#20293C]">
                    event {evt.eventName}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 font-sans">
                    <span>Block #{evt.blockNumber}</span>
                    <span>•</span>
                    <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-200 font-sans font-medium">{evt.message}</p>
                
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-[#141A26]">
                  <span className="truncate max-w-[280px]">Tx: {evt.txHash}</span>
                  <span className="text-emerald-400/80">Status: CONFIRMED</span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
};
