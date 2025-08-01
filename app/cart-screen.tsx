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

// Cart item interface
interface CartItem {
  id: number
  name: string
  price: number
  weight: string
  quantity: number
  image: string
  isOrganic: boolean
}

// Sample cart data
const INITIAL_CART_ITEMS: CartItem[] = [
  {
    id: 1,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    quantity: 1,
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 2,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    quantity: 1,
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 3,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    quantity: 1,
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 4,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    quantity: 1,
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 5,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    quantity: 1,
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
]

interface CartScreenProps {
  onBack: () => void
}

export default function CartScreen({ onBack }: CartScreenProps) {
  const insets = useSafeAreaInsets()
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS)
  const [isLoading, setIsLoading] = useState(false)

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

  const updateQuantity = (itemId: number, change: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }

    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === itemId) {
            const newQuantity = Math.max(0, item.quantity + change)
            return { ...item, quantity: newQuantity }
          }
          return item
        })
        .filter((item) => item.quantity > 0),
    )
  }

  const removeItem = (itemId: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }

    Alert.alert("Remove Item", "Are you sure you want to remove this item from your cart?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId))
        },
      },
    ])
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handleCheckout = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }

    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add items to your cart before checkout.")
      return
    }

    setIsLoading(true)

    // Simulate checkout process
    setTimeout(() => {
      setIsLoading(false)
      Alert.alert(
        "Checkout Successful!",
        `Your order of GHS ${calculateTotal().toFixed(2)} has been placed successfully.`,
        [{ text: "OK", onPress: () => onBack() }],
      )
    }, 2000)
  }

  const renderCartItem = ({ item, index }: { item: CartItem; index: number }) => (
    <Animated.View
      key={item.id}
      style={[
        styles.cartItemCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Product Image with Glow Effect */}
      <View style={styles.imageContainer}>
        <View style={styles.imageGlow} />
        <Image
          source={require("../assets/images/tomato-basket.png")}
          style={styles.productImage}
          resizeMode="contain"
        />
      </View>

      {/* Product Details */}
      <View style={styles.productDetails}>
        <Text style={styles.productName}>{item.name}</Text>

        <View style={styles.productMeta}>
          <Text style={styles.organicLabel}>Organic</Text>
          <View style={styles.weightBadge}>
            <Text style={styles.weightText}>{item.weight}</Text>
          </View>
        </View>

        {/* Quantity Controls */}
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.id, -1)}
            activeOpacity={0.7}
          >
            <Ionicons name="remove" size={responsiveFontSize(16)} color="#000000" />
          </TouchableOpacity>

          <Text style={styles.quantityText}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.id, 1)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={responsiveFontSize(16)} color="#000000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Price and Remove */}
      <View style={styles.priceContainer}>
        <View style={styles.priceRow}>
          <Text style={styles.currencySymbol}>₵</Text>
          <Text style={styles.priceText}>{(item.price * item.quantity).toFixed(2)}</Text>
        </View>

        <TouchableOpacity style={styles.removeButton} onPress={() => removeItem(item.id)} activeOpacity={0.7}>
          <Ionicons name="trash-outline" size={responsiveFontSize(16)} color="#E74C3C" />
        </TouchableOpacity>
      </View>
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

        <Text style={styles.headerTitle}>Cart</Text>

        <View style={styles.headerSpacer} />
      </Animated.View>

      {/* Cart Items */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {cartItems.length > 0 ? (
          cartItems.map((item, index) => renderCartItem({ item, index }))
        ) : (
          <Animated.View style={[styles.emptyCart, { opacity: fadeAnim }]}>
            <Ionicons name="bag-outline" size={responsiveFontSize(64)} color="#A3CC83" />
            <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
            <Text style={styles.emptyCartSubtitle}>Add some products to get started</Text>
            <TouchableOpacity style={styles.shopNowButton} onPress={handleBack} activeOpacity={0.8}>
              <Text style={styles.shopNowText}>Shop Now</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>

      {/* Checkout Section */}
      {cartItems.length > 0 && (
        <Animated.View style={[styles.checkoutContainer, { opacity: fadeAnim }]}>
          {/* Order Summary */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)
              </Text>
              <Text style={styles.summaryValue}>₵{calculateTotal().toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₵5.00</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₵{(calculateTotal() + 5).toFixed(2)}</Text>
            </View>
          </View>

          {/* Checkout Button */}
          <TouchableOpacity
            style={[styles.checkoutButton, isLoading && styles.checkoutButtonDisabled]}
            onPress={handleCheckout}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <View style={styles.checkoutButtonContent}>
              {isLoading ? (
                <Text style={styles.checkoutButtonText}>Processing...</Text>
              ) : (
                <>
                  <Text style={styles.checkoutButtonText}>Checkout (GHS {(calculateTotal() + 5).toFixed(2)})</Text>
                  <Ionicons name="bag" size={responsiveFontSize(20)} color="#FFFFFF" />
                </>
              )}
            </View>
          </TouchableOpacity>
        </Animated.View>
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
    backgroundColor: "#F6FFF5",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  backButton: {
    padding: responsiveWidth(2),
    marginLeft: -responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(26),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  headerSpacer: {
    width: responsiveWidth(10),
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(2),
  },

  // Cart Item Styles
  cartItemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.07)",
  },

  // Image Styles
  imageContainer: {
    position: "relative",
    marginRight: responsiveWidth(4),
  },
  imageGlow: {
    position: "absolute",
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: "#28A84A",
    opacity: 0.3,
    top: responsiveWidth(1),
    left: responsiveWidth(1),
    zIndex: 0,
  },
  productImage: {
    width: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(2),
    zIndex: 1,
  },

  // Product Details
  productDetails: {
    flex: 1,
    marginRight: responsiveWidth(2),
  },
  productName: {
    fontSize: responsiveFontSize(18),
    fontWeight: "800",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  productMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1.5),
  },
  organicLabel: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.26)",
    marginRight: responsiveWidth(3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  weightBadge: {
    backgroundColor: "rgba(63, 154, 30, 0.63)",
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
  },
  weightText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "800",
    color: "rgba(255, 255, 255, 0.81)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Quantity Controls
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: responsiveWidth(4),
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
  quantityText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#000000",
    marginHorizontal: responsiveWidth(4),
    minWidth: responsiveWidth(6),
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Price Container
  priceContainer: {
    alignItems: "flex-end",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  currencySymbol: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  priceText: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#000000",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  removeButton: {
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    backgroundColor: "rgba(231, 76, 60, 0.1)",
  },

  // Empty Cart
  emptyCart: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: responsiveHeight(10),
  },
  emptyCartTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  emptyCartSubtitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    marginBottom: responsiveHeight(3),
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  shopNowButton: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
  },
  shopNowText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Checkout Container
  checkoutContainer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },

  // Summary Styles
  summaryContainer: {
    marginBottom: responsiveHeight(2),
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  summaryLabel: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.7)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  summaryValue: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.1)",
    paddingTop: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  totalLabel: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  totalValue: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Checkout Button
  checkoutButton: {
    backgroundColor: "#795548",
    borderRadius: responsiveWidth(2.5),
    paddingVertical: responsiveHeight(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  checkoutButtonDisabled: {
    backgroundColor: "rgba(121, 85, 72, 0.6)",
  },
  checkoutButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(3),
  },
  checkoutButtonText: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
