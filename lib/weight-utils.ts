import { createClient } from "@/lib/supabase/client"

interface WeightData {
  id: number
  weight_measured: number
  timestamp: string
}

/**
 * Fetch the latest weight measurement from the database
 * @returns Latest weight data or null if no data exists
 */
export async function getLatestWeight(): Promise<WeightData | null> {
  try {
    const response = await fetch("/api/weight")
    const result = await response.json()

    if (result.error) {
      console.error("[v0] Error fetching weight:", result.error)
      return null
    }

    return result.data || null
  } catch (error) {
    console.error("[v0] Failed to fetch latest weight:", error)
    return null
  }
}

/**
 * Post weight data to database from ESP32
 * @param weight Weight in grams
 * @returns Success status and data
 */
export async function recordWeight(weight: number): Promise<{ ok: boolean; data?: WeightData; error?: string }> {
  try {
    const response = await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: Number(weight) }),
    })

    const result = await response.json()

    if (result.error) {
      return { ok: false, error: result.error }
    }

    return { ok: true, data: result.data }
  } catch (error: any) {
    return { ok: false, error: error?.message || "Unknown error" }
  }
}

/**
 * Compare calculated weight with measured weight
 * @param calculatedWeight Expected weight in grams
 * @param measuredWeight Actual weight in grams
 * @param tolerance Allowed difference in grams (default: 50g)
 * @returns Comparison result with details
 */
export function compareWeights(
  calculatedWeight: number,
  measuredWeight: number,
  tolerance = 50,
): {
  match: boolean
  difference: number
  message: string
} {
  const difference = Math.abs(calculatedWeight - measuredWeight)
  const match = difference <= tolerance

  return {
    match,
    difference,
    message: match
      ? `✓ Weight verified! (Expected: ${calculatedWeight}g, Measured: ${measuredWeight}g, Difference: ${difference}g)`
      : `✗ Weight mismatch. Expected: ${calculatedWeight}g, Measured: ${measuredWeight}g, Difference: ${difference}g (Allowed: ±${tolerance}g). Please verify your items.`,
  }
}

/**
 * Subscribe to real-time weight updates from database
 * @param callback Function called when new weight is recorded
 * @returns Unsubscribe function
 */
export function subscribeToWeightUpdates(callback: (weight: WeightData) => void): (() => void) | null {
  try {
    const supabase = createClient()

    const channel = supabase
      .channel("weight-measure-updates")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "weight_measure",
        },
        (payload) => {
          const newWeight = payload.new as WeightData
          callback(newWeight)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  } catch (error) {
    console.error("[v0] Failed to subscribe to weight updates:", error)
    return null
  }
}

/**
 * Get all weight measurements for a specific time period
 * @param minutesBack Number of minutes to look back (default: 60)
 * @returns Array of weight measurements
 */
export async function getWeightHistory(minutesBack = 60): Promise<WeightData[]> {
  try {
    const supabase = createClient()
    const cutoffTime = new Date(Date.now() - minutesBack * 60 * 1000).toISOString()

    const { data, error } = await supabase
      .from("weight_measure")
      .select("id, weight_measured, timestamp")
      .gte("timestamp", cutoffTime)
      .order("timestamp", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching weight history:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("[v0] Failed to fetch weight history:", error)
    return []
  }
}
