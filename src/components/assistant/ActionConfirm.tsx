"use client";

import React from "react";
import { useAssistantStore } from "@/store/assistantStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Check, X } from "lucide-react";

export function ActionConfirm() {
  const { pendingAction, confirmPendingAction, cancelPendingAction } = useAssistantStore();

  const isOpen = pendingAction !== null && pendingAction.requiresConfirmation;

  const handleConfirm = () => {
    confirmPendingAction();
  };

  const handleCancel = () => {
    cancelPendingAction();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleCancel(); }}>
      <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800 text-zinc-100">
        <DialogHeader className="gap-2">
          <DialogTitle className="flex items-center gap-2 text-zinc-100 font-semibold">
            <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-500 animate-pulse">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <span>Approve AI Assistant Action?</span>
          </DialogTitle>
          <DialogDescription className="text-zinc-400 leading-relaxed text-sm pt-1">
            The AI assistant has requested to perform the following action:
          </DialogDescription>
        </DialogHeader>

        {pendingAction && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider block">
              {pendingAction.action.replace(/_/g, " ")}
            </span>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {pendingAction.description}
            </p>
          </div>
        )}

        <DialogFooter className="sm:justify-end gap-2 pt-2 border-t border-zinc-800">
          <Button
            type="button"
            variant="ghost"
            onClick={handleCancel}
            className="text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="mr-1.5 w-4 h-4" />
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10"
          >
            <Check className="mr-1.5 w-4 h-4" />
            Approve Action
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
