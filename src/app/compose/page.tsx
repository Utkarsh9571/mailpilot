"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMailStore } from "@/store/mailStore";

export default function ComposePage() {
  const router = useRouter();
  const { openCompose } = useMailStore();

  useEffect(() => {
    // Open the email compose modal state in the store
    openCompose("new");
    // Seamlessly transition back to the inbox dashboard
    router.replace("/inbox");
  }, [openCompose, router]);

  return null;
}
