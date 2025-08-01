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

// Order status types
type OrderStatus = "Processing" | "Pending" | "Delivered" | "Cancelled"
type FilterTab = "All" | "Pending" | "Processing" | "Delivered" | "Cancelled"

// Order interface
interface Order {
  id: number
  name: string
  price: number
  weight: string
  date: string
  status: OrderStatus
  image: string
  isOrganic: boolean
}

// Sample orders data
const ORDERS_DATA: Order[] = [
  {
    id: 1,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    date: "June 23,2025",
    status: "Processing",
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 2,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    date: "June 23,2025",
    status: "Pending",
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 3,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    date: "June 23,2025",
    status: "Delivered",
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 4,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    date: "June 23,2025",
    status: "Cancelled",
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
  {
    id: 5,
    name: "Burkina Tomatoes",
    price: 15.67,
    weight: "3kg",
    date: "June 23,2025",
    status: "Delivered",
    image: "/assets/images/tomato-basket.png",
    isOrganic: true,
  },
]

const FILTER_TABS: FilterTab[] = ["All", "Pending", "Processing", "Delivered", "Cancelled"]

interface OrdersScreenProps {
  onBack: () => void
}

export default function OrdersScreen({ onBack }: OrdersScreenProps) {
  const insets = useSafeAreaInsets()
  const [activeFilter, setActiveFilter] = useState<FilterTab>("All")
  const [orders, setOrders] = useState<Order[]>(ORDERS_DATA)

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

  const handleFilterPress = (filter: FilterTab) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setActiveFilter(filter)
  }

  const getFilteredOrders = () => {
    if (activeFilter === "All") {
      return orders
    }
    return orders.filter((order) => order.status === activeFilter)
  }

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "Processing":
        return "#6A8CF9"
      case "Pending":
        return "rgba(0, 0, 0, 0.45)"
      case "Delivered":
        return "#08CA15"
      case "Cancelled":
        return "rgba(255, 21, 21, 0.73)"
      default:
        return "rgba(0, 0, 0, 0.45)"
    }
  }

  const renderFilterTab = (tab: FilterTab) => {
    const isActive = activeFilter === tab
    const count = tab === "All" ? orders.length : orders.filter((order) => order.status === tab).length

    return (
      <TouchableOpacity
        key={tab}
        style={[styles.filterTab, isActive && styles.activeFilterTab]}
        onPress={() => handleFilterPress(tab)}
        activeOpacity={0.7}
      >
        <Text style={[styles.filterTabText, isActive && styles.activeFilterTabText]}>
          {tab}
          {tab === "All" && `(${count})`}
        </Text>
        {isActive && <View style={styles.filterTabUnderline} />}
      </TouchableOpacity>
    )
  }

  const renderOrderItem = ({ item, index }: { item: Order; index: number }) => (
    <Animated.View
      key={item.id}
      style={[
        styles.orderCard,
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

        <View style={styles.priceRow}>
          <Text style={styles.currencySymbol}>₵</Text>
          <Text style={styles.priceText}>{item.price.toFixed(2)}</Text>
        </View>

        <Text style={styles.statusText} style={[styles.statusText, { color: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>

      {/* Date */}
      <View style={styles.dateContainer}>
        <Text style={styles.dateText}>{item.date}</Text>
      </View>
    </Animated.View>
  )

  const filteredOrders = getFilteredOrders()

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" backgroundColor="#F6FFF5" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Order</Text>

        <View style={styles.headerSpacer} />
      </Animated.View>

      {/* Filter Tabs */}
      <Animated.View style={[styles.filterContainer, { opacity: fadeAnim }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {FILTER_TABS.map(renderFilterTab)}
        </ScrollView>
      </Animated.View>

      {/* Orders List */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredOrders.length > 0 ? (
          filteredOrders.map((item, index) => renderOrderItem({ item, index }))
        ) : (
          <Animated.View style={[styles.emptyOrders, { opacity: fadeAnim }]}>
            <Ionicons name="receipt-outline" size={responsiveFontSize(64)} color="#A3CC83" />
            <Text style={styles.emptyOrdersTitle}>No orders found</Text>
            <Text style={styles.emptyOrdersSubtitle}>
              {activeFilter === "All" ? "You haven't placed any orders yet" : `No ${activeFilter.toLowerCase()} orders`}
            </Text>
          </Animated.View>
        )}
      </ScrollView>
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

  // Filter Tabs
  filterContainer: {
    backgroundColor: "#F6FFF5",
    paddingVertical: responsiveHeight(1),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  filterScrollContent: {
    paddingHorizontal: responsiveWidth(4),
    gap: responsiveWidth(6),
  },
  filterTab: {
    paddingVertical: responsiveHeight(1),
    position: "relative",
  },
  activeFilterTab: {
    // Active state handled by text color and underline
  },
  filterTabText: {
    fontSize: responsiveFontSize(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.45)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  activeFilterTabText: {
    color: "#2D5A27",
  },
  filterTabUnderline: {
    position: "absolute",
    bottom: -responsiveHeight(1),
    left: 0,
    right: 0,
    height: responsiveHeight(0.5),
    backgroundColor: "#795548",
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

  // Order Card Styles
  orderCard: {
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
    alignItems: "center",
    justifyContent: "center",
  },
  imageGlow: {
    position: "absolute",
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: "#28A84A",
    opacity: 0.6,
    top: responsiveWidth(-2),
    left: responsiveWidth(-2),
    zIndex: 0,
  },
  productImage: {
    width: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(2),
    zIndex: 1,
    backgroundColor: "transparent",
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
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  productMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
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
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1),
  },
  currencySymbol: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  priceText: {
    fontSize: responsiveFontSize(20),
    fontWeight: "800",
    color: "#000000",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "Be Vietnam" : "Roboto",
  },
  statusText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Date Container
  dateContainer: {
    alignItems: "flex-end",
  },
  dateText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.26)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Empty Orders
  emptyOrders: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: responsiveHeight(10),
  },
  emptyOrdersTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  emptyOrdersSubtitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
