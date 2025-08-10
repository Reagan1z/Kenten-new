import type { ImageSourcePropType } from "react-native"

// Local produce images
const IMG_TOMATO = require("../assets/images/tomato-placeholder.png")
const IMG_ONION = require("../assets/images/onions-placeholder.png")
const IMG_CARROT = require("../assets/images/carrots-placeholder.png")
const IMG_BANANA = require("../assets/images/banana-placeholder.png")

export type ResolvedProduct = {
  source: "local" | "off" // local catalog vs Open Food Facts
  name?: string
  brand?: string
  barcode?: string
  imageUrl?: string
  localImage?: ImageSourcePropType
  price?: number
  weight?: string
  origin?: string
  localProductId?: number // If it maps to an existing local product
}

/**
 * Try to resolve a scanned code into a product:
 * - If the string matches your local catalog codes (e.g., SAMBO_TOMATO_001), map to existing in-app items.
 * - If it's a numeric barcode (EAN/UPC), attempt Open Food Facts lookup.
 * - Otherwise, attempt a keyword-based fallback for local produce names.
 */
export async function resolveScannedProduct(data: string, type?: string): Promise<ResolvedProduct> {
  const text = String(data).trim()

  // 1) Local catalog code patterns (e.g., "SAMBO_TOMATO_001")
  const local = matchLocalCatalog(text)
  if (local) return local

  // 2) Barcode: numeric 8-14 digits (EAN/UPC/ITF)
  const isBarcode = /^[0-9]{8,14}$/.test(text)
  if (isBarcode) {
    const off = await lookupOpenFoodFacts(text)
    if (off) return off
  }

  // 3) Keyword-based fallback
  const byKeyword = matchLocalByKeyword(text)
  if (byKeyword) return byKeyword

  // Unrecognized
  return Promise.reject(new Error("Unrecognized code"))
}

function matchLocalCatalog(text: string): ResolvedProduct | null {
  const upper = text.toUpperCase()
  if (upper.includes("TOMATO")) {
    return {
      source: "local",
      name: "Burkina Tomatoes",
      brand: "SamboAgri",
      localProductId: 2, // matches PRODUCTS[1] in Home
      localImage: IMG_TOMATO,
      price: 15.67,
      weight: "3kg",
      origin: "Dormabin, Ghana",
    }
  }
  if (upper.includes("CARROT")) {
    return {
      source: "local",
      name: "Fresh Carrots",
      brand: "FarmFresh",
      localProductId: 3,
      localImage: IMG_CARROT,
      price: 12.5,
      weight: "2kg",
      origin: "Kumasi, Ghana",
    }
  }
  if (upper.includes("ONION")) {
    return {
      source: "local",
      name: "Organic Onions",
      brand: "GreenFields",
      localProductId: 4,
      localImage: IMG_ONION,
      price: 8.75,
      weight: "1.5kg",
      origin: "Accra, Ghana",
    }
  }
  if (upper.includes("BANANA")) {
    return {
      source: "local",
      name: "Fresh Banana",
      brand: "SamboAgri",
      localProductId: 1,
      localImage: IMG_BANANA,
      price: 20,
      weight: "1kg",
      origin: "Dormabin, Ghana",
    }
  }
  return null
}

function matchLocalByKeyword(text: string): ResolvedProduct | null {
  const lower = text.toLowerCase()
  if (/banana/.test(lower)) {
    return {
      source: "local",
      name: "Fresh Banana",
      brand: "SamboAgri",
      localProductId: 1,
      localImage: IMG_BANANA,
      price: 20,
      weight: "1kg",
      origin: "Dormabin, Ghana",
    }
  }
  if (/tomato|tomatoes/.test(lower)) {
    return {
      source: "local",
      name: "Burkina Tomatoes",
      brand: "SamboAgri",
      localProductId: 2,
      localImage: IMG_TOMATO,
      price: 15.67,
      weight: "3kg",
      origin: "Dormabin, Ghana",
    }
  }
  if (/carrot/.test(lower)) {
    return {
      source: "local",
      name: "Fresh Carrots",
      brand: "FarmFresh",
      localProductId: 3,
      localImage: IMG_CARROT,
      price: 12.5,
      weight: "2kg",
      origin: "Kumasi, Ghana",
    }
  }
  if (/onion/.test(lower)) {
    return {
      source: "local",
      name: "Organic Onions",
      brand: "GreenFields",
      localProductId: 4,
      localImage: IMG_ONION,
      price: 8.75,
      weight: "1.5kg",
      origin: "Accra, Ghana",
    }
  }
  return null
}

async function lookupOpenFoodFacts(barcode: string): Promise<ResolvedProduct | null> {
  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`
    const res = await fetch(url)
    if (!res.ok) return null
    const json = await res.json()
    if (json.status !== 1 || !json.product) return null

    const p = json.product
    // Normalize fields
    const name: string | undefined = p.product_name || p.generic_name || undefined
    const brand: string | undefined =
      Array.isArray(p.brands_tags) && p.brands_tags.length > 0 ? p.brands_tags[0] : p.brands
    const imageUrl: string | undefined = p.image_front_url || p.image_url || undefined
    const quantity: string | undefined = p.quantity
    const origin: string | undefined = p.origins || p.countries
    return {
      source: "off",
      name,
      brand,
      barcode,
      imageUrl,
      weight: quantity,
      origin,
    }
  } catch {
    return null
  }
}
