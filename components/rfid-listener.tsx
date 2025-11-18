"use client"

import { useEffect } from "react"
import { getBrowserSupabase } from "@/lib/supabase/client"

type RFIDListenerProps = {
  // narrow realtime to a specific session/customer if you want
  sessionId?: string
  onScan?: (scan: {
    id: string
    rfid_uid: string
    product_id: string | null
    product_name: string | null
    quantity: number
    price: number | null
    timestamp: string
  }) => void
}

export default function RFIDListener({ sessionId, onScan }: RFIDListenerProps) {
  useEffect(() => {
    const supabase = getBrowserSupabase()

    // Build filter only when sessionId provided, otherwise receive all inserts
    const filter = sessionId ? `session_id=eq.${sessionId}` : undefined

    const channel = supabase
      .channel("rfid-scan-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "rfid_scan", filter }, (payload: any) => {
        // payload.new contains the inserted row
        onScan?.(payload.new)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [sessionId, onScan])

  // No UI needed; this component just wires events to your page
  return null
}
