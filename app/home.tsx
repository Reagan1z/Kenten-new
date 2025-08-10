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
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Local images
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

// Home banner images
const BANNERS = [
  {
    id: 1,
    title: "Linha Produtividade",
    subtitle: "Premium farm inputs for better yields",
    bank: "Agricultural Solutions",
    image: require("../assets/images/crop-banner-4.png"),
  },
  {
    id: 2,
    title: "PLANTO DRIP +",
    subtitle: "Organic bio extract for drip irrigation",
    bank: "Pralshar Bio Products",
    image: require("../assets/images/crop-banner-5.png"),
  },
  {
    id: 3,
    title: "John Deere 5210",
    subtitle: "Four gear range tractor - Best decision!",
    bank: "John Deere",
    image: require("../assets/images/crop-banner-3.png"),
  },
]

// Categories grid up top
const CATEGORIES = [
  {
    id: 1,
    name: "Crops",
    icon: "🌾",
    color: "#FFA726",
    bgColor: "#FFF3E0",
    activeColor: "#FF8F00",
    activeBgColor: "#FFE0B2",
  },
  {
    id: 2,
    name: "Livestock",
    icon: "🐄",
    color: "#8D6E63",
    bgColor: "#EFEBE9",
    activeColor: "#5D4037",
    activeBgColor: "#D7CCC8",
  },
  {
    id: 3,
    name: "Equipment",
    icon: "🚜",
    color: "#78909C",
    bgColor: "#ECEFF1",
    activeColor: "#455A64",
    activeBgColor: "#CFD8DC",
  },
  {
    id: 4,
    name: "Farm Inputs",
    icon: "🧴",
    color: "#66BB6A",
    bgColor: "#E8F5E8",
    activeColor: "#388E3C",
    activeBgColor: "#C8E6C9",
  },
]

// Products on home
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
const PRODUCTS: Product[] = [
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
    price: 15.67,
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
]

// Filter state (same as category screen)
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

// ProductCard (same as before with fade-in)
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
            <Ionicons
              name={liked ? "heart" : "heart-outline"}
              size={responsiveFontSize(16)}
              color={liked ? "#E74C3C" : "#35682E"}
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

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [likedProducts, setLikedProducts] = useState<number[]>([])
  const [cartCount, setCartCount] = useState(13)
  const [showLocationDropdown, setShowLocationDropdown] = useState(false)
  const [pressedCategory, setPressedCategory] = useState<number | null>(null)

  // Ken Burns on banner (image only)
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

  // Entrance animations
  const headerOpacity = useRef(new Animated.Value(0)).current
  const categoriesOpacity = useRef(new Animated.Value(0)).current
  const productsOpacity = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.delay(200),
      Animated.timing(categoriesOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.delay(200),
      Animated.timing(productsOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start()
  }, [])

  // Navigation micro-zoom
  const screenScale = useRef(new Animated.Value(1)).current
  const navigateWithZoom = (go: () => void) => {
    Animated.timing(screenScale, { toValue: 1.02, duration: 120, useNativeDriver: true }).start(() => {
      go()
      Animated.timing(screenScale, { toValue: 1, duration: 180, useNativeDriver: true }).start()
    })
  }

  // Filter bottom sheet (same UX as category screen)
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS)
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
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6,
      onPanResponderMove: (_, g) => {
        const newY = Math.max(0, g.dy)
        sheetTranslateY.setValue(screenHeight - SHEET_HEIGHT + newY)
        backdropOpacity.setValue(Math.max(0, 1 - newY / SHEET_HEIGHT))
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > SHEET_HEIGHT * 0.25) closeSheet()
        else {
          Animated.parallel([
            Animated.timing(sheetTranslateY, {
              toValue: screenHeight - SHEET_HEIGHT,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(backdropOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]).start()
        }
      },
    }),
  ).current

  // Price slider on home
  const [trackWidth, setTrackWidth] = useState(responsiveWidth(80))
  const leftX = useRef(new Animated.Value(0)).current
  const rightX = useRef(new Animated.Value(0)).current
  const MIN_GAP = 12
  const posToPrice = (x: number) => {
    const ratio = Math.min(1, Math.max(0, x / trackWidth))
    return Math.round(MIN_PRICE + ratio * (MAX_PRICE - MIN_PRICE))
  }
  const priceToPos = (price: number) => {
    const ratio = (price - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)
    return ratio * trackWidth
  }
  useEffect(() => {
    leftX.setValue(priceToPos(filters.price.min))
    rightX.setValue(priceToPos(filters.price.max))
  }, [filters.price.min, filters.price.max, trackWidth])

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
        const newRight = Math.max(
          Math.min(trackWidth, g.dx + priceToPos(filters.price.max)),
          (leftX as any)._value + MIN_GAP,
        )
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

  // Filtered products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return PRODUCTS.filter((p) => {
      const matchesSearch =
        q.length === 0 ||
        p.name.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)

      const matchesCategory = filters.categories.size === 0 || filters.categories.has(p.category)
      const matchesPrice = p.price >= filters.price.min && p.price <= filters.price.max

      const needsPop = filters.popularity.size > 0
      const matchesPopularity =
        !needsPop ||
        Array.from(filters.popularity).some((pop) => {
          if (pop === "Best selling") return p.bestSeller
          if (pop === "New arrivals") return p.newArrival
          if (pop === "Featured") return p.featured
          return false
        })

      const matchesDiscount = !filters.discountedOnly || p.isDiscounted
      const matchesDelivery = !filters.freeDeliveryOnly || p.freeDelivery

      let matchesStock = true
      if (filters.inStockOnly && filters.preOrderOnly) matchesStock = p.inStock || p.preOrder
      else if (filters.inStockOnly) matchesStock = p.inStock
      else if (filters.preOrderOnly) matchesStock = p.preOrder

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

  // Handlers
  const handleCategoryPress = (category: (typeof CATEGORIES)[0]) => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    setPressedCategory(category.id)
    setTimeout(() => {
      setPressedCategory(null)
      navigateWithZoom(() => router.push({ pathname: "/(tabs)/categories", params: { category: category.name } }))
    }, 120)
  }
  const handleBestSellingViewAll = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    navigateWithZoom(() => router.push("/best-selling-screen"))
  }
  const handleProductLike = (id: number) => {
    setLikedProducts((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    if (Platform.OS === "ios") Vibration.vibrate([5])
  }
  const handleProductPress = (productId: number) => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    navigateWithZoom(() =>
      router.push({ pathname: "/product-detail-screen", params: { productId: String(productId) } }),
    )
  }
  const handleScan = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    navigateWithZoom(() => router.push("/scanner-screen"))
  }
  const handleCartPress = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    navigateWithZoom(() => router.push("/cart-screen"))
  }
  const handleProfilePress = () => navigateWithZoom(() => router.push("/profile-screen"))

  const toggleSet = <T,>(set: Set<T>, value: T): Set<T> => {
    const next = new Set(Array.from(set))
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  // UI
  return (
    <Animated.View style={[styles.container, { paddingTop: insets.top, transform: [{ scale: screenScale }] }]}>
      <StatusBar style="light" backgroundColor="#56A24B" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <View style={styles.userInfo}>
          <TouchableOpacity style={styles.userAvatarButton} onPress={handleProfilePress} activeOpacity={0.8}>
            <View style={styles.userAvatar}>
              <Ionicons name="person" size={responsiveFontSize(24)} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          <View style={styles.userDetails}>
            <TouchableOpacity onPress={handleProfilePress} activeOpacity={0.8}>
              <Text style={styles.userName}>Reagan</Text>
            </TouchableOpacity>
            <View style={styles.locationContainer}>
              <Text style={styles.userLocation}>Ayeduase Ne..</Text>
              <Ionicons name="chevron-down" size={responsiveFontSize(16)} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Cart */}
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

      {/* Curved content */}
      <View style={styles.curvedContainer}>
        {/* Search */}
        <Animated.View style={[styles.searchContainer, { opacity: headerOpacity }]}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.67)" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search products..."
              placeholderTextColor="rgba(30, 30, 30, 0.67)"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity onPress={handleScan} style={styles.scanButton}>
              <Ionicons name="scan" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.73)" />
            </TouchableOpacity>
            <TouchableOpacity onPress={openSheet} style={styles.filterButton}>
              <Ionicons name="options" size={responsiveFontSize(20)} color="#000000" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          {/* Banner (image-only zoom) */}
          <Animated.View style={styles.bannerSection}>
            <View style={styles.bannerContainer}>
              <Animated.Image
                source={BANNERS[currentBannerIndex].image}
                style={[styles.bannerImage, { transform: [{ scale: bannerImageScale }], opacity: bannerImageOpacity }]}
                resizeMode="cover"
              />
              <View style={styles.bannerOverlay}>
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>{BANNERS[currentBannerIndex].title}</Text>
                  <Text style={styles.bannerSubtitle}>{BANNERS[currentBannerIndex].subtitle}</Text>
                  <Text style={styles.bannerBank}>{BANNERS[currentBannerIndex].bank}</Text>
                </View>
              </View>
            </View>
            <View style={styles.paginationContainer}>
              {BANNERS.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.paginationDot,
                    { backgroundColor: i === currentBannerIndex ? "#56A24B" : "rgba(86, 162, 75, 0.4)" },
                  ]}
                />
              ))}
            </View>
          </Animated.View>

          {/* Categories */}
          <Animated.View style={[styles.categoriesSection, { opacity: categoriesOpacity }]}>
            <View style={styles.categoriesHeader}>
              <Text style={styles.categoriesTitle}>Categories</Text>
              <TouchableOpacity
                onPress={() => navigateWithZoom(() => router.push("/(tabs)/categories"))}
                activeOpacity={0.7}
              >
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((item) => {
                const isPressed = pressedCategory === item.id
                return (
                  <View key={item.id} style={styles.categoryWrapper}>
                    <TouchableOpacity
                      style={styles.categoryContainer}
                      onPress={() => handleCategoryPress(item)}
                      activeOpacity={0.9}
                      onPressIn={() => setPressedCategory(item.id)}
                      onPressOut={() => setPressedCategory(null)}
                    >
                      <Animated.View
                        style={[
                          styles.categoryIconContainer,
                          {
                            backgroundColor: isPressed ? item.activeBgColor : item.bgColor,
                            transform: [{ scale: isPressed ? 0.95 : 1 }],
                          },
                        ]}
                      >
                        <Text style={[styles.categoryIcon, { color: isPressed ? item.activeColor : item.color }]}>
                          {item.icon}
                        </Text>
                      </Animated.View>
                      <Text style={styles.categoryText}>{item.name}</Text>
                    </TouchableOpacity>
                  </View>
                )
              })}
            </View>
          </Animated.View>

          {/* Best Selling */}
          <Animated.View style={[styles.bestSellingSection, { opacity: productsOpacity }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Best Selling</Text>
              <TouchableOpacity onPress={handleBestSellingViewAll} activeOpacity={0.7}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={{ paddingHorizontal: responsiveWidth(4), paddingVertical: responsiveHeight(2) }}>
                <Text style={{ color: "rgba(0,0,0,0.6)", fontSize: responsiveFontSize(14) }}>
                  No products match your filters.
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredProducts}
                renderItem={({ item }) => (
                  <ProductCard
                    item={item}
                    liked={likedProducts.includes(item.id)}
                    onLike={() => handleProductLike(item.id)}
                    onPress={() => handleProductPress(item.id)}
                  />
                )}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.productsList}
              />
            )}
          </Animated.View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>

      {/* Bottom Sheet Filter */}
      {showSheet && (
        <>
          <TouchableWithoutFeedback onPress={closeSheet}>
            <Animated.View style={[styles.modalBackdrop, { opacity: backdropOpacity }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.modalSheet,
              {
                height: Math.min(screenHeight * 0.78, 640),
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter Products</Text>
              <Text style={styles.resultsText}>{filteredProducts.length} results</Text>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: responsiveHeight(2) }}
            >
              {/* Category */}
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
                <View style={styles.chipsRow}>
                  {(["All", "Below GH₵10", "GH₵10–GH₵30", "Above GH₵30"] as PricePreset[]).map((p) => {
                    const selected = filters.pricePreset === p
                    return (
                      <TouchableOpacity
                        key={p || "none"}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => applyPricePreset(p)}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{p}</Text>
                      </TouchableOpacity>
                    )
                  })}
                </View>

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
                  <Animated.View
                    style={[styles.sliderThumb, { left: Animated.subtract(leftX, 10) }]}
                    {...leftResponder.panHandlers}
                  />
                  <Animated.View
                    style={[styles.sliderThumb, { left: Animated.subtract(rightX, 10) }]}
                    {...rightResponder.panHandlers}
                  />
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

              {/* Discounts and Delivery */}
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
                  leftX.setValue(0)
                  rightX.setValue(trackWidth)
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
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2D5A27" },
  scrollView: { flex: 1 },

  // Header
  header: {
    backgroundColor: "#2D5A27",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: { flexDirection: "row", alignItems: "center" },
  userAvatar: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: responsiveWidth(3),
  },
  userDetails: { justifyContent: "center" },
  userName: {
    fontSize: responsiveFontSize(24),
    fontWeight: "600",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  locationContainer: { flexDirection: "row", alignItems: "center" },
  userLocation: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "#FFFFFF",
    marginRight: responsiveWidth(1),
  },

  curvedContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(8),
    borderTopRightRadius: responsiveWidth(8),
    marginTop: responsiveHeight(1),
    paddingTop: responsiveHeight(2),
  },

  searchContainer: { paddingHorizontal: responsiveWidth(4), paddingBottom: responsiveHeight(2), zIndex: 10 },
  searchBar: {
    backgroundColor: "#F8F9FA",
    borderRadius: responsiveWidth(3),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: { flex: 1, fontSize: responsiveFontSize(16), color: "#000000", marginLeft: responsiveWidth(2) },
  scanButton: { padding: responsiveWidth(2) },
  filterButton: { padding: responsiveWidth(2) },

  // Banner (image-only zoom)
  bannerSection: { paddingTop: responsiveHeight(1) },
  bannerContainer: {
    marginHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(4),
    overflow: "hidden",
    elevation: 8,
    position: "relative",
    backgroundColor: "#E6E6E6",
  },
  bannerImage: { width: "100%", height: responsiveHeight(20) },
  bannerOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, padding: responsiveWidth(4) },
  bannerContent: { alignItems: "flex-start" },
  bannerTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(0.5),
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerSubtitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(1),
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerBank: { fontSize: responsiveFontSize(14), fontWeight: "500", color: "#FFFFFF" },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: responsiveHeight(2),
    gap: responsiveWidth(2),
  },
  paginationDot: { width: responsiveWidth(2), height: responsiveWidth(2), borderRadius: responsiveWidth(1) },

  // Categories
  categoriesSection: { paddingVertical: responsiveHeight(3), paddingHorizontal: responsiveWidth(4) },
  categoriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(2),
  },
  categoriesTitle: { fontSize: responsiveFontSize(20), fontWeight: "700", color: "#000000" },
  categoriesGrid: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  categoryWrapper: { flex: 1, alignItems: "center" },
  categoryContainer: { alignItems: "center", justifyContent: "center", paddingVertical: responsiveHeight(1) },
  categoryIconContainer: {
    width: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(4),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: responsiveHeight(1),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIcon: { fontSize: responsiveFontSize(28) },
  categoryText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "600",
    color: "#000000",
    textAlign: "center",
    maxWidth: responsiveWidth(18),
  },

  // Best Selling
  bestSellingSection: { paddingHorizontal: responsiveWidth(4), paddingBottom: responsiveHeight(2) },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(2),
  },
  sectionTitle: { fontSize: responsiveFontSize(20), fontWeight: "700", color: "#000000" },
  viewAllText: { fontSize: responsiveFontSize(14), fontWeight: "600", color: "#56A24B" },
  productsList: { gap: responsiveWidth(4) },

  // Product Card
  productCard: {
    width: responsiveWidth(40),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    elevation: 1,
    marginBottom: 20,
  },
  productImageContainer: { position: "relative" },
  productImageWrapper: {
    width: "100%",
    height: responsiveHeight(11),
    overflow: "hidden",
    borderTopLeftRadius: responsiveWidth(2),
    borderTopRightRadius: responsiveWidth(2),
    backgroundColor: "#F5F5F5",
  },
  productImage: { width: "100%", height: "100%" },
  likeButton: {
    position: "absolute",
    top: responsiveHeight(1),
    right: responsiveWidth(2),
    backgroundColor: "#D9D9D9",
    borderRadius: responsiveWidth(1),
    padding: responsiveWidth(1),
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: { padding: responsiveWidth(3) },
  sellerInfo: { flexDirection: "row", alignItems: "center", marginBottom: responsiveHeight(0.5) },
  sellerName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginRight: responsiveWidth(1),
  },
  locationInfo: { flexDirection: "row", alignItems: "center", marginBottom: responsiveHeight(1) },
  locationText: {
    fontSize: responsiveFontSize(5),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.9)",
    marginLeft: responsiveWidth(1),
  },
  productName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
  },
  priceInfo: { flexDirection: "row", alignItems: "center", marginBottom: responsiveHeight(0.5) },
  currencySymbol: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#000000" },
  price: { fontSize: responsiveFontSize(16), fontWeight: "700", color: "#000000", marginLeft: responsiveWidth(1) },
  weight: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginBottom: responsiveHeight(1.5),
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

  headerCartButton: { padding: responsiveWidth(2) },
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
  headerCartBadgeText: { fontSize: responsiveFontSize(12), fontWeight: "700", color: "#FFFFFF" },

  bottomSpacing: { height: responsiveHeight(2) },

  // Filter bottom sheet
  modalBackdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)" },
  modalSheet: {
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
  sectionTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(1),
  },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: responsiveWidth(2) },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: "#F3F4F6" },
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
  sliderTrack: { position: "absolute", left: 0, right: 0, height: 4, backgroundColor: "#E5E7EB", borderRadius: 2 },
  sliderRange: { position: "absolute", height: 4, backgroundColor: "#56A24B", borderRadius: 2 },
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

  userAvatarButton: { marginRight: responsiveWidth(3) },
})
