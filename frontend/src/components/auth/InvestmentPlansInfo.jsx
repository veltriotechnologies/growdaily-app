'use client';

import { Lock, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

export default function InvestmentPlansInfo() {
  return (
    <section className="w-full space-y-6">

      {/* Important Withdrawal Conditions */}
      <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-base text-amber-950">
              Important Withdrawal Conditions &amp; 30-Day Minimum Lock-In
            </h3>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-amber-900 list-disc pl-4">
              <li>Users can withdraw their eligible interest according to their selected plan (Daily, Weekly, or Monthly).</li>
              <li><strong>The deposited principal amount is locked for a minimum of 30 days.</strong></li>
              <li>Users cannot withdraw their original deposited amount before completing at least 30 days.</li>
              <li>After completing 30 days, users can request withdrawal of their original deposited amount, subject to the application&apos;s withdrawal approval process.</li>
              <li>Interest withdrawal and principal withdrawal are treated as <strong>two separate transactions</strong>.</li>
              <li>Please note the 30-day minimum lock-in period before making any deposit.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bilingual Instructions (English + Hindi) */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-purple-100 p-5 sm:p-6 shadow-sm">
          <h3 className="font-bold text-base text-[#2e1065] mb-3">
            Important Information – Please Read Carefully
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Choose your preferred investment plan: Daily, Weekly, or Monthly.</li>
            <li>Select your deposit amount from the available options.</li>
            <li>Interest withdrawal is available according to your selected plan.</li>
            <li>Your original deposited amount cannot be withdrawn before completing a minimum period of 30 days.</li>
            <li>After completing 30 days, you can submit a request to withdraw your original deposit.</li>
            <li>Interest withdrawals and deposit withdrawals are processed separately.</li>
            <li>Please review all plan conditions and applicable risks before depositing money.</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-purple-100 p-5 sm:p-6 shadow-sm">
          <h3 className="font-bold text-base text-[#2e1065] mb-3">
            हिंदी में महत्वपूर्ण जानकारी – कृपया ध्यानपूर्वक पढ़ें
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>अपनी पसंद का प्लान चुनें: Daily, Weekly या Monthly।</li>
            <li>उपलब्ध विकल्पों में से अपनी जमा राशि चुनें।</li>
            <li>ब्याज की निकासी आपके चुने हुए प्लान के अनुसार उपलब्ध होगी।</li>
            <li>आपकी मूल जमा राशि (Deposit Amount) कम से कम 30 दिनों तक लॉक रहेगी।</li>
            <li>30 दिन पूरे होने से पहले आप अपनी मूल जमा राशि नहीं निकाल सकते।</li>
            <li>30 दिन पूरे होने के बाद आप अपनी मूल जमा राशि निकालने के लिए अनुरोध कर सकते हैं।</li>
            <li>ब्याज की निकासी और मूल जमा राशि की निकासी अलग-अलग प्रक्रियाएं हैं।</li>
            <li>पैसे जमा करने से पहले सभी नियम और जोखिम ध्यानपूर्वक समझ लें।</li>
          </ul>
        </div>
      </div>

      {/* Financial Transparency & Risk Disclosure */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
        <ShieldAlert className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Financial Transparency &amp; Risk Disclosure
          </p>
          <p>
            All interest figures shown above are <strong>illustrative calculations</strong> only and do not represent guaranteed or risk-free returns. Actual payouts, eligibility conditions, applicable fees, and withdrawal approvals are governed by the approved investment terms in effect at the time of deposit. Please ensure independent verification of applicable legal and regulatory compliance before participating.
          </p>
        </div>
      </div>
    </section>
  );
}
