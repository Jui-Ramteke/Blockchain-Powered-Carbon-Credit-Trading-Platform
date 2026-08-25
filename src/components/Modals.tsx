import React, { useState } from 'react';
import { CarbonCredit, ProjectMetadata } from '../types/carbon';
import { useWeb3 } from '../context/Web3Context';
import { 
  X, 
  Tag, 
  Send, 
  Flame, 
  FileText, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Sparkles,
  ShieldCheck,
  Globe2,
  TreePine,
  Sun,
  Wind,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ListModalProps {
  credit: CarbonCredit | null;
  onClose: () => void;
}

export const ListCreditModal: React.FC<ListModalProps> = ({ credit, onClose }) => {
  const { listCreditForSale, currentAccount } = useWeb3();
  const [priceEth, setPriceEth] = useState('0.25');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!credit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const res = await listCreditForSale(credit.id, priceEth);
    setIsSubmitting(false);

    if (res.success) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#12151D] rounded-2xl shadow-2xl border border-[#202432] overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-white">
        
        {/* Modal Header */}
        <div className="bg-[#181C28] px-6 py-4 text-white flex items-center justify-between border-b border-[#202432]">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold">List Carbon Credit for Sale</h3>
          </div>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-[#0A0C10] p-4 rounded-xl border border-[#1C202C] space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-400">{credit.tokenId}</span>
                <h4 className="text-sm font-bold text-white">{credit.projectTitle}</h4>
              </div>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#1E2434] text-white border border-[#2E374D]">
                {credit.tonnesCO2e} tCO2e
              </span>
            </div>
            <p className="text-xs text-[#94A3B8]">{credit.projectType} • Vintage {credit.vintageYear}</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
              Listing Price (in simulated ETH)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.001"
                min="0.001"
                value={priceEth}
                onChange={(e) => setPriceEth(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#384157]"
                placeholder="e.g. 0.25"
              />
              <span className="absolute right-3 top-2.5 text-xs font-bold text-emerald-400 font-mono">ETH</span>
            </div>
            <p className="text-[11px] text-[#94A3B8] mt-1">
              Estimated ~${(parseFloat(priceEth || '0') * 2800 / credit.tonnesCO2e).toFixed(2)} USD per metric tonne CO2e
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-[#0A0C10] p-3 rounded-xl border border-[#1C202C] text-[11px] text-[#94A3B8] space-y-1">
            <div className="flex items-center gap-1 font-semibold text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Smart Contract State Guarantee</span>
            </div>
            <p>
              Once listed, the credit status becomes <strong className="text-amber-400">LISTED</strong>. 
              The contract locks direct transfers until either sold or cancelled by you.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:bg-[#181B26] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white shadow-xl transition-colors flex items-center gap-1.5 border border-[#3E4861]"
            >
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>{isSubmitting ? 'Confirming On-Chain...' : 'Confirm Listing'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

interface TransferModalProps {
  credit: CarbonCredit | null;
  onClose: () => void;
}

export const TransferCreditModal: React.FC<TransferModalProps> = ({ credit, onClose }) => {
  const { transferCredit, allAccounts, currentAccount } = useWeb3();
  const [recipient, setRecipient] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!credit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const res = await transferCredit(credit.id, recipient);
    setIsSubmitting(false);

    if (res.success) {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  const selectSuggestedAccount = (addr: string) => {
    setRecipient(addr);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#12151D] rounded-2xl shadow-2xl border border-[#202432] overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-white">
        
        {/* Header */}
        <div className="bg-[#181C28] px-6 py-4 text-white flex items-center justify-between border-b border-[#202432]">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold">Transfer Carbon Asset</h3>
          </div>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-[#0A0C10] p-4 rounded-xl border border-[#1C202C]">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-emerald-400">{credit.tokenId}</span>
              <span className="text-xs font-bold text-white">{credit.tonnesCO2e} Metric Tonnes</span>
            </div>
            <h4 className="text-sm font-bold text-white mt-1">{credit.projectTitle}</h4>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
              Recipient Wallet Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
              placeholder="0x..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#202432] bg-[#0A0C10] text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#384157]"
            />
          </div>

          {/* Quick Account Fillers */}
          <div>
            <span className="text-[11px] font-semibold text-[#94A3B8]">Quick Select Sandbox Wallets:</span>
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              {allAccounts
                .filter(a => a.address.toLowerCase() !== currentAccount.address.toLowerCase())
                .map(acc => (
                  <button
                    key={acc.address}
                    type="button"
                    onClick={() => selectSuggestedAccount(acc.address)}
                    className="p-2 rounded-xl text-left text-[11px] bg-[#0A0C10] hover:bg-[#181B26] border border-[#202432] transition-colors"
                  >
                    <span className="font-bold text-white block truncate">{acc.label}</span>
                    <span className="text-[10px] text-[#94A3B8] font-mono truncate block">
                      {acc.address.slice(0, 10)}...
                    </span>
                  </button>
                ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:bg-[#181B26] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white shadow-xl transition-colors flex items-center gap-1.5 border border-[#3E4861]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Transferring...' : 'Execute On-Chain Transfer'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

interface RetireModalProps {
  credit: CarbonCredit | null;
  onClose: () => void;
}

export const RetireCreditModal: React.FC<RetireModalProps> = ({ credit, onClose }) => {
  const { retireCredit, currentAccount } = useWeb3();
  const [beneficiary, setBeneficiary] = useState(currentAccount.name || 'Apex Global Enterprises');
  const [reason, setReason] = useState('Scope 1 & Scope 2 Voluntary Corporate Offset FY2026');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!credit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const res = await retireCredit(credit.id, beneficiary, reason);
    setIsSubmitting(false);

    if (res.success) {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#12151D] rounded-2xl shadow-2xl border border-[#202432] overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-white">
        
        {/* Header */}
        <div className="bg-[#181C28] px-6 py-4 text-white flex items-center justify-between border-b border-[#202432]">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold">Permanently Retire Carbon Credit</h3>
              <p className="text-[11px] text-[#94A3B8]">Cryptographic offset proof & zero double-counting guarantee</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-[#0A0C10] p-4 rounded-xl border border-[#1C202C]">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-400">{credit.tokenId}</span>
                <h4 className="text-sm font-bold text-white">{credit.projectTitle}</h4>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-[#1E2434] text-white border border-[#2E374D]">
                {credit.tonnesCO2e} tCO2e
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1">
              Methodology: {credit.metadata?.methodology || 'Standard Verified Clean Protocol'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
              Retirement Beneficiary (Organization or Individual Name)
            </label>
            <input
              type="text"
              value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value)}
              required
              placeholder="e.g. Apex Global Corp / John Doe"
              className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#384157]"
            />
            <p className="text-[11px] text-[#94A3B8] mt-0.5">This name will be permanently inscribed into the on-chain certificate.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#CBD5E1] uppercase tracking-wider mb-1">
              Offset Purpose / ESG Reason
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              placeholder="e.g. Offsetting annual corporate cloud compute carbon footprint"
              className="w-full px-3 py-2 rounded-xl border border-[#202432] bg-[#0A0C10] text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#384157]"
            />
          </div>

          {/* Permanent Warning Box */}
          <div className="bg-amber-950/80 p-3 rounded-xl border border-amber-800 text-xs text-amber-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Irreversible Smart Contract Burn Warning</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-200">
              Retirement permanently changes this token's state to <strong className="font-bold text-white">RETIRED</strong>. 
              The credit cannot be sold, transferred, or claimed again by any third party.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:bg-[#181B26] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1E2434] hover:bg-[#2A3144] text-white shadow-xl transition-colors flex items-center gap-1.5 border border-[#3E4861]"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{isSubmitting ? 'Burning on Blockchain...' : 'Burn & Generate Certificate'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

interface IpfsModalProps {
  credit: CarbonCredit | null;
  onClose: () => void;
}

export const IpfsMetadataModal: React.FC<IpfsModalProps> = ({ credit, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!credit) return null;

  const metadataJson = JSON.stringify(credit.metadata, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(metadataJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[#12151D] rounded-2xl shadow-2xl border border-[#202432] overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150 text-white">
        
        {/* Header */}
        <div className="bg-[#181C28] px-6 py-4 text-white flex items-center justify-between border-b border-[#202432] shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold">IPFS Off-Chain Metadata & Verification Evidence</h3>
              <p className="text-[11px] text-[#94A3B8] font-mono">{credit.ipfsMetadataHash}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Project Summary Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0A0C10] p-3.5 rounded-xl border border-[#1C202C] text-xs">
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Project ID</span>
              <p className="font-mono font-bold text-emerald-400">{credit.tokenId}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Country</span>
              <p className="font-bold text-white">{credit.metadata?.country || 'Global'}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Vintage</span>
              <p className="font-bold text-white">{credit.vintageYear}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Volume</span>
              <p className="font-bold text-emerald-400">{credit.tonnesCO2e} tCO2e</p>
            </div>
          </div>

          {/* Audit Verification Stamp */}
          <div className="p-3.5 bg-emerald-950/80 rounded-xl border border-emerald-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="font-bold text-emerald-300">
                  {credit.metadata?.simulatedVerificationStatus || 'Verified Protocol Standard'}
                </span>
                <p className="text-[11px] text-emerald-400/80">{credit.metadata?.verifierOrganization || 'Audited by Accredited Third Party'}</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-700 text-white uppercase border border-emerald-600">
              Audited
            </span>
          </div>

          {/* Raw JSON viewer */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#CBD5E1] uppercase tracking-wider">
                Decentralized JSON Document Payload (IPFS CID)
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#0A0C10] text-[#F1F5F9] font-mono text-[11px] overflow-x-auto leading-relaxed border border-[#202432]">
              {metadataJson}
            </pre>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-[#0E1017] px-6 py-3 border-t border-[#1C202C] flex items-center justify-between text-xs text-[#94A3B8] shrink-0">
          <span>SHA-256 Hash matches smart contract storage mapping.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#1E2434] text-white text-xs font-bold hover:bg-[#2A3144] transition-colors border border-[#3E4861]"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
};

