import { NextResponse } from "next/server"
import { getServerSupabase } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    // expected fields; keep flexible for your gateway
    const {
      rfidUid,
      productId,
      productName,
      quantity = 1,
      price = null,
      // backward-compat aliases:
      tagUid,
    } = body || {}

    if (!rfidUid && !tagUid) {
      return NextResponse.json({ error: "rfidUid or tagUid is required" }, { status: 400 })
    }

    const supabase = getServerSupabase()
    const { data, error } = await supabase
      .from("rfid_scan")
      .insert({
        rfid_uid: rfidUid || tagUid,
        product_id: productId || null,
        product_name: productName || null,
        quantity: Number.isFinite(quantity) ? quantity : 1,
        price: price !== null ? Number(price) : null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, scan: data })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Unknown error" }, { status: 500 })
  }
}
