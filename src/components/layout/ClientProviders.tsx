"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { CopilotKit } from "@copilotkit/react-core";
import { CopilotSidebar } from "@copilotkit/react-ui";
import { Toaster } from "@/components/ui/sonner";
import { CopilotBindings } from "@/components/assistant/CopilotBindings";
import { ActionConfirm } from "@/components/assistant/ActionConfirm";
import { MailCompose } from "@/components/mail/MailCompose";
import "@copilotkit/react-ui/styles.css";

interface ClientProvidersProps {
  children: React.ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <SessionProvider>
      <CopilotKit runtimeUrl="/api/copilot">
        <CopilotSidebar
          defaultOpen={true}
          clickOutsideToClose={false}
          instructions="You are MailPilot, an advanced AI email co-pilot. You can navigate, compose emails, filter the list, and open emails on behalf of the user by updating the Zustand store."
        >
          <CopilotBindings />
          <ActionConfirm />
          <MailCompose />
          {children}
          <Toaster position="top-right" richColors />
        </CopilotSidebar>
      </CopilotKit>
    </SessionProvider>
  );
}
