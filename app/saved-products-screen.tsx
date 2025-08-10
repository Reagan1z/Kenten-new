"use client"

import { Ionicons } from "@expo/vector-icons"
import { StatusBar } from "expo-status-bar"
import { useEffect, useRef, useState } from "react"
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native"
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

// Sample saved products
const SAVED_PRODUCTS = [
  {
    id: 1,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    verified: true,
    dateSaved: "2 days ago",
    inStock: true,
  },
  {
    id: 2,
    name: "Fresh Carrots",
    price: 12.5,
    weight: "2kg",
    seller: "FarmFresh",
    location: "Kumasi, Ghana",
    verified: true,
    dateSaved: "1 week ago",
    inStock: true,
  },
  {
    id: 3,
    name: "Organic Onions",
    price: 8.75,
    weight: "1.5kg",
    seller: "GreenFields",
    location: "Accra, Ghana",
    verified: true,
    dateSaved: "3 days ago",
    inStock: false,
  },
]

interface SavedProductsScreenProps {
  onBack: () => void
}

export default function SavedProductsScreen({ onBack }: SavedProductsScreenProps) {
  const insets = useSafeAreaInsets()
  const [savedProducts, setSavedProducts] = useState(SAVED_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState("")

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

  const handleRemoveFromSaved = (productId: number) => {
    Alert.alert("Remove from Saved", "Remove this item from your saved products?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setSavedProducts((prev) => prev.filter((item) => item.id !== productId))
        },
      },
    ])
  }

  const handleAddToCart = (product: any) => {
    if (!product.inStock) {
      Alert.alert("Out of Stock", "This product is currently out of stock.")
      return
    }
    Alert.alert("Added to Cart!", `${product.name} has been added to your cart.`)
  }

  const getProductIcon = (productName: string) => {
    if (productName.includes("Tomato")) return "🍅"
    if (productName.includes("Carrot")) return "🥕"
    if (productName.includes("Onion")) return "🧅"
    return "🥬"
  }

  const renderProduct = ({ item }: { item: any }) => (
    <Animated.View
      style={[
        styles.productCard,
        !item.inStock && styles.outOfStockCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Product Image */}
      <View style={styles.productImageContainer}>
        <View style={[styles.productImage, { backgroundColor: "#F5F5F5" }]}>
          <Text style={styles.productImagePlaceholder}>{getProductIcon(item.name)}</Text>
        </View>
        {!item.inStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View style={styles.productDetails}>
        <View style={styles.productHeader}>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{item.seller}</Text>
            {item.verified && <Ionicons name="checkmark-circle" size={responsiveFontSize(12)} color="#FBC02D" />}
          </View>
          <Text style={styles.dateSaved}>{item.dateSaved}</Text>
        </View>

        <Text style={styles.productName}>{item.name}</Text>

        <View style={styles.locationInfo}>
          <Ionicons name="location-outline" size={responsiveFontSize(12)} color="rgba(0, 0, 0, 0.6)" />
          <Text style={styles.locationText}>{item.location}</Text>
        </View>

        <View style={styles.priceWeightContainer}>
          <View style={styles.priceInfo}>
            <Text style={styles.currencySymbol}>₵</Text>
            <Text style={styles.price}>{item.price.toFixed(2)}</Text>
          </View>
          <Text style={styles.weight}>{item.weight}</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.addToCartButton, !item.inStock && styles.disabledButton]}
            onPress={() => handleAddToCart(item)}
            activeOpacity={0.8}
            disabled={!item.inStock}
          >
            <Ionicons name="bag" size={responsiveFontSize(14)} color={item.inStock ? "#FFFFFF" : "#999999"} />
            <Text style={[styles.addToCartText, !item.inStock && styles.disabledButtonText]}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveFromSaved(item.id)}
            activeOpacity={0.7}
          >
            <Ionicons name="heart" size={responsiveFontSize(16)} color="#E74C3C" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  )

  const renderEmptyState = () => (
    <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
      <Ionicons name="bookmark-outline" size={responsiveFontSize(80)} color="#A3CC83" />
      <Text style={styles.emptyStateTitle}>No Saved Products</Text>
      <Text style={styles.emptyStateSubtitle}>
        Start browsing and save your favorite products by tapping the heart icon
      </Text>
      <TouchableOpacity style={styles.browseButton} onPress={handleBack} activeOpacity={0.8}>
        <Text style={styles.browseButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </Animated.View>
  )

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" backgroundColor="#F6FFF5" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Products</Text>
        <View style={styles.headerSpacer} />
      </Animated.View>

      {/* Search Bar */}
      <Animated.View style={[styles.searchContainer, { opacity: fadeAnim }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.67)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search saved products..."
            placeholderTextColor="rgba(30, 30, 30, 0.67)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </Animated.View>

      {/* Products List */}
      {savedProducts.length > 0 ? (
        <FlatList
          data={savedProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productsList}
          numColumns={2}
          columnWrapperStyle={styles.productRow}
        />
      ) : (
        renderEmptyState()
      )}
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
  headerSpacer: {
    width: responsiveWidth(10),
  },

  // Search Bar
  searchContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
  },
  searchBar: {
    backgroundColor: "#FFFFFF",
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

  // Products List
  productsList: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
  },
  productRow: {
    justifyContent: "space-between",
    marginBottom: responsiveHeight(2),
  },

  // Product Card
  productCard: {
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
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
  },
  sellerInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  sellerName: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginRight: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  dateSaved: {
    fontSize: responsiveFontSize(10),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  productName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  locationText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  priceWeightContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(1.5),
  },
  priceInfo: {
    flexDirection: "row",
    alignItems: "center",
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
  weight: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Action Buttons
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: "#795548",
    borderRadius: responsiveWidth(1.5),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(1.5),
    marginRight: responsiveWidth(2),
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
  removeButton: {
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    backgroundColor: "rgba(231, 76, 60, 0.1)",
  },

  // Empty State
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(8),
  },
  emptyStateTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  emptyStateSubtitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    textAlign: "center",
    lineHeight: responsiveFontSize(24),
    marginBottom: responsiveHeight(3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  browseButton: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
  },
  browseButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
