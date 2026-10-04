"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { saveScrollPosition } from "@/components/providers/scroll-restoration";
import { createBrowserClient } from "@/lib/supabase/client";

const watchedTables = [
  "medicines",
  "medicine_batches",
  "sales",
  "sale_items",
  "purchases",
  "purchase_items",
  "sales_returns",
  "store_settings",
  "notifications"
];

export function RealtimeRefresh() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createBrowserClient();
    const channel = supabase.channel("medicore-live-sync");
    let refreshTimer: number | undefined;

    const scheduleRefresh = () => {
      saveScrollPosition();
      window.clearTimeout(refreshTimer);

      refreshTimer = window.setTimeout(() => {
        if (document.visibilityState === "visible") {
          router.refresh();
        }
      }, 800);
    };

    watchedTables.forEach((table) => {
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table
        },
        scheduleRefresh
      );
    });

    channel.subscribe();

    return () => {
      window.clearTimeout(refreshTimer);
      supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
