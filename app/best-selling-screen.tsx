"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  Vibration,
  FlatList,
  Alert,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive dimensions
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Extended best selling products data
const BEST_SELLING_PRODUCTS = [
  {
    id: 1,
    name: "Fresh Banana",
    price: 20,
    originalPrice: 25,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    liked: false,
    rating: 4.8,
    reviews: 124,
    discount: 20,
    badge: "Best Seller",
    inStock: true,
  },
  {
    id: 2,
    name: "Burkina Tomatoes",
    price: 15.67,
    originalPrice: 18.5,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    liked: false,
    rating: 4.9,
    reviews: 89,
    discount: 15,
    badge: "Top Rated",
    inStock: true,
  },
  {
    id: 3,
    name: "Fresh Carrots",
    price: 12.5,
    originalPrice: 15,
    weight: "2kg",
    seller: "FarmFresh",
    location: "Kumasi, Ghana",
    verified: true,
    liked: false,
    rating: 4.7,
    reviews: 67,
    discount: 17,
    badge: "Popular",
    inStock: true,
  },
  {
    id: 4,
    name: "Organic Onions",
    price: 8.75,
    originalPrice: 10,
    weight: "1.5kg",
    seller: "GreenFields",
    location: "Accra, Ghana",
    verified: true,
    liked: false,
    rating: 4.6,
    reviews: 45,
    discount: 13,
    badge: "Organic",
    inStock: true,
  },
  {
    id: 5,
    name: "Sweet Potatoes",
    price: 18.9,
    originalPrice: 22,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    liked: false,
    rating: 4.5,
    reviews: 78,
    discount: 14,
    badge: "Fresh",
    inStock: true,
  },
  {
    id: 6,
    name: "Fresh Peppers",
    price: 15.25,
    originalPrice: 18,
    weight: "1kg",
    seller: "SpiceGarden",
    location: "Tamale, Ghana",
    verified: true,
    liked: false,
    rating: 4.8,
    reviews: 92,
    discount: 15,
    badge: "Hot Deal",
    inStock: false,
  },
]

const SORT_OPTIONS = ["Popular", "Price: Low to High", "Price: High to Low", "Rating", "Newest"]
const FILTER_OPTIONS = ["All", "In Stock", "On Sale", "Organic", "Verified Sellers"]

interface BestSellingScreenProps {
  onBack: () => void
  onProductPress: (productId: number) => void
}

export default function BestSellingScreen({ onBack, onProductPress }: BestSellingScreenProps) {
  const insets = useSafeAreaInsets()
  const [products, setProducts] = useState(BEST_SELLING_PRODUCTS)
  const [likedProducts, setLikedProducts] = useState<number[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSort, setSelectedSort] = useState("Popular")
  const [selectedFilter, setSelectedFilter] = useState("All")
  const [showSortModal, setShowSortModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const handleBack = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    onBack()
  }

  const handleProductLike = (productId: number) => {
    setLikedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  const handleAddToCart = (product: any) => {
    if (!product.inStock) {
      Alert.alert("Out of Stock", "This product is currently out of stock.")
      return
    }
    Alert.alert("Added to Cart!", `${product.name} has been added to your cart.`)
  }

  const getProductIcon = (productName: string) => {
    if (productName.includes("Banana")) return "🍌"
    if (productName.includes("Tomato")) return "🍅"
    if (productName.includes("Carrot")) return "🥕"
    if (productName.includes("Onion")) return "🧅"
    if (productName.includes("Potato")) return "🥔"
    if (productName.includes("Pepper")) return "🌶️"
    return "🥬"
  }

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "Best Seller":
        return "#FF6B35"
      case "Top Rated":
        return "#4CAF50"
      case "Popular":
        return "#2196F3"
      case "Organic":
        return "#8BC34A"
      case "Fresh":
        return "#00BCD4"
      case "Hot Deal":
        return "#F44336"
      default:
        return "#9E9E9E"
    }
  }

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={`full-${i}`} name="star" size={responsiveFontSize(12)} color="#FBC02D" />)
    }

    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half" size={responsiveFontSize(12)} color="#FBC02D" />)
    }

    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={responsiveFontSize(12)} color="#FBC02D" />)
    }

    return stars
  }

  const renderGridProduct = ({ item }: { item: any }) => (
    <Animated.View
      style={[
        styles.gridProductCard,
        !item.inStock && styles.outOfStockCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity onPress={() => onProductPress(item.id)} activeOpacity={0.9}>
        {/* Product Image */}
        <View style={styles.productImageContainer}>
          <View style={[styles.productImage, { backgroundColor: "#F5F5F5" }]}>
            <Text style={styles.productImagePlaceholder}>{getProductIcon(item.name)}</Text>
          </View>

          {/* Badge */}
          <View style={[styles.badge, { backgroundColor: getBadgeColor(item.badge) }]}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>

          {/* Like Button */}
          <TouchableOpacity style={styles.likeButton} onPress={() => handleProductLike(item.id)} activeOpacity={0.7}>
            <Ionicons
              name={likedProducts.includes(item.id) ? "heart" : "heart-outline"}
              size={responsiveFontSize(16)}
              color={likedProducts.includes(item.id) ? "#E74C3C" : "#666666"}
            />
          </TouchableOpacity>

          {/* Discount Badge */}
          {item.discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-{item.discount}%</Text>
            </View>
          )}

          {!item.inStock && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>Out of Stock</Text>
            </View>
          )}
        </View>

        {/* Product Details */}
        <View style={styles.productDetails}>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{item.seller}</Text>
            {item.verified && <Ionicons name="checkmark-circle" size={responsiveFontSize(12)} color="#4CAF50" />}
          </View>

          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          <View style={styles.ratingContainer}>
            <View style={styles.starsContainer}>{renderStars(item.rating)}</View>
            <Text style={styles.reviewsText}>({item.reviews})</Text>
          </View>

          <View style={styles.priceContainer}>
            <View style={styles.priceRow}>
              <Text style={styles.currencySymbol}>₵</Text>
              <Text style={styles.price}>{item.price.toFixed(2)}</Text>
              {item.originalPrice > item.price && (
                <Text style={styles.originalPrice}>₵{item.originalPrice.toFixed(2)}</Text>
              )}
            </View>
            <Text style={styles.weight}>{item.weight}</Text>
          </View>

          <TouchableOpacity
            style={[styles.addToCartButton, !item.inStock && styles.disabledButton]}
            onPress={() => handleAddToCart(item)}
            activeOpacity={0.8}
            disabled={!item.inStock}
          >
            <Ionicons name="bag" size={responsiveFontSize(14)} color={item.inStock ? "#FFFFFF" : "#999999"} />
            <Text style={[styles.addToCartText, !item.inStock && styles.disabledButtonText]}>
              {item.inStock ? "Add to Cart" : "Out of Stock"}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter =
      selectedFilter === "All" ||
      (selectedFilter === "In Stock" && product.inStock) ||
      (selectedFilter === "On Sale" && product.discount > 0) ||
      (selectedFilter === "Organic" && product.badge === "Organic") ||
      (selectedFilter === "Verified Sellers" && product.verified)

    return matchesSearch && matchesFilter
  })

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" backgroundColor="#F6FFF5" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Best Selling</Text>
        <TouchableOpacity
          style={styles.viewModeButton}
          onPress={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
          activeOpacity={0.7}
        >
          <Ionicons name={viewMode === "grid" ? "list" : "grid"} size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>
      </Animated.View>

      {/* Search and Filters */}
      <Animated.View style={[styles.searchFilterContainer, { opacity: fadeAnim }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.67)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search best selling products..."
            placeholderTextColor="rgba(30, 30, 30, 0.67)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filterRow}>
          <TouchableOpacity style={styles.filterButton} onPress={() => setShowSortModal(true)} activeOpacity={0.7}>
            <Ionicons name="swap-vertical" size={responsiveFontSize(16)} color="#666666" />
            <Text style={styles.filterButtonText}>Sort</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilterModal(true)} activeOpacity={0.7}>
            <Ionicons name="filter" size={responsiveFontSize(16)} color="#666666" />
            <Text style={styles.filterButtonText}>Filter</Text>
          </TouchableOpacity>

          <View style={styles.resultsCount}>
            <Text style={styles.resultsText}>{filteredProducts.length} products</Text>
          </View>
        </View>
      </Animated.View>

      {/* Products Grid */}
      <FlatList
        data={filteredProducts}
        renderItem={renderGridProduct}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.productsList}
        columnWrapperStyle={styles.productRow}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6FFF5",
  },

  // Header Styles
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    backgroundColor: "#F6FFF5",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  backButton: {
    padding: responsiveWidth(2),
    marginLeft: -responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  viewModeButton: {
    padding: responsiveWidth(2),
  },

  // Search and Filter Styles
  searchFilterContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    backgroundColor: "#F6FFF5",
  },
  searchBar: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    marginBottom: responsiveHeight(1.5),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(16),
    color: "#000000",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(3),
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    gap: responsiveWidth(1.5),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  filterButtonText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  resultsCount: {
    flex: 1,
    alignItems: "flex-end",
  },
  resultsText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Products List
  productsList: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
  },
  productRow: {
    justifyContent: "space-between",
    marginBottom: responsiveHeight(2),
  },

  // Grid Product Card
  gridProductCard: {
    width: responsiveWidth(42),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
    marginBottom: responsiveHeight(2),
  },
  outOfStockCard: {
    opacity: 0.7,
  },

  // Product Image
  productImageContainer: {
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: responsiveHeight(12),
    alignItems: "center",
    justifyContent: "center",
  },
  productImagePlaceholder: {
    fontSize: responsiveFontSize(40),
  },
  badge: {
    position: "absolute",
    top: responsiveHeight(1),
    left: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
  },
  badgeText: {
    fontSize: responsiveFontSize(10),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  likeButton: {
    position: "absolute",
    top: responsiveHeight(1),
    right: responsiveWidth(2),
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: responsiveWidth(1.5),
    padding: responsiveWidth(1.5),
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    alignItems: "center",
    justifyContent: "center",
  },
  discountBadge: {
    position: "absolute",
    top: responsiveHeight(4),
    right: responsiveWidth(2),
    backgroundColor: "#E74C3C",
    borderRadius: responsiveWidth(1),
    paddingHorizontal: responsiveWidth(1.5),
    paddingVertical: responsiveHeight(0.3),
  },
  discountText: {
    fontSize: responsiveFontSize(10),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  outOfStockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  outOfStockText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Product Details
  productDetails: {
    padding: responsiveWidth(3),
  },
  sellerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
  },
  sellerName: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginRight: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  productName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    lineHeight: responsiveFontSize(20),
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  starsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: responsiveWidth(1),
  },
  reviewsText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  priceContainer: {
    marginBottom: responsiveHeight(1.5),
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.3),
  },
  currencySymbol: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  price: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginLeft: responsiveWidth(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  originalPrice: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#999999",
    textDecorationLine: "line-through",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  weight: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Add to Cart Button
  addToCartButton: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(1.5),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(1.5),
  },
  disabledButton: {
    backgroundColor: "#E0E0E0",
  },
  addToCartText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  disabledButtonText: {
    color: "#999999",
  },
})
