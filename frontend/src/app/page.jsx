'use client';

import Link from 'next/link';
import { ArrowRight, QrCode, TrendingUp, Wallet, ShieldCheck } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogo dark />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-[#071124]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-xl bg-[#071124] text-white text-sm font-semibold hover:bg-[#0f2547] transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="fintech-gradient text-white py-20 sm:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-6">
            <ShieldCheck className="w-4 h-4" />
            <span>Simple &amp; Transparent Interest Plans</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Invest Once. <span className="text-emerald-400">Earn Daily Interest.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
            Deposit your amount, choose a Daily, Weekly, or Monthly plan, and withdraw your earned interest anytime.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition-colors"
            >
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/15 border border-white/15 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Simple 3-Step How It Works */}
      <section className="py-16 sm:py-20 bg-slate-50 flex-1">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#071124]">How It Works</h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">Three easy steps to start earning.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="fintech-card p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">1. Deposit Money</h3>
              <p className="mt-2 text-sm text-slate-600">
                Scan the UPI QR code, complete your payment, and upload your screenshot.
              </p>
            </div>

            <div className="fintech-card p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">2. Choose a Plan</h3>
              <p className="mt-2 text-sm text-slate-600">
                Pick a Daily, Weekly, or Monthly plan and start earning interest on your deposit.
              </p>
            </div>

            <div className="fintech-card p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">3. Withdraw Interest</h3>
              <p className="mt-2 text-sm text-slate-600">
                Withdraw your earned interest anytime. Your original deposit stays locked for 30 days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        © {new Date().getFullYear()} All rights reserved.
      </footer>
    </div>
  );
}
