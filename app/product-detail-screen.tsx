"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Platform,
  Vibration,
  Image,
  Alert,
  FlatList,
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

// Product interface
interface Product {
  id: number
  name: string
  seller: string
  price: number
  rating: number
  description: string
  image: string
  verified: boolean
}

// Sample product data
const PRODUCT_DATA: Product = {
  id: 1,
  name: "Burkina Tomatoes",
  seller: "SamboAgri",
  price: 15.67,
  rating: 4.5,
  description:
    "Bright red, ripe, and bursting with flavor — our farm-fresh tomatoes are perfect for salads, sauces, and everyday cooking. Carefully handpicked to ensure quality and freshness, these tomatoes are rich in vitamins A and C, and naturally low in calories.",
  image: "/assets/images/tomato-detail.png",
  verified: true,
}

// Recommended products data
const RECOMMENDED_PRODUCTS = [
  {
    id: 2,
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
    id: 3,
    name: "Organic Onions",
    price: 8.75,
    weight: "1.5kg",
    seller: "GreenFields",
    location: "Accra, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 4,
    name: "Sweet Potatoes",
    price: 18.9,
    weight: "3kg",
    seller: "SamboAgri",
    location: "Dormabin, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
  {
    id: 5,
    name: "Fresh Peppers",
    price: 15.25,
    weight: "1kg",
    seller: "SpiceGarden",
    location: "Tamale, Ghana",
    image: "/placeholder.svg?height=90&width=154",
    verified: true,
    liked: false,
  },
]

interface ProductDetailScreenProps {
  onBack: () => void
  productId?: number
}

export default function ProductDetailScreen({ onBack, productId }: ProductDetailScreenProps) {
  const insets = useSafeAreaInsets()
  const [quantity, setQuantity] = useState(1)
  const [isLiked, setIsLiked] = useState(false)
  const [cartCount, setCartCount] = useState(13)
  const [isLoading, setIsLoading] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current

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
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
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

  const handleQuantityChange = (change: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setQuantity((prev) => Math.max(1, prev + change))
  }

  const handleLikePress = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setIsLiked((prev) => !prev)
  }

  const handleAddToCart = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }

    setIsLoading(true)
    setCartCount((prev) => prev + quantity)

    // Simulate adding to cart
    setTimeout(() => {
      setIsLoading(false)
      Alert.alert("Added to Cart!", `${quantity} ${PRODUCT_DATA.name} added to your cart successfully.`, [
        { text: "OK" },
      ])
    }, 1000)
  }

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Ionicons key={`full-${i}`} name="star" size={responsiveFontSize(20)} color="#12931B" style={styles.star} />,
      )
    }

    if (hasHalfStar) {
      stars.push(
        <Ionicons
          key="half"
          name="star-half"
          size={responsiveFontSize(20)}
          color="#12931B"
          style={[styles.star, { opacity: 0.5 }]}
        />,
      )
    }

    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <Ionicons
          key={`empty-${i}`}
          name="star-outline"
          size={responsiveFontSize(20)}
          color="#12931B"
          style={styles.star}
        />,
      )
    }

    return stars
  }

  const renderRecommendedProduct = ({ item }: { item: (typeof RECOMMENDED_PRODUCTS)[0] }) => (
    <TouchableOpacity style={styles.recommendedCard} activeOpacity={0.9}>
      <View style={styles.recommendedImageContainer}>
        <View style={[styles.recommendedImage, { backgroundColor: "#F5F5F5" }]}>
          <Text style={styles.recommendedImagePlaceholder}>🥕</Text>
        </View>
        <TouchableOpacity style={styles.recommendedLikeButton} activeOpacity={0.7}>
          <Ionicons name="heart-outline" size={responsiveFontSize(14)} color="#35682E" />
        </TouchableOpacity>
      </View>

      <View style={styles.recommendedInfo}>
        <View style={styles.recommendedSellerInfo}>
          <Text style={styles.recommendedSellerName}>{item.seller}</Text>
          {item.verified && <Ionicons name="checkmark-circle" size={responsiveFontSize(10)} color="#FBC02D" />}
        </View>

        <Text style={styles.recommendedProductName}>{item.name}</Text>

        <View style={styles.recommendedPriceInfo}>
          <Text style={styles.recommendedCurrencySymbol}>₵</Text>
          <Text style={styles.recommendedPrice}>{item.price.toFixed(2)}</Text>
        </View>

        <Text style={styles.recommendedWeight}>{item.weight}</Text>

        <TouchableOpacity style={styles.recommendedBuyButton} activeOpacity={0.8}>
          <Text style={styles.recommendedBuyButtonText}>Buy Now</Text>
          <Ionicons name="bag" size={responsiveFontSize(12)} color="#FBC02D" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cartButton} activeOpacity={0.7}>
          <View style={styles.cartContainer}>
            <View style={styles.cartBackground}>
              <Ionicons name="bag-outline" size={responsiveFontSize(24)} color="#000000" />
            </View>
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Product Image */}
        <Animated.View
          style={[
            styles.imageSection,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.imageContainer}>
            <View style={styles.imageGlow} />
            <Image
              source={require("../assets/images/tomato-detail.png")}
              style={styles.productImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Product Details */}
        <Animated.View
          style={[
            styles.detailsSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Product Name */}
          <Text style={styles.productName}>{PRODUCT_DATA.name}</Text>

          {/* Seller Info */}
          <View style={styles.sellerContainer}>
            <Text style={styles.sellerName}>{PRODUCT_DATA.seller}</Text>
            {PRODUCT_DATA.verified && (
              <Ionicons
                name="checkmark-circle"
                size={responsiveFontSize(15)}
                color="#FBC02D"
                style={styles.verifiedIcon}
              />
            )}
          </View>

          {/* Rating */}
          <View style={styles.ratingContainer}>{renderStars(PRODUCT_DATA.rating)}</View>

          {/* Quantity and Price */}
          <View style={styles.quantityPriceContainer}>
            {/* Quantity Selector */}
            <View style={styles.quantitySelector}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(-1)}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={responsiveFontSize(24)} color="#000000" />
              </TouchableOpacity>

              <Text style={styles.quantityText}>{quantity}</Text>

              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(1)}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={responsiveFontSize(24)} color="#000000" />
              </TouchableOpacity>
            </View>

            {/* Price */}
            <View style={styles.priceContainer}>
              <Text style={styles.currencySymbol}>₵</Text>
              <Text style={styles.priceText}>{PRODUCT_DATA.price.toFixed(2)}</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.description}>{PRODUCT_DATA.description}</Text>
        </Animated.View>

        {/* Recommended Products Section */}
        <Animated.View
          style={[
            styles.recommendedSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended for you</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={RECOMMENDED_PRODUCTS}
            renderItem={renderRecommendedProduct}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendedList}
          />
        </Animated.View>

        {/* Bottom Spacing for Action Bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Bottom Action Bar */}
      <Animated.View style={[styles.actionBar, { opacity: fadeAnim }]}>
        <View style={styles.blurBackground} />

        <View style={styles.actionContainer}>
          {/* Like Button */}
          <TouchableOpacity style={styles.likeButton} onPress={handleLikePress} activeOpacity={0.7}>
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={responsiveFontSize(24)}
              color={isLiked ? "#E74C3C" : "#D9D9D9"}
            />
          </TouchableOpacity>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[styles.addToCartButton, isLoading && styles.addToCartButtonDisabled]}
            onPress={handleAddToCart}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <View style={styles.addToCartContent}>
              <Text style={styles.addToCartText}>{isLoading ? "Adding..." : "Add to cart"}</Text>
              <Ionicons name="bag" size={responsiveFontSize(24)} color="#FBC02D" />
            </View>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header Styles
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: responsiveWidth(2),
    marginLeft: -responsiveWidth(2),
  },
  backText: {
    fontSize: responsiveFontSize(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.81)",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  cartButton: {
    padding: responsiveWidth(2),
  },
  cartContainer: {
    position: "relative",
  },
  cartBackground: {
    backgroundColor: "rgba(192, 239, 186, 0.42)",
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(2.5),
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    top: -responsiveHeight(0.5),
    right: -responsiveWidth(1),
    backgroundColor: "rgba(254, 27, 27, 0.69)",
    borderRadius: responsiveWidth(3),
    minWidth: responsiveWidth(6),
    height: responsiveWidth(6),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(1),
  },
  cartBadgeText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },

  // Image Section
  imageSection: {
    alignItems: "center",
    paddingVertical: responsiveHeight(3),
  },
  imageContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  imageGlow: {
    position: "absolute",
    width: responsiveWidth(42),
    height: responsiveWidth(44),
    borderRadius: responsiveWidth(21),
    opacity: 0.6,
    top: responsiveWidth(6),
    left: responsiveWidth(6),
    zIndex: 0,
  },
  productImage: {
    width: responsiveWidth(63),
    height: responsiveWidth(63),
    zIndex: 1,
  },

  // Details Section
  detailsSection: {
    paddingHorizontal: responsiveWidth(6),
    paddingBottom: responsiveHeight(12),
  },
  productName: {
    fontSize: responsiveFontSize(24),
    fontWeight: "800",
    color: "#000000",
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  sellerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1.5),
  },
  sellerName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  verifiedIcon: {
    marginLeft: responsiveWidth(2),
  },

  // Rating
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(3),
  },
  star: {
    marginRight: responsiveWidth(1.5),
  },

  // Quantity and Price
  quantityPriceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(4),
  },
  quantitySelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.55)",
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1.5),
  },
  quantityButton: {
    padding: responsiveWidth(1),
  },
  quantityText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginHorizontal: responsiveWidth(6),
    minWidth: responsiveWidth(4),
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  currencySymbol: {
    fontSize: responsiveFontSize(24),
    fontWeight: "800",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  priceText: {
    fontSize: responsiveFontSize(24),
    fontWeight: "800",
    color: "#000000",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },

  // Description
  description: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.5)",
    lineHeight: responsiveFontSize(22),
    letterSpacing: 0.06,
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Action Bar
  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: responsiveHeight(16),
  },
  blurBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    opacity: 0.95,
  },
  actionContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(6),
    paddingTop: responsiveHeight(2),
    gap: responsiveWidth(4),
  },
  likeButton: {
    width: responsiveWidth(16),
    height: responsiveHeight(8),
    backgroundColor: "#FFFAFA",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.35)",
    borderRadius: responsiveWidth(2.5),
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  addToCartButton: {
    flex: 1,
    height: responsiveHeight(8),
    backgroundColor: "#795548",
    borderRadius: responsiveWidth(2.5),
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  addToCartButtonDisabled: {
    backgroundColor: "rgba(121, 85, 72, 0.6)",
  },
  addToCartContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(3),
  },
  addToCartText: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },

  // Scroll Content
  scrollContent: {
    paddingBottom: responsiveHeight(12), // Space for sticky action bar
  },

  // Recommended Section
  recommendedSection: {
    paddingHorizontal: responsiveWidth(6),
    paddingTop: responsiveHeight(4),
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
  recommendedList: {
    gap: responsiveWidth(4),
    paddingRight: responsiveWidth(6),
  },

  // Recommended Product Card
  recommendedCard: {
    width: responsiveWidth(35),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(2),
    elevation: 1,
    marginBottom: 20
   
  },
  recommendedImageContainer: {
    position: "relative",
  },
  recommendedImage: {
    width: "100%",
    height: responsiveHeight(9),
    alignItems: "center",
    justifyContent: "center",
  },
  recommendedImagePlaceholder: {
    fontSize: responsiveFontSize(32),
  },
  recommendedLikeButton: {
    position: "absolute",
    top: responsiveHeight(0.5),
    right: responsiveWidth(2),
    backgroundColor: "#D9D9D9",
    borderRadius: responsiveWidth(1),
    padding: responsiveWidth(1),
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    alignItems: "center",
    justifyContent: "center",
  },
  recommendedInfo: {
    padding: responsiveWidth(2.5),
  },
  recommendedSellerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
  },
  recommendedSellerName: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginRight: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  recommendedProductName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  recommendedPriceInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(0.5),
  },
  recommendedCurrencySymbol: {
    fontSize: responsiveFontSize(14),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  recommendedPrice: {
    fontSize: responsiveFontSize(14),
    fontWeight: "700",
    color: "#000000",
    marginLeft: responsiveWidth(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  recommendedWeight: {
    fontSize: responsiveFontSize(10),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.44)",
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  recommendedBuyButton: {
    backgroundColor: "#795548",
    borderRadius: responsiveWidth(1),
    paddingVertical: responsiveHeight(0.8),
    paddingHorizontal: responsiveWidth(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(1.5),
  },
  recommendedBuyButtonText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Bottom Spacing
  bottomSpacing: {
    height: responsiveHeight(2),
  },
})
