import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  ExternalLink, 
  X, 
  Fuel, 
  Layers, 
  Zap, 
  ArrowRightLeft,
  FileCheck2,
  ShieldCheck,
  Clock,
  Hash
} from 'lucide-react';

interface TransactionReceiptModalProps {
  onViewExplorer?: (txHash?: string) => void;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({ onViewExplorer }) => {
  const { latestReceipt, showReceiptModal, closeReceiptModal, contractAddress } = useWeb3();
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);

  if (!showReceiptModal || !latestReceipt) return null;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(latestReceipt.txHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleCopyContract = () => {
    navigator.clipboard.writeText(contractAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  const isSuccess = latestReceipt.status === 'SUCCESS';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        id="transaction-receipt-modal"
        className="bg-[#12151E] border border-[#2A3146] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden text-slate-200 animate-scaleUp"
      >
        {/* Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${
          isSuccess 
            ? 'bg-emerald-950/40 border-emerald-900/50 text-emerald-400' 
            : 'bg-red-950/40 border-red-900/50 text-red-400'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isSuccess ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {isSuccess ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight text-white">
                  {isSuccess ? 'TRANSACTION CONFIRMED' : 'TRANSACTION REVERTED'}
                </h3>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full font-bold ${
                  isSuccess ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'
                }`}>
                  {latestReceipt.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                EVM Hardhat Node #31337 • Block #{latestReceipt.blockNumber}
              </p>
            </div>
          </div>
          <button
            onClick={closeReceiptModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#202738] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          {/* Method / Function Executed */}
          <div className="bg-[#0A0D14] p-3.5 rounded-xl border border-[#1F2638]">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Method Signature
            </span>
            <div className="font-mono text-sm text-emerald-300 font-semibold break-all bg-[#121622] px-3 py-2 rounded-lg border border-[#252E44]">
              {latestReceipt.functionName}
            </div>
          </div>

          {/* Details & Note */}
          {latestReceipt.detailsNote && (
            <div className="text-xs text-slate-300 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-xl flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{latestReceipt.detailsNote}</span>
            </div>
          )}

          {/* Key Hash & Addresses */}
          <div className="space-y-2.5">
            {/* Tx Hash */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 bg-[#171B26] rounded-xl border border-[#242C3F] text-xs">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-slate-400" /> Tx Hash
              </span>
              <div className="flex items-center gap-2 font-mono text-slate-200">
                <span className="truncate max-w-[240px] sm:max-w-[280px]" title={latestReceipt.txHash}>
                  {latestReceipt.txHash}
                </span>
                <button
                  onClick={handleCopyHash}
                  className="p-1 rounded bg-[#202738] hover:bg-[#2C364E] text-slate-300 hover:text-white transition-colors"
                  title="Copy Transaction Hash"
                >
                  {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* From Address */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 bg-[#171B26] rounded-xl border border-[#242C3F] text-xs">
              <span className="text-slate-400 font-medium">From (msg.sender)</span>
              <span className="font-mono text-slate-200">{latestReceipt.from}</span>
            </div>

            {/* To Address / Contract */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 bg-[#171B26] rounded-xl border border-[#242C3F] text-xs">
              <span className="text-slate-400 font-medium">To (Smart Contract)</span>
              <div className="flex items-center gap-2 font-mono text-slate-200">
                <span className="text-emerald-400">{contractAddress}</span>
                <button
                  onClick={handleCopyContract}
                  className="p-1 rounded bg-[#202738] hover:bg-[#2C364E] text-slate-300 hover:text-white transition-colors"
                  title="Copy Contract Address"
                >
                  {copiedContract ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Grid Stats: Gas, Block, Event, Timestamp */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="bg-[#0D1017] p-2.5 rounded-xl border border-[#1F2638]">
              <span className="text-[10px] text-slate-400 block mb-0.5">Block Number</span>
              <span className="font-mono font-bold text-sm text-white">#{latestReceipt.blockNumber}</span>
            </div>
            <div className="bg-[#0D1017] p-2.5 rounded-xl border border-[#1F2638]">
              <span className="text-[10px] text-slate-400 block mb-0.5">Gas Used</span>
              <span className="font-mono font-bold text-sm text-amber-400">{latestReceipt.gasUsed.toLocaleString()}</span>
            </div>
            <div className="bg-[#0D1017] p-2.5 rounded-xl border border-[#1F2638]">
              <span className="text-[10px] text-slate-400 block mb-0.5">Gas Price</span>
              <span className="font-mono font-bold text-sm text-slate-200">{latestReceipt.gasPriceGwei} Gwei</span>
            </div>
            <div className="bg-[#0D1017] p-2.5 rounded-xl border border-[#1F2638]">
              <span className="text-[10px] text-slate-400 block mb-0.5">Simulated Fee</span>
              <span className="font-mono font-bold text-sm text-emerald-400">{latestReceipt.simulatedFeeEth} ETH</span>
            </div>
          </div>

          {/* Emitted Events */}
          {latestReceipt.emittedEventName && (
            <div className="bg-[#0A0D14] p-3 rounded-xl border border-[#1F2638] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-400">Emitted Solidity Event:</span>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-md">
                event {latestReceipt.emittedEventName}(...)
              </span>
            </div>
          )}

          {/* Balance Changes if applicable */}
          {latestReceipt.balanceChanges && latestReceipt.balanceChanges.length > 0 && (
            <div className="bg-[#0A0D14] p-3.5 rounded-xl border border-[#1F2638] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <ArrowRightLeft className="w-4 h-4 text-blue-400" />
                <span>Simulated ETH Balance Settlement</span>
              </div>
              <div className="space-y-1.5">
                {latestReceipt.balanceChanges.map((change, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#141824] border border-[#232B3E]">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-200">{change.label}:</span>
                      <span className="font-mono text-[11px] text-slate-400">{change.account.slice(0, 8)}...</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className={`font-bold ${change.deltaEth.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {change.deltaEth}
                      </span>
                      <span className="text-slate-400 text-[11px]">({change.newBalanceEth} ETH)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-2.5 rounded-xl bg-[#141824] border border-[#20273A] text-[11px] text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-300">State Mutation: </span>
            This state change has been committed to the simulated Ethereum ledger in accordance with the 
            Checks-Effects-Interactions pattern.
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#0A0C12] border-t border-[#1F2638] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCopyHash}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#181D2B] hover:bg-[#22293D] border border-[#2E374E] text-slate-200 transition-colors"
          >
            {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedHash ? 'Hash Copied!' : 'Copy Tx Hash'}</span>
          </button>

          <div className="flex items-center gap-2">
            {onViewExplorer && (
              <button
                onClick={() => {
                  closeReceiptModal();
                  onViewExplorer(latestReceipt.txHash);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View in Explorer</span>
              </button>
            )}

            <button
              onClick={closeReceiptModal}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2A3348] hover:bg-[#343F59] text-white transition-colors"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
