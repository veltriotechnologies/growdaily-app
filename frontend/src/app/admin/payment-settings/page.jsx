'use client';

import { useEffect, useState } from 'react';
import { QrCode, UploadCloud, Smartphone, FileText, CheckCircle2, PauseCircle, Trash2 } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { useToast } from '@/context/ToastContext';
import { ASSET_BASE_URL } from '@/services/api';

export default function AdminPaymentSettingsPage() {
  const [upiId, setUpiId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [depositsEnabled, setDepositsEnabled] = useState(true);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [qrFile, setQrFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    adminService
      .getPaymentSettings()
      .then((res) => {
        const cfg = res.data || res;
        if (cfg) {
          setUpiId(cfg.upiId || '');
          setInstructions(cfg.instructions || '');
          setContactNumber((cfg.contactNumber || '').replace(/^\+91\s*/, '').replace(/\D/g, '').slice(0, 10));
          setDepositsEnabled(cfg.depositsEnabled ?? true);
          setQrCodeUrl(cfg.qrCodeUrl || '');
        }
      })
      .catch(() => {});
  }, []);

  const handleDeleteQr = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('upiId', upiId);
      fd.append('instructions', instructions);
      fd.append('contactNumber', contactNumber ? `+91 ${contactNumber}` : '');
      fd.append('depositsEnabled', String(depositsEnabled));
      fd.append('removeQr', 'true');
      await adminService.updatePaymentSettings(fd);
      setQrCodeUrl('');
      setQrFile(null);
      setPreviewUrl('');
      toast.success('QR code removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove QR code');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (file) => {
    setQrFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('upiId', upiId);
      fd.append('instructions', instructions);
      fd.append('contactNumber', contactNumber ? `+91 ${contactNumber}` : '');
      fd.append('depositsEnabled', String(depositsEnabled));
      if (qrFile) fd.append('qrCode', qrFile);
      const res = await adminService.updatePaymentSettings(fd);
      const updated = res.data || res;
      if (updated?.qrCodeUrl) setQrCodeUrl(updated.qrCodeUrl);
      setQrFile(null);
      setPreviewUrl('');
      toast.success('Payment QR settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const displayQr =
    previewUrl ||
    (qrCodeUrl
      ? qrCodeUrl.startsWith('http')
        ? qrCodeUrl
        : `${ASSET_BASE_URL}${qrCodeUrl.startsWith('/') ? '' : '/'}${qrCodeUrl}`
      : '');

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      {/* Settings Form */}
      <div className="fintech-card p-6 space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Payment QR &amp; UPI Settings</h2>
            <p className="text-xs text-slate-500">Configure the official UPI ID and QR code shown to customers.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Official UPI ID</label>
            <input
              type="text"
              required
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="merchant@upi"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Support Contact Number</label>
            <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500">
              <span className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 border-r border-slate-200 text-sm font-semibold text-slate-600 select-none shrink-0">
                <Smartphone className="w-4 h-4 text-slate-400" /> +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Payment Instructions</label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Scan QR, complete payment, and enter the 12-digit UTR number."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Upload New QR Code Image</label>
            <label className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/30 cursor-pointer transition-colors">
              <UploadCloud className="w-7 h-7 text-slate-400 mb-1.5" />
              <span className="text-xs font-semibold text-slate-700">
                {qrFile ? qrFile.name : 'Click to upload QR code (PNG / JPG)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-sm font-semibold text-slate-900">Enable Customer Deposits</p>
              <p className="text-xs text-slate-500">Allow users to submit new deposit requests</p>
            </div>
            <input
              type="checkbox"
              checked={depositsEnabled}
              onChange={(e) => setDepositsEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-6 rounded-xl bg-[#071124] text-white font-semibold text-sm hover:bg-[#0f2547] disabled:opacity-60 transition-colors"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>

      {/* Live Customer Preview */}
      <div className="fintech-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 whitespace-nowrap">Live Customer Preview</h3>
          <div className="flex items-center gap-2 shrink-0">
            {displayQr && (
              <button
                type="button"
                onClick={handleDeleteQr}
                disabled={saving}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete QR
              </button>
            )}
            {depositsEnabled ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" /> Deposits Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
              <PauseCircle className="w-3.5 h-3.5" /> Deposits Paused
            </span>
          )}
          </div>
        </div>

        <div className="flex justify-center p-5 bg-white rounded-2xl border border-purple-100 shadow-inner">
          {displayQr ? (
            <img src={displayQr} alt="QR Preview" className="w-full max-w-[240px] h-auto object-contain" />
          ) : (
            <div className="w-60 h-60 flex flex-col items-center justify-center text-slate-400 text-xs text-center">
              <QrCode className="w-14 h-14 mb-2" />
              No QR code uploaded yet
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs text-slate-500">Official UPI ID</p>
          <p className="font-mono font-semibold text-sm text-slate-900 mt-0.5">{upiId || '—'}</p>
        </div>

        {instructions && (
          <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {instructions}
          </p>
        )}
      </div>
    </div>
  );
}
