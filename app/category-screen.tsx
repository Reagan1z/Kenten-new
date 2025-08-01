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
  ImageBackground,
  FlatList,
} from "react-native"
import { router } from "expo-router"

import { StatusBar } from "expo-status-bar"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import CartScreen from "./cart-screen"
import OrdersScreen from "./orders-screen"
import ProductDetailScreen from "./product-detail-screen"
import SavedProductsScreen from "./saved-products-screen"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive dimensions
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Sample products data for the category
const CATEGORY_PRODUCTS = [
  {
    id: 1,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 2,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 3,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 4,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 5,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 6,
    name: "Fresh Banana",
    price: 20,
    weight: "1kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
]

interface CategoryScreenProps {
  categoryName: string
  onBack: () => void
}

export default function CategoryScreen({ categoryName = "Fruits", onBack }: CategoryScreenProps) {
  const insets = useSafeAreaInsets()
  const [searchQuery, setSearchQuery] = useState("")
  const [likedProducts, setLikedProducts] = useState<number[]>([])
  const [cartCount, setCartCount] = useState(13)
  const [currentScreen, setCurrentScreen] = useState<"category" | "cart" | "orders" | "product" | "saved">("category")
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current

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

  const handleProductLike = (productId: number) => {
    setLikedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  const handleHomeNavigation = () => {
    router.push("/home")
  }

  const handleBuyNow = (product: (typeof CATEGORY_PRODUCTS)[0]) => {
    setCartCount((prev) => prev + 1)
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }
    console.log("Buy now:", product.name)
  }

  const handleScan = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log("Scan pressed")
  }

  const handleFilter = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log("Filter pressed")
  }

  const handleBack = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    onBack()
  }

  const handleCartPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("cart")
  }

  const handleBackToCategory = () => {
    setCurrentScreen("category")
  }

  const handleOrdersPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("orders")
  }

  const handleSavedPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log("Saved pressed - navigating to saved screen")
    setCurrentScreen("saved")
  }

  const handleProductPress = (productId: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setSelectedProduct(productId)
    setCurrentScreen("product")
  }

  const renderProduct = ({ item, index }: { item: (typeof CATEGORY_PRODUCTS)[0]; index: number }) => (
    <TouchableOpacity onPress={() => handleProductPress(item.id)} activeOpacity={0.9}>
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
          <View style={[styles.productImage, { backgroundColor: "#F5F5F5" }]}>
            <Text style={styles.productImagePlaceholder}>🍌</Text>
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

          <Text style={styles.productName}>{item.name}</Text>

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
  )

  const renderPromoBanner = () => (
    <Animated.View
      style={[
        styles.promoBannerContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.promoBanner}>
        <View style={styles.promoBannerContent}>
          <View style={styles.promoTextContainer}>
            <Text style={styles.promoTitle}>Cheaper!</Text>
            <Text style={styles.promoSubtitle}>Better!</Text>
          </View>
          <TouchableOpacity style={styles.promoBuyButton} activeOpacity={0.8}>
            <Text style={styles.promoBuyButtonText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.promoImageContainer}>
          <ImageBackground
            source={require("../assets/images/promo-bg.png")}
            style={styles.farmersImage}
            imageStyle={styles.farmersImageStyle}
            resizeMode="cover"
          />
        </View>
      </View>
    </Animated.View>
  )

  if (currentScreen === "cart") {
    return <CartScreen onBack={handleBackToCategory} />
  }

  if (currentScreen === "orders") {
    return <OrdersScreen onBack={handleBackToCategory} />
  }

  if (currentScreen === "product") {
    return <ProductDetailScreen onBack={handleBackToCategory} productId={selectedProduct} />
  }

  if (currentScreen === "saved") {
    return <SavedProductsScreen onBack={handleBackToCategory} onProductPress={handleProductPress} />
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#4B8F42" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
        {/* Cart icon with navigation */}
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

      {/* Search Bar */}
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
        <TouchableOpacity onPress={handleScan} style={styles.scanButton}>
          <Ionicons name="scan" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.73)" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleFilter} style={styles.filterButton}>
          <Ionicons name="options" size={responsiveFontSize(20)} color="#000000" />
        </TouchableOpacity>
      </Animated.View>

      {/* Content */}
      <View style={styles.contentContainer}>
        <FlatList
          data={CATEGORY_PRODUCTS}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productsList}
          columnWrapperStyle={styles.productRow}
          ListHeaderComponent={renderPromoBanner}
          ListHeaderComponentStyle={styles.promoHeader}
        />
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem} onPress={handleHomeNavigation}>
          <Ionicons name="home" size={responsiveFontSize(20)} color="rgba(0, 0, 0, 0.81)" />
          <Text style={[styles.navText, { color: "#000000" }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="grid-outline" size={responsiveFontSize(20)} color="#2D5A27" />
          <Text style={[styles.navText, { color: "#2D5A27" }]}>Categories</Text>
        </TouchableOpacity>

        {/* Saved products navigation */}
        <TouchableOpacity style={styles.navItem} onPress={handleSavedPress}>
          <Ionicons name="bookmark-outline" size={responsiveFontSize(20)} color="#000" />
          <Text style={[styles.navText, { color: "#000000" }]}>Saved</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={handleOrdersPress}>
          <Ionicons name="list-outline" size={responsiveFontSize(20)} color="#000" />
          <Text style={[styles.navText, { color: "#000000" }]}>Orders</Text>
        </TouchableOpacity>
      </View>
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
  // Header cart styles
  headerCartButton: {
    padding: responsiveWidth(2),
  },
  headerCartContainer: {
    position: "relative",
  },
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

  // Search Bar Styles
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
  scanButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(3),
    alignItems: "center",
    justifyContent: "center",
  },
  filterButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(3),
    alignItems: "center",
    justifyContent: "center",
  },

  // Content Styles
  contentContainer: {
    flex: 1,
    paddingTop: responsiveHeight(2),
  },
  productsList: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(10),
  },
  productRow: {
    justifyContent: "space-between",
    marginBottom: responsiveHeight(2),
  },

  // Product Card Styles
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
  productImageContainer: {
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: responsiveHeight(11),
    alignItems: "center",
    justifyContent: "center",
  },
  productImagePlaceholder: {
    fontSize: responsiveFontSize(40),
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
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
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
  priceInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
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
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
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
  buyButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Promo Banner Styles
  promoHeader: {
    marginBottom: responsiveHeight(2),
  },
  promoBannerContainer: {
    marginHorizontal: responsiveWidth(2),
    marginBottom: responsiveHeight(3),
  },
  promoBanner: {
    height: responsiveHeight(18),
    borderRadius: responsiveWidth(2),
    overflow: "hidden",
    flexDirection: "row",
    backgroundColor: "#72B83A",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  promoBannerContent: {
    flex: 0.6,
    backgroundColor: "#72B83A",
    height: "100%",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    justifyContent: "space-between",
  },
  promoTextContainer: {
    alignItems: "flex-start",
  },
  promoTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    marginBottom: responsiveHeight(0.5),
  },
  promoSubtitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  promoBuyButton: {
    backgroundColor: "#805E39",
    borderRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(6),
    alignSelf: "flex-start",
  },
  promoBuyButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "800",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  promoImageContainer: {
    flex: 0.4,
    height: "100%",
  },
  farmersImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  farmersImageStyle: {
    borderTopRightRadius: responsiveWidth(2),
    borderBottomRightRadius: responsiveWidth(2),
  },

  // Bottom Navigation Styles
  bottomNavigation: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: responsiveHeight(1.5),
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 8,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: responsiveHeight(0.5),
  },
  navText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    marginTop: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
