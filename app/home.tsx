"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Platform,
  Vibration,
  Image,
  FlatList,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import CategoryScreen from "./category-screen"
import CartScreen from "./cart-screen"
import OrdersScreen from "./orders-screen"
import ProductDetailScreen from "./product-detail-screen"
import SavedProductsScreen from "./saved-products-screen"
import BestSellingScreen from "./best-selling-screen"
import ProfileScreen from "./profile-screen"
import ScannerScreen from "./scanner-screen"
import MainCategoriesScreen from "./main-categories-screen"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive dimensions
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Updated categories with proper colors and icons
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

const PRODUCTS = [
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
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 3,
    name: "Fresh Carrots",
    price: 12.5,
    weight: "2kg",
    seller: "FarmFresh",
    location: "Kumasi, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 4,
    name: "Organic Onions",
    price: 8.75,
    weight: "1.5kg",
    seller: "GreenFields",
    location: "Accra, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
]

// Updated banner data with new agricultural images
const BANNER_DATA = [
  {
    id: 1,
    title: "Linha Produtividade",
    subtitle: "Premium farm inputs for better yields",
    bank: "Agricultural Solutions",
    image: require("../assets/images/banner-1.jpg"),
  },
  {
    id: 2,
    title: "PLANTO DRIP +",
    subtitle: "Organic bio extract for drip irrigation",
    bank: "Pralshar Bio Products",
    image: require("../assets/images/banner-2.jpg"),
  },
  {
    id: 3,
    title: "John Deere 5210",
    subtitle: "Four gear range tractor - Best decision!",
    bank: "John Deere",
    image: require("../assets/images/banner-3.jpg"),
  },
]

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [likedProducts, setLikedProducts] = useState<number[]>([])
  const [cartCount, setCartCount] = useState(13)
  const [showLocationDropdown, setShowLocationDropdown] = useState(false)
  const [currentScreen, setCurrentScreen] = useState<
    | "home"
    | "category"
    | "cart"
    | "orders"
    | "product"
    | "saved"
    | "bestSelling"
    | "profile"
    | "scanner"
    | "mainCategories"
  >("home")
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [selectedFilters, setSelectedFilters] = useState({
    category: "All",
    priceRange: "All",
    location: "All",
    verified: false,
    inStock: true,
  })
  const [availableLocations] = useState([
    "Ayeduase New Site, Kumasi",
    "Ayeduase Old Site, Kumasi",
    "KNUST Campus, Kumasi",
    "Kentinkrono, Kumasi",
    "Bomso, Kumasi",
  ])
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null)
  const [pressedCategory, setPressedCategory] = useState<number | null>(null)

  // Animation values
  const headerOpacity = useRef(new Animated.Value(0)).current
  const categoriesOpacity = useRef(new Animated.Value(0)).current
  const productsOpacity = useRef(new Animated.Value(0)).current
  const bannerScale = useRef(new Animated.Value(0.9)).current

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(bannerScale, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      Animated.timing(categoriesOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.delay(200),
      Animated.timing(productsOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()

    // Auto-scroll banner
    const bannerInterval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % BANNER_DATA.length)
    }, 4000)

    return () => clearInterval(bannerInterval)
  }, [])

  const handleCategoryPress = (category: (typeof CATEGORIES)[0]) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setPressedCategory(category.id)

    // Reset pressed state after animation
    setTimeout(() => {
      setPressedCategory(null)
      setSelectedCategory(category.name)
      setCurrentScreen("category")
    }, 150)

    console.log("Category pressed:", category.name)
  }

  const handleViewAllCategories = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("mainCategories")
  }

  const handleBestSellingViewAll = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("bestSelling")
  }

  const handleProductLike = (productId: number) => {
    setLikedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  const handleBuyNow = (product: (typeof PRODUCTS)[0]) => {
    setCartCount((prev) => prev + 1)
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }
    console.log("Buy now:", product.name)
  }

  const handleProductPress = (productId: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setSelectedProduct(productId)
    setCurrentScreen("product")
  }

  const handleScan = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("scanner")
  }

  const handleFilter = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setShowFilterModal(true)
  }

  const handleCartPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("cart")
  }

  const handleSavedPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log("Saved pressed - navigating to saved screen")
    setCurrentScreen("saved")
  }

  const renderCategory = ({ item }: { item: (typeof CATEGORIES)[0] }) => {
    const isPressed = pressedCategory === item.id

    return (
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
          <Text style={[styles.categoryIcon, { color: isPressed ? item.activeColor : item.color }]}>{item.icon}</Text>
        </Animated.View>
        <Text style={styles.categoryText}>{item.name}</Text>
      </TouchableOpacity>
    )
  }

  const renderProduct = ({ item }: { item: (typeof PRODUCTS)[0] }) => (
    <TouchableOpacity onPress={() => handleProductPress(item.id)} activeOpacity={0.9}>
      <View style={styles.productCard}>
        <View style={styles.productImageContainer}>
          <View style={[styles.productImage, { backgroundColor: "#F5F5F5" }]}>
            <Text style={styles.productImagePlaceholder}>
              {item.name.includes("Banana")
                ? "🍌"
                : item.name.includes("Tomato")
                  ? "🍅"
                  : item.name.includes("Carrot")
                    ? "🥕"
                    : "🧅"}
            </Text>
          </View>
          <TouchableOpacity style={styles.likeButton} onPress={() => handleProductLike(item.id)} activeOpacity={0.7}>
            <Ionicons
              name={likedProducts.includes(item.id) ? "heart" : "heart-outline"}
              size={responsiveFontSize(16)}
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
      </View>
    </TouchableOpacity>
  )

  const handleBackToHome = () => {
    setCurrentScreen("home")
    setSelectedCategory("")
    setSelectedProduct(null)
  }

  const handleOrdersPress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setCurrentScreen("orders")
  }

  if (currentScreen === "mainCategories") {
    return <MainCategoriesScreen onBack={handleBackToHome} onCategorySelect={handleCategoryPress} />
  }

  if (currentScreen === "category") {
    return <CategoryScreen categoryName={selectedCategory} onBack={handleBackToHome} />
  }

  if (currentScreen === "cart") {
    return <CartScreen onBack={handleBackToHome} />
  }

  if (currentScreen === "orders") {
    return <OrdersScreen onBack={handleBackToHome} />
  }

  if (currentScreen === "product") {
    return <ProductDetailScreen onBack={handleBackToHome} productId={selectedProduct} />
  }

  if (currentScreen === "saved") {
    return <SavedProductsScreen onBack={handleBackToHome} onProductPress={handleProductPress} />
  }

  if (currentScreen === "bestSelling") {
    return <BestSellingScreen onBack={handleBackToHome} onProductPress={handleProductPress} />
  }

  if (currentScreen === "profile") {
    return <ProfileScreen onBack={handleBackToHome} />
  }

  if (currentScreen === "scanner") {
    return <ScannerScreen onBack={handleBackToHome} onProductFound={handleProductPress} />
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#56A24B" translucent={false} />

      {/* Header Section */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <View style={styles.userInfo}>
          <TouchableOpacity
            style={styles.userAvatarButton}
            onPress={() => setCurrentScreen("profile")}
            activeOpacity={0.8}
          >
            <View style={styles.userAvatar}>
              <Ionicons name="person" size={responsiveFontSize(24)} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          <View style={styles.userDetails}>
            <TouchableOpacity onPress={() => setCurrentScreen("profile")} activeOpacity={0.8}>
              <Text style={styles.userName}>Reagan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.locationContainer}
              onPress={() => setShowLocationDropdown(!showLocationDropdown)}
              activeOpacity={0.8}
            >
              <Text style={styles.userLocation}>Ayeduase Ne..</Text>
              <Animated.View
                style={{
                  transform: [{ rotate: showLocationDropdown ? "180deg" : "0deg" }],
                }}
              >
                <Ionicons name="chevron-down" size={responsiveFontSize(16)} color="#FFFFFF" />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Location Dropdown */}
        {showLocationDropdown && (
          <Animated.View style={styles.locationDropdown}>
            <ScrollView style={styles.locationList} showsVerticalScrollIndicator={false}>
              {availableLocations.map((location, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.locationItem}
                  onPress={() => {
                    setShowLocationDropdown(false)
                    // Update user location logic here
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location-outline" size={responsiveFontSize(16)} color="#56A24B" />
                  <Text style={styles.locationItemText}>{location}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        )}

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

      {/* Curved Content Container */}
      <View style={styles.curvedContainer}>
        {/* Search Bar positioned in the curved area */}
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
            <TouchableOpacity onPress={handleFilter} style={styles.filterButton}>
              <Ionicons name="options" size={responsiveFontSize(20)} color="#000000" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          {/* Banner Section */}
          <Animated.View style={[styles.bannerSection, { transform: [{ scale: bannerScale }] }]}>
            <View style={styles.bannerContainer}>
              <Image source={BANNER_DATA[currentBannerIndex].image} style={styles.bannerImage} resizeMode="cover" />
              <View style={styles.bannerOverlay}>
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>{BANNER_DATA[currentBannerIndex].title}</Text>
                  <Text style={styles.bannerSubtitle}>{BANNER_DATA[currentBannerIndex].subtitle}</Text>
                  <Text style={styles.bannerBank}>{BANNER_DATA[currentBannerIndex].bank}</Text>
                </View>
              </View>
            </View>

            {/* Banner Pagination */}
            <View style={styles.paginationContainer}>
              {BANNER_DATA.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    {
                      backgroundColor: index === currentBannerIndex ? "#56A24B" : "rgba(86, 162, 75, 0.4)",
                    },
                  ]}
                />
              ))}
            </View>
          </Animated.View>

          {/* Categories Section */}
          <Animated.View style={[styles.categoriesSection, { opacity: categoriesOpacity }]}>
            <View style={styles.categoriesHeader}>
              <Text style={styles.categoriesTitle}>Categories</Text>
              <TouchableOpacity onPress={handleViewAllCategories} activeOpacity={0.7}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((item) => (
                <View key={item.id} style={styles.categoryWrapper}>
                  {renderCategory({ item })}
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Best Selling Section */}
          <Animated.View style={[styles.bestSellingSection, { opacity: productsOpacity }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Best Selling</Text>
              <TouchableOpacity onPress={handleBestSellingViewAll} activeOpacity={0.7}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={PRODUCTS}
              renderItem={renderProduct}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsList}
            />
          </Animated.View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>

      {/* Filter Modal */}
      {showFilterModal && (
        <View style={styles.modalOverlay}>
          <Animated.View style={styles.filterModal}>
            <View style={styles.filterHeader}>
              <Text style={styles.filterTitle}>Filter Products</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)} style={styles.closeButton}>
                <Ionicons name="close" size={responsiveFontSize(24)} color="#666666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.filterContent}>
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Category</Text>
                {["All", "Fruits", "Vegetables", "Dairy", "Meat"].map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={styles.filterOption}
                    onPress={() => setSelectedFilters((prev) => ({ ...prev, category }))}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selectedFilters.category === category && styles.filterOptionSelected,
                      ]}
                    >
                      {category}
                    </Text>
                    {selectedFilters.category === category && (
                      <Ionicons name="checkmark" size={responsiveFontSize(20)} color="#56A24B" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Price Range</Text>
                {["All", "Under ₵10", "₵10 - ₵20", "₵20 - ₵50", "Over ₵50"].map((range) => (
                  <TouchableOpacity
                    key={range}
                    style={styles.filterOption}
                    onPress={() => setSelectedFilters((prev) => ({ ...prev, priceRange: range }))}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selectedFilters.priceRange === range && styles.filterOptionSelected,
                      ]}
                    >
                      {range}
                    </Text>
                    {selectedFilters.priceRange === range && (
                      <Ionicons name="checkmark" size={responsiveFontSize(20)} color="#56A24B" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.filterActions}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() =>
                  setSelectedFilters({
                    category: "All",
                    priceRange: "All",
                    location: "All",
                    verified: false,
                    inStock: true,
                  })
                }
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => {
                  setShowFilterModal(false)
                  // Apply filters logic here
                }}
              >
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={responsiveFontSize(20)} color="#2D5A27" />
          <Text style={[styles.navText, { color: "#2D5A27" }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setCurrentScreen("mainCategories")}>
          <Ionicons name="grid-outline" size={responsiveFontSize(20)} color="#000" />
          <Text style={[styles.navText, { color: "#000000" }]}>Categories</Text>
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
    backgroundColor: "#2D5A27",
  },
  scrollView: {
    flex: 1,
  },

  // Header Styles
  header: {
    backgroundColor: "#2D5A27",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: responsiveWidth(3),
  },
  userDetails: {
    justifyContent: "center",
  },
  userName: {
    fontSize: responsiveFontSize(24),
    fontWeight: "600",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  userLocation: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "#FFFFFF",
    marginRight: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Curved Container - This creates the main curved effect
  curvedContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(8),
    borderTopRightRadius: responsiveWidth(8),
    marginTop: responsiveHeight(1),
    paddingTop: responsiveHeight(2),
  },

  // Search Bar Styles - Now positioned within the curved container
  searchContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
    zIndex: 10,
  },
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
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(16),
    color: "#000000",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  scanButton: {
    padding: responsiveWidth(2),
  },
  filterButton: {
    padding: responsiveWidth(2),
  },

  // Banner Styles
  bannerSection: {
    paddingTop: responsiveHeight(1),
  },
  bannerContainer: {
    marginHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(4),
    overflow: "hidden",
    
    
    elevation: 8,
    position: "relative",
  },
  bannerImage: {
    width: "100%",
    height: responsiveHeight(20),
  },
  bannerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    
    // backgroundColor: "rgba(0, 0, 0, 0.4)",
    padding: responsiveWidth(4),
  },
  bannerContent: {
    alignItems: "flex-start",
  },
  bannerTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  bannerSubtitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  bannerBank: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: responsiveHeight(2),
    gap: responsiveWidth(2),
  },
  paginationDot: {
    width: responsiveWidth(2),
    height: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
  },

  // Categories Styles - Updated to match the design
  categoriesSection: {
    paddingVertical: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(4),
  },
  categoriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(2),
  },
  categoriesTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  categoriesGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryWrapper: {
    flex: 1,
    alignItems: "center",
  },
  categoryContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: responsiveHeight(1),
  },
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
  categoryIcon: {
    fontSize: responsiveFontSize(28),
  },
  categoryText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "600",
    color: "#000000",
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    maxWidth: responsiveWidth(18),
  },

  // Best Selling Styles
  bestSellingSection: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(2),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  viewAllText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "600",
    color: "#56A24B",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  productsList: {
    gap: responsiveWidth(4),
  },

  // Product Card Styles
  productCard: {
    width: responsiveWidth(40),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    
    elevation: 1,
    
    marginBottom: 20,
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
    width: responsiveWidth(7),
    height: responsiveWidth(7),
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

  // Bottom Spacing
  bottomSpacing: {
    height: responsiveHeight(2),
  },
  // Location Dropdown Styles
  locationDropdown: {
    position: "absolute",
    top: responsiveHeight(12),
    left: responsiveWidth(4),
    right: responsiveWidth(4),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    maxHeight: responsiveHeight(25),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  locationList: {
    maxHeight: responsiveHeight(20),
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  locationItemText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#000000",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  userAvatarButton: {
    marginRight: responsiveWidth(3),
  },

  // Filter Modal Styles
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
    zIndex: 2000,
  },
  filterModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(6),
    borderTopRightRadius: responsiveWidth(6),
    maxHeight: responsiveHeight(70),
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  filterTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  closeButton: {
    padding: responsiveWidth(1),
  },
  filterContent: {
    flex: 1,
    paddingHorizontal: responsiveWidth(4),
  },
  filterSection: {
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  filterSectionTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  filterOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: responsiveHeight(1),
  },
  filterOptionText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  filterOptionSelected: {
    color: "#56A24B",
    fontWeight: "600",
  },
  filterActions: {
    flexDirection: "row",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    gap: responsiveWidth(3),
  },
  clearButton: {
    flex: 1,
    backgroundColor: "rgba(102, 102, 102, 0.1)",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: "center",
  },
  clearButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  applyButton: {
    flex: 1,
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    alignItems: "center",
  },
  applyButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
