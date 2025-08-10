"use client"

import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { memo, useEffect, useMemo, useRef, useState } from "react"
import {
  Animated,
  Dimensions,
  FlatList,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Vibration,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive helpers
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Local product images
const IMG_TOMATO = require("../assets/images/tomato-placeholder.png")
const IMG_ONION = require("../assets/images/onions-placeholder.png")
const IMG_CARROT = require("../assets/images/carrots-placeholder.png")
const IMG_BANANA = require("../assets/images/banana-placeholder.png")

function getProductImage(name: string) {
  if (/banana/i.test(name)) return IMG_BANANA
  if (/tomato/i.test(name)) return IMG_TOMATO
  if (/carrot/i.test(name)) return IMG_CARROT
  return IMG_ONION
}

type CatalogCategory = "Fruits" | "Vegetables" | "Grains" | "Packaged Goods"

// Banner images (Ken Burns)
const BANNERS = [
  {
    id: 1,
    title: "Fresh from the Farm",
    subtitle: "Shop produce directly from growers",
    tag: "Local Markets",
    image: require("../assets/images/crop-banner-4.png"),
  },
  {
    id: 2,
    title: "Organic Essentials",
    subtitle: "Cleaner inputs, better yields",
    tag: "Green Inputs",
    image: require("../assets/images/crop-banner-5.png"),
  },
  {
    id: 3,
    title: "Trusted Equipment",
    subtitle: "Work smarter, not harder",
    tag: "Top Brands",
    image: require("../assets/images/crop-banner-3.png"),
  },
]

// Sample products for the category page
type Product = {
  id: number
  name: string
  price: number
  weight: string
  seller: string
  location: string
  verified: boolean
  liked: boolean
  inStock: boolean
  preOrder: boolean
  isDiscounted: boolean
  freeDelivery: boolean
  bestSeller: boolean
  newArrival: boolean
  featured: boolean
  category: CatalogCategory
}

const CATEGORY_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    liked: false,
    inStock: true,
    preOrder: false,
    isDiscounted: true,
    freeDelivery: false,
    bestSeller: true,
    newArrival: false,
    featured: true,
    category: "Fruits",
  },
  {
    id: 2,
    name: "Burkina Tomatoes",
    price: 15,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    liked: false,
    inStock: true,
    preOrder: false,
    isDiscounted: false,
    freeDelivery: true,
    bestSeller: false,
    newArrival: true,
    featured: false,
    category: "Vegetables",
  },
  {
    id: 3,
    name: "Fresh Carrots",
    price: 12.5,
    weight: "2kg",
    seller: "FarmFresh",
    location: "Kumasi, Ghana",
    verified: true,
    liked: false,
    inStock: true,
    preOrder: false,
    isDiscounted: false,
    freeDelivery: false,
    bestSeller: true,
    newArrival: false,
    featured: false,
    category: "Vegetables",
  },
  {
    id: 4,
    name: "Organic Onions",
    price: 8.75,
    weight: "1.5kg",
    seller: "GreenFields",
    location: "Accra, Ghana",
    verified: true,
    liked: false,
    inStock: false,
    preOrder: true,
    isDiscounted: true,
    freeDelivery: true,
    bestSeller: false,
    newArrival: true,
    featured: true,
    category: "Vegetables",
  },
  {
    id: 5,
    name: "Whole Grain Maize",
    price: 35,
    weight: "5kg",
    seller: "AgriCo",
    location: "Tamale, Ghana",
    verified: false,
    liked: false,
    inStock: true,
    preOrder: false,
    isDiscounted: false,
    freeDelivery: false,
    bestSeller: false,
    newArrival: false,
    featured: true,
    category: "Grains",
  },
  {
    id: 6,
    name: "Packaged Rice (Jasmine)",
    price: 52,
    weight: "10kg",
    seller: "RiceHub",
    location: "Accra, Ghana",
    verified: true,
    liked: false,
    inStock: true,
    preOrder: false,
    isDiscounted: true,
    freeDelivery: true,
    bestSeller: true,
    newArrival: false,
    featured: true,
    category: "Packaged Goods",
  },
]

// Filter state
type PricePreset = "All" | "Below GH₵10" | "GH₵10–GH₵30" | "Above GH₵30" | null

type Filters = {
  categories: Set<CatalogCategory>
  price: { min: number; max: number }
  pricePreset: PricePreset
  popularity: Set<"Best selling" | "New arrivals" | "Featured">
  discountedOnly: boolean
  freeDeliveryOnly: boolean
  inStockOnly: boolean
  preOrderOnly: boolean
}

const MIN_PRICE = 0
const MAX_PRICE = 100
const INITIAL_FILTERS: Filters = {
  categories: new Set<CatalogCategory>(),
  price: { min: MIN_PRICE, max: MAX_PRICE },
  pricePreset: "All",
  popularity: new Set(),
  discountedOnly: false,
  freeDeliveryOnly: false,
  inStockOnly: false,
  preOrderOnly: false,
}

// Product card
const ProductCard = memo(function ProductCard({
  item,
  liked,
  onLike,
  onPress,
}: {
  item: Product
  liked: boolean
  onLike: () => void
  onPress: () => void
}) {
  const imgOpacity = useRef(new Animated.Value(0)).current
  const onImageLoaded = () => {
    Animated.timing(imgOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start()
  }
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <View style={styles.productCard}>
        <View style={styles.productImageContainer}>
          <View style={styles.productImageWrapper}>
            <Animated.Image
              source={getProductImage(item.name)}
              onLoad={onImageLoaded}
              style={[styles.productImage, { opacity: imgOpacity }]}
              resizeMode="cover"
            />
          </View>
          <TouchableOpacity style={styles.likeButton} onPress={onLike} activeOpacity={0.7}>
            <Ionicons name={liked ? "heart" : "heart-outline"} size={responsiveFontSize(16)} color={liked ? "#E74C3C" : "#35682E"} />
          </TouchableOpacity>
        </View>

        <View style={styles.productInfo}>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{item.seller}</Text>
            {item.verified && <Ionicons name="checkmark-circle" size={responsiveFontSize(12)} color="#FBC02D" />}
          </View>
          <View style={styles.locationInfo}>
            <Ionicons name="location-outline" size={responsiveFontSize(8)} color="rgba(0, 0, 0, 0.9)" />
            <Text style={styles.locationText}>{item.location}</Text>
          </View>
          <Text style={styles.productName}>{item.name}</Text>
          <View style={styles.priceInfo}>
            <Text style={styles.currencySymbol}>₵</Text>
            <Text style={styles.price}>{item.price}</Text>
          </View>
          <Text style={styles.weight}>{item.weight}</Text>
          <TouchableOpacity style={styles.buyButton} onPress={onLike} activeOpacity={0.8}>
            <Text style={styles.buyButtonText}>Buy Now</Text>
            <Ionicons name="bag" size={responsiveFontSize(14)} color="#FBC02D" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  )
})

interface CategoryScreenProps {
  categoryName?: string
  onBack?: () => void
}

export default function CategoryScreen({ categoryName = "Fruits", onBack }: CategoryScreenProps) {
  const insets = useSafeAreaInsets()
  const [searchQuery, setSearchQuery] = useState("")
  const [likedProducts, setLikedProducts] = useState<number[]>([])
  const [cartCount] = useState(13)
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)

  // Banner Ken Burns (image-only zoom)
  const bannerImageScale = useRef(new Animated.Value(1)).current
  const bannerImageOpacity = useRef(new Animated.Value(1)).current
  useEffect(() => {
    bannerImageScale.setValue(1)
    bannerImageOpacity.setValue(0.92)
    Animated.parallel([
      Animated.timing(bannerImageScale, { toValue: 1.06, duration: 4200, useNativeDriver: true }),
      Animated.timing(bannerImageOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start()
    const t = setTimeout(() => setCurrentBannerIndex((p) => (p + 1) % BANNERS.length), 4400)
    return () => clearTimeout(t)
  }, [currentBannerIndex])

  // Entrance
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start()
  }, [])

  // Bottom Sheet Filter
  const [showSheet, setShowSheet] = useState(false)
  const sheetTranslateY = useRef(new Animated.Value(screenHeight)).current
  const backdropOpacity = useRef(new Animated.Value(0)).current
  const SHEET_HEIGHT = Math.min(screenHeight * 0.78, 640)

  const openSheet = () => {
    setShowSheet(true)
    Animated.parallel([
      Animated.timing(sheetTranslateY, { toValue: screenHeight - SHEET_HEIGHT, duration: 250, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start()
  }
  const closeSheet = () => {
    Animated.parallel([
      Animated.timing(sheetTranslateY, { toValue: screenHeight, duration: 240, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 0, duration: 240, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) setShowSheet(false)
    })
  }

  // Drag to close
  const dragY = useRef(0).current
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6,
      onPanResponderMove: (_, g) => {
        const newY = Math.max(0, g.dy)
        sheetTranslateY.setValue(screenHeight - SHEET_HEIGHT + newY)
        backdropOpacity.setValue(Math.max(0, 1 - newY / SHEET_HEIGHT))
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > SHEET_HEIGHT * 0.25) {
          closeSheet()
        } else {
          Animated.parallel([
            Animated.timing(sheetTranslateY, { toValue: screenHeight - SHEET_HEIGHT, duration: 200, useNativeDriver: true }),
            Animated.timing(backdropOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]).start()
        }
      },
    }),
  ).current

  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS)

  // Price slider state
  const [trackWidth, setTrackWidth] = useState(responsiveWidth(80))
  const leftX = useRef(new Animated.Value(0)).current
  const rightX = useRef(new Animated.Value(0)).current

  const posToPrice = (x: number) => {
    const ratio = Math.min(1, Math.max(0, x / trackWidth))
    return Math.round(MIN_PRICE + ratio * (MAX_PRICE - MIN_PRICE))
  }
  const priceToPos = (price: number) => {
    const ratio = (price - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)
    return ratio * trackWidth
  }

  // Sync slider with filters
  useEffect(() => {
    leftX.setValue(priceToPos(filters.price.min))
    rightX.setValue(priceToPos(filters.price.max))
  }, [trackWidth])

  useEffect(() => {
    leftX.setValue(priceToPos(filters.price.min))
    rightX.setValue(priceToPos(filters.price.max))
  }, [filters.price.min, filters.price.max])

  const MIN_GAP = 12
  const leftResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 3,
      onPanResponderMove: (_, g) => {
        const newLeft = Math.min(Math.max(0, g.dx + priceToPos(filters.price.min)), (rightX as any)._value - MIN_GAP)
        leftX.setValue(newLeft)
        const p = posToPrice(newLeft)
        setFilters((prev) => ({ ...prev, price: { ...prev.price, min: p }, pricePreset: null }))
      },
    }),
  ).current

  const rightResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 3,
      onPanResponderMove: (_, g) => {
        const newRight = Math.max(Math.min(trackWidth, g.dx + priceToPos(filters.price.max)), (leftX as any)._value + MIN_GAP)
        rightX.setValue(newRight)
        const p = posToPrice(newRight)
        setFilters((prev) => ({ ...prev, price: { ...prev.price, max: p }, pricePreset: null }))
      },
    }),
  ).current

  const applyPricePreset = (preset: PricePreset) => {
    let min = MIN_PRICE
    let max = MAX_PRICE
    if (preset === "Below GH₵10") {
      min = MIN_PRICE
      max = 10
    } else if (preset === "GH₵10–GH₵30") {
      min = 10
      max = 30
    } else if (preset === "Above GH₵30") {
      min = 30
      max = MAX_PRICE
    }
    setFilters((prev) => ({ ...prev, price: { min, max }, pricePreset: preset }))
    leftX.setValue(priceToPos(min))
    rightX.setValue(priceToPos(max))
  }

  // Filter logic
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return CATEGORY_PRODUCTS.filter((p) => {
      // search
      const matchesSearch =
        q.length === 0 ||
        p.name.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)

      // categories
      const matchesCategory = filters.categories.size === 0 || filters.categories.has(p.category)

      // price
      const matchesPrice = p.price >= filters.price.min && p.price <= filters.price.max

      // popularity
      const needsPop = filters.popularity.size > 0
      const matchesPopularity =
        !needsPop ||
        Array.from(filters.popularity).some((pop) => {
          if (pop === "Best selling") return p.bestSeller
          if (pop === "New arrivals") return p.newArrival
          if (pop === "Featured") return p.featured
          return false
        })

      // discount & delivery
      const matchesDiscount = !filters.discountedOnly || p.isDiscounted
      const matchesDelivery = !filters.freeDeliveryOnly || p.freeDelivery

      // stock
      let matchesStock = true
      if (filters.inStockOnly && filters.preOrderOnly) {
        matchesStock = p.inStock || p.preOrder
      } else if (filters.inStockOnly) {
        matchesStock = p.inStock
      } else if (filters.preOrderOnly) {
        matchesStock = p.preOrder
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesPopularity &&
        matchesDiscount &&
        matchesDelivery &&
        matchesStock
      )
    })
  }, [searchQuery, filters])

  const resultCount = filteredProducts.length

  // Handlers
  const handleProductLike = (id: number) => {
    setLikedProducts((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    if (Platform.OS === "ios") Vibration.vibrate([5])
  }

  const handleBuyNow = (item: Product) => {
    if (Platform.OS === "ios") Vibration.vibrate([10])
    router.push("/cart-screen")
  }

  const handleBack = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    if (onBack) onBack()
    else router.back()
  }

  const handleCartPress = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    router.push("/cart-screen")
  }

  const toggleSet = <T,>(set: Set<T>, value: T): Set<T> => {
    const next = new Set(Array.from(set))
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  return (
    <View style={[styles.container]}>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <View style={{ height: insets.top, backgroundColor: "#4B8F42" }} />
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>

        <TouchableOpacity style={styles.headerCartButton} activeOpacity={0.7} onPress={handleCartPress}>
          <View style={styles.headerCartContainer}>
            <Ionicons name="bag-outline" size={responsiveFontSize(24)} color="#FFFFFF" />
            {cartCount > 0 && (
              <View style={styles.headerCartBadge}>
                <Text style={styles.headerCartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Search + Filter */}
      <Animated.View style={[styles.searchContainer, { opacity: fadeAnim }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.67)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor="rgba(30, 30, 30, 0.67)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity onPress={openSheet} style={styles.filterButton} activeOpacity={0.8}>
          <Ionicons name="options" size={responsiveFontSize(20)} color="#000000" />
        </TouchableOpacity>
      </Animated.View>

      {/* Banner (image-only zoom) */}
      <Animated.View
        style={[
          styles.bannerContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Animated.Image
          source={BANNERS[currentBannerIndex].image}
          style={[styles.bannerImage, { transform: [{ scale: bannerImageScale }], opacity: bannerImageOpacity }]}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay}>
          <View style={styles.bannerContent}>
            <Text style={styles.promoTitle}>{BANNERS[currentBannerIndex].title}</Text>
            <Text style={styles.promoSubtitle}>{BANNERS[currentBannerIndex].subtitle}</Text>
          </View>
        </View>
      </Animated.View>

      {/* Product grid */}
      <View style={styles.contentContainer}>
        <FlatList
          data={filteredProducts}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push({ pathname: "/product-detail-screen", params: { productId: String(item.id) } })} activeOpacity={0.9}>
              <Animated.View
                style={[
                  styles.productCard,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                <View style={styles.productImageContainer}>
                  <View style={[styles.productImage, { backgroundColor: "#F5F5F5", overflow: "hidden" }]}>
                    <Animated.Image source={getProductImage(item.name)} style={{ width: "100%", height: "100%" }} />
                  </View>
                  <TouchableOpacity style={styles.likeButton} onPress={() => handleProductLike(item.id)} activeOpacity={0.7}>
                    <Ionicons
                      name={likedProducts.includes(item.id) ? "heart" : "heart-outline"}
                      size={responsiveFontSize(14)}
                      color={likedProducts.includes(item.id) ? "#E74C3C" : "#35682E"}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.productInfo}>
                  <View style={styles.sellerInfo}>
                    <Text style={styles.sellerName}>{item.seller}</Text>
                    {item.verified && <Ionicons name="checkmark-circle" size={responsiveFontSize(12)} color="#FBC02D" />}
                  </View>

                  <View style={styles.locationInfo}>
                    <Ionicons name="location-outline" size={responsiveFontSize(8)} color="rgba(0, 0, 0, 0.9)" />
                    <Text style={styles.locationText}>{item.location}</Text>
                  </View>

                  <Text style={styles.productName} numberOfLines={1}>
                    {item.name}
                  </Text>

                  <View style={styles.priceInfo}>
                    <Text style={styles.currencySymbol}>₵</Text>
                    <Text style={styles.price}>{item.price}</Text>
                  </View>

                  <Text style={styles.weight}>{item.weight}</Text>

                  <TouchableOpacity style={styles.buyButton} onPress={() => handleBuyNow(item)} activeOpacity={0.8}>
                    <Text style={styles.buyButtonText}>Buy Now</Text>
                    <Ionicons name="bag" size={responsiveFontSize(14)} color="#FBC02D" />
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: responsiveWidth(4), paddingBottom: responsiveHeight(10) }}
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: responsiveHeight(2) }}
          ListEmptyComponent={
            <View style={{ padding: responsiveWidth(4) }}>
              <Text style={{ color: "rgba(0,0,0,0.6)", fontSize: responsiveFontSize(14) }}>No products match your filters.</Text>
            </View>
          }
        />
      </View>

      {/* Bottom Sheet Filter */}
      {showSheet && (
        <>
          <TouchableWithoutFeedback onPress={closeSheet}>
            <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.sheet,
              {
                height: SHEET_HEIGHT,
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filters</Text>
              <Text style={styles.resultsText}>{resultCount} results</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: responsiveHeight(2) }}>
              {/* By Category */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>By Category</Text>
                <View style={styles.chipsRow}>
                  {(["Fruits", "Vegetables", "Grains", "Packaged Goods"] as CatalogCategory[]).map((c) => {
                    const selected = filters.categories.has(c)
                    return (
                      <TouchableOpacity
                        key={c}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => setFilters((prev) => ({ ...prev, categories: toggleSet(prev.categories, c) }))}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{c}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>

              {/* Price */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>By Price</Text>
                {/* Presets */}
                <View style={styles.chipsRow}>
                  {(["All", "Below GH₵10", "GH₵10–GH₵30", "Above GH₵30"] as PricePreset[]).map((p) => {
                    const selected = filters.pricePreset === p
                    return (
                      <TouchableOpacity key={p || "none"} style={[styles.chip, selected && styles.chipSelected]} onPress={() => applyPricePreset(p)}>
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{p}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
                {/* Dual-thumb slider */}
                <View
                  style={styles.sliderContainer}
                  onLayout={(e) => {
                    const w = e.nativeEvent.layout.width
                    setTrackWidth(w)
                    leftX.setValue(priceToPos(filters.price.min))
                    rightX.setValue(priceToPos(filters.price.max))
                  }}
                >
                  <View style={styles.sliderTrack} />
                  <Animated.View
                    style={[
                      styles.sliderRange,
                      {
                        left: leftX,
                        width: Animated.subtract(rightX, leftX),
                      },
                    ]}
                  />
                  <Animated.View style={[styles.sliderThumb, { left: Animated.subtract(leftX, 10) }]} {...leftResponder.panHandlers} />
                  <Animated.View style={[styles.sliderThumb, { left: Animated.subtract(rightX, 10) }]} {...rightResponder.panHandlers} />
                </View>
                <View style={styles.sliderLabels}>
                  <Text style={styles.sliderLabelText}>GH₵{filters.price.min}</Text>
                  <Text style={styles.sliderLabelText}>GH₵{filters.price.max}</Text>
                </View>
              </View>

              {/* Popularity */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>By Popularity</Text>
                <View style={styles.chipsRow}>
                  {(["Best selling", "New arrivals", "Featured"] as const).map((p) => {
                    const selected = filters.popularity.has(p)
                    return (
                      <TouchableOpacity
                        key={p}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => setFilters((prev) => ({ ...prev, popularity: toggleSet(prev.popularity, p) }))}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{p}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>
              </View>

              {/* Discount & Delivery */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>By Discount</Text>
                <View style={styles.toggles}>
                  <TouchableOpacity
                    style={[styles.toggleRow, filters.discountedOnly && styles.toggleRowActive]}
                    onPress={() => setFilters((prev) => ({ ...prev, discountedOnly: !prev.discountedOnly }))}
                  >
                    <Ionicons
                      name={filters.discountedOnly ? "checkbox" : "square-outline"}
                      size={responsiveFontSize(18)}
                      color={filters.discountedOnly ? "#2D5A27" : "#888"}
                    />
                    <Text style={styles.toggleText}>Show only discounted items</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.toggleRow, filters.freeDeliveryOnly && styles.toggleRowActive]}
                    onPress={() => setFilters((prev) => ({ ...prev, freeDeliveryOnly: !prev.freeDeliveryOnly }))}
                  >
                    <Ionicons
                      name={filters.freeDeliveryOnly ? "checkbox" : "square-outline"}
                      size={responsiveFontSize(18)}
                      color={filters.freeDeliveryOnly ? "#2D5A27" : "#888"}
                    />
                    <Text style={styles.toggleText}>Show only items with free delivery</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Stock */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>By Stock Availability</Text>
                <View style={styles.toggles}>
                  <TouchableOpacity
                    style={[styles.toggleRow, filters.inStockOnly && styles.toggleRowActive]}
                    onPress={() => setFilters((prev) => ({ ...prev, inStockOnly: !prev.inStockOnly }))}
                  >
                    <Ionicons
                      name={filters.inStockOnly ? "checkbox" : "square-outline"}
                      size={responsiveFontSize(18)}
                      color={filters.inStockOnly ? "#2D5A27" : "#888"}
                    />
                    <Text style={styles.toggleText}>In stock only</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.toggleRow, filters.preOrderOnly && styles.toggleRowActive]}
                    onPress={() => setFilters((prev) => ({ ...prev, preOrderOnly: !prev.preOrderOnly }))}
                  >
                    <Ionicons
                      name={filters.preOrderOnly ? "checkbox" : "square-outline"}
                      size={responsiveFontSize(18)}
                      color={filters.preOrderOnly ? "#2D5A27" : "#888"}
                    />
                    <Text style={styles.toggleText}>Pre-order items</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.sheetActions}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => {
                  setFilters(INITIAL_FILTERS)
                  leftX.setValue(priceToPos(MIN_PRICE))
                  rightX.setValue(priceToPos(MAX_PRICE))
                }}
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyButton} onPress={closeSheet}>
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6FFF5",
  },

  // Header
  header: {
    backgroundColor: "#4B8F42",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    padding: responsiveWidth(2),
    marginLeft: -responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "600",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  headerCartButton: {
    padding: responsiveWidth(2),
  },
  headerCartContainer: { position: "relative" },
  headerCartBadge: {
    position: "absolute",
    top: -responsiveHeight(0.5),
    right: -responsiveWidth(2),
    backgroundColor: "#FBC02D",
    borderRadius: responsiveWidth(2.5),
    minWidth: responsiveWidth(5),
    height: responsiveWidth(5),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(1),
  },
  headerCartBadgeText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Search
  searchContainer: {
    backgroundColor: "#4B8F42",
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(3),
  },
  searchBar: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(5),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(16),
    color: "#000000",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  filterButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(3),
    alignItems: "center",
    justifyContent: "center",
  },

  // Banner
  bannerContainer: {
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
    overflow: "hidden",
    height: responsiveHeight(18),
    position: "relative",
    backgroundColor: "#E6E6E6",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: responsiveWidth(4),
  },
  bannerContent: {
    alignItems: "flex-start",
  },
  promoTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "800",
    color: "#FFFFFF",
  },
  promoSubtitle: {
    fontSize: responsiveFontSize(14),
    fontWeight: "600",
    color: "#FFFFFF",
    opacity: 0.95,
    marginTop: 2,
  },

  // List
  contentContainer: {
    flex: 1,
    paddingTop: responsiveHeight(2),
  },
  productsList: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(10),
  },

  // Product Card
  productCard: {
    width: responsiveWidth(42),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
    overflow: "hidden",
    marginBottom: responsiveHeight(2),
  },
  productImageContainer: { position: "relative" },
  productImageWrapper: {
    width: "100%",
    height: responsiveHeight(11),
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: responsiveHeight(11),
    alignItems: "center",
    justifyContent: "center",
  },
  likeButton: {
    position: "absolute",
    top: responsiveHeight(1),
    right: responsiveWidth(2),
    backgroundColor: "#D9D9D9",
    borderRadius: responsiveWidth(1),
    padding: responsiveWidth(1),
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    padding: responsiveWidth(3),
  },
  sellerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
  },
  sellerName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginRight: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  locationInfo: { flexDirection: "row", alignItems: "center", marginBottom: responsiveHeight(1) },
  locationText: {
    fontSize: responsiveFontSize(5),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.9)",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  productName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  priceInfo: { flexDirection: "row", alignItems: "center", marginBottom: responsiveHeight(0.5) },
  currencySymbol: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#000000" },
  price: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#000000", marginLeft: responsiveWidth(1) },
  weight: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginBottom: responsiveHeight(1.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  buyButton: {
    backgroundColor: "#795548",
    borderRadius: responsiveWidth(1.5),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(2),
  },
  buyButtonText: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#FFFFFF" },

  // Bottom sheet
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(6),
    borderTopRightRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(1),
    bottom: 0,
  },
  sheetHandle: {
    alignSelf: "center",
    width: responsiveWidth(12),
    height: 5,
    borderRadius: 3,
    backgroundColor: "#E0E0E0",
    marginBottom: responsiveHeight(1),
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  sheetTitle: { fontSize: responsiveFontSize(18), fontWeight: "700", color: "#000000" },
  resultsText: { fontSize: responsiveFontSize(12), color: "rgba(0,0,0,0.6)" },
  section: { paddingVertical: responsiveHeight(1.5), borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.05)" },
  sectionTitle: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#000000", marginBottom: responsiveHeight(1) },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: responsiveWidth(2) },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
  },
  chipSelected: { backgroundColor: "rgba(86, 162, 75, 0.2)", borderWidth: 1, borderColor: "#56A24B" },
  chipText: { color: "#111827", fontSize: responsiveFontSize(12), fontWeight: "600" },
  chipTextSelected: { color: "#2D5A27" },

  toggles: { gap: responsiveHeight(1) },
  toggleRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  toggleRowActive: {},
  toggleText: { fontSize: responsiveFontSize(14), color: "#111827", fontWeight: "500" },

  sheetActions: { flexDirection: "row", gap: responsiveWidth(3), paddingVertical: responsiveHeight(2) },
  clearButton: {
    flex: 1,
    backgroundColor: "rgba(102,102,102,0.1)",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: "center",
  },
  clearButtonText: { fontSize: responsiveFontSize(16), fontWeight: "600", color: "#666666" },
  applyButton: {
    flex: 1,
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: "center",
  },
  applyButtonText: { fontSize: responsiveFontSize(16), fontWeight: "600", color: "#FFFFFF" },

  // Slider
  sliderContainer: {
    marginTop: responsiveHeight(1),
    marginHorizontal: responsiveWidth(2),
    height: 36,
    justifyContent: "center",
  },
  sliderTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
  },
  sliderRange: {
    position: "absolute",
    height: 4,
    backgroundColor: "#56A24B",
    borderRadius: 2,
  },
  sliderThumb: {
    position: "absolute",
    top: 14,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#56A24B",
    elevation: 3,
  },
  sliderLabels: {
    marginTop: responsiveHeight(1),
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(2),
  },
  sliderLabelText: { fontSize: responsiveFontSize(12), color: "#111827", fontWeight: "600" },
})
