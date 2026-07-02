"use client";

import React, { useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sparkles, ShieldCheck, Mail, Zap, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/inbox");
    }
  }, [status, router]);

  const handleGoogleLogin = () => {
    signIn("google");
  };

  const handleMockLogin = () => {
    signIn("credentials", { username: "demo-user", password: "password" });
  };

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-400 font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
          <span>Redirecting to Mailbox...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 p-6 relative overflow-hidden select-none">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-500/10 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-violet-500/10 blur-[120px]" />

      <div className="w-full max-w-md bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-8 backdrop-blur-xl shadow-2xl flex flex-col items-center gap-6 relative z-10 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Brand Logo */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Sparkles className="w-6 h-6 text-white animate-pulse" />
        </div>

        {/* Hero Title */}
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome to MailPilot</h1>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto">
            The next-generation email client powered by an autonomous AI co-pilot that controls the UI on your behalf.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="w-full border-y border-zinc-800/60 py-4 my-2 space-y-3">
          <div className="flex items-start gap-3">
            <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-zinc-200">Natural Language Control</h3>
              <p className="text-[10px] text-zinc-550 leading-relaxed">
                Instruct the assistant to filter list views, draft responses, and open emails.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-zinc-200">Human-In-The-Loop Safety</h3>
              <p className="text-[10px] text-zinc-550 leading-relaxed">
                All critical modifications require user validation check before execution.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2.5">
          <Button
            onClick={handleGoogleLogin}
            className="w-full bg-white hover:bg-zinc-100 text-zinc-950 font-medium h-11 shadow-md gap-2 cursor-pointer transition-colors duration-150"
          >
            <Mail className="w-4 h-4" />
            Connect Gmail Account
          </Button>

          <Button
            onClick={handleMockLogin}
            variant="outline"
            className="w-full border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:bg-zinc-800 hover:text-white font-medium h-11 gap-2 cursor-pointer transition-colors duration-150"
          >
            <UserCheck className="w-4 h-4" />
            Explore with Demo Mode
          </Button>
        </div>

        {/* Footer info */}
        <span className="text-[10px] text-zinc-650 font-mono tracking-wide">
          Processity.ai Submission v1.0.0
        </span>
      </div>
    </div>
  );
}
