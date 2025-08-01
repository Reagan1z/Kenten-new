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
  TextInput,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import CategoryScreen from "./category-screen"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive dimensions
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

// Comprehensive categories with subdivisions
const MAIN_CATEGORIES = [
  {
    id: 1,
    name: "Crops",
    icon: "🌾",
    color: "#FFA726",
    bgColor: "#FFF3E0",
    activeColor: "#FF8F00",
    activeBgColor: "#FFE0B2",
    subcategories: [
      { id: 11, name: "Cereals", icon: "🌾", items: ["Rice", "Maize", "Wheat", "Millet", "Sorghum"] },
      { id: 12, name: "Vegetables", icon: "🥬", items: ["Tomatoes", "Onions", "Peppers", "Cabbage", "Carrots"] },
      { id: 13, name: "Fruits", icon: "🍎", items: ["Bananas", "Oranges", "Mangoes", "Pineapples", "Avocados"] },
      { id: 14, name: "Legumes", icon: "🫘", items: ["Beans", "Cowpeas", "Groundnuts", "Soybeans", "Bambara nuts"] },
      { id: 15, name: "Tubers", icon: "🥔", items: ["Yam", "Cassava", "Sweet Potato", "Cocoyam", "Plantain"] },
      { id: 16, name: "Cash Crops", icon: "☕", items: ["Cocoa", "Coffee", "Cotton", "Tobacco", "Oil Palm"] },
    ],
  },
  {
    id: 2,
    name: "Livestock",
    icon: "🐄",
    color: "#8D6E63",
    bgColor: "#EFEBE9",
    activeColor: "#5D4037",
    activeBgColor: "#D7CCC8",
    subcategories: [
      { id: 21, name: "Cattle", icon: "🐄", items: ["Dairy Cows", "Beef Cattle", "Calves", "Bulls", "Breeding Stock"] },
      { id: 22, name: "Poultry", icon: "🐔", items: ["Chickens", "Ducks", "Turkeys", "Guinea Fowl", "Eggs"] },
      { id: 23, name: "Small Ruminants", icon: "🐐", items: ["Goats", "Sheep", "Kids", "Lambs", "Breeding Stock"] },
      { id: 24, name: "Pigs", icon: "🐷", items: ["Piglets", "Breeding Pigs", "Fattening Pigs", "Boars", "Sows"] },
      {
        id: 25,
        name: "Fish & Aquaculture",
        icon: "🐟",
        items: ["Tilapia", "Catfish", "Fingerlings", "Fish Feed", "Pond Equipment"],
      },
      { id: 26, name: "Other Animals", icon: "🐰", items: ["Rabbits", "Snails", "Grasscutters", "Bees", "Dogs"] },
    ],
  },
  {
    id: 3,
    name: "Equipment",
    icon: "🚜",
    color: "#78909C",
    bgColor: "#ECEFF1",
    activeColor: "#455A64",
    activeBgColor: "#CFD8DC",
    subcategories: [
      {
        id: 31,
        name: "Tractors",
        icon: "🚜",
        items: ["Small Tractors", "Medium Tractors", "Large Tractors", "Used Tractors", "Tractor Parts"],
      },
      { id: 32, name: "Hand Tools", icon: "🔨", items: ["Hoes", "Cutlasses", "Shovels", "Rakes", "Pruning Shears"] },
      {
        id: 33,
        name: "Irrigation",
        icon: "💧",
        items: ["Sprinklers", "Drip Systems", "Water Pumps", "Hoses", "Timers"],
      },
      {
        id: 34,
        name: "Harvesting",
        icon: "🌾",
        items: ["Combine Harvesters", "Threshers", "Winnowing Machines", "Grain Cleaners", "Storage Bins"],
      },
      { id: 35, name: "Processing", icon: "⚙️", items: ["Mills", "Crushers", "Dryers", "Packaging Machines", "Scales"] },
      {
        id: 36,
        name: "Greenhouse",
        icon: "🏠",
        items: ["Greenhouse Kits", "Shade Nets", "Ventilation", "Benches", "Heating Systems"],
      },
    ],
  },
  {
    id: 4,
    name: "Farm Inputs",
    icon: "🧴",
    color: "#66BB6A",
    bgColor: "#E8F5E8",
    activeColor: "#388E3C",
    activeBgColor: "#C8E6C9",
    subcategories: [
      {
        id: 41,
        name: "Seeds",
        icon: "🌱",
        items: ["Vegetable Seeds", "Cereal Seeds", "Fruit Seeds", "Flower Seeds", "Hybrid Seeds"],
      },
      {
        id: 42,
        name: "Fertilizers",
        icon: "🧪",
        items: ["NPK", "Urea", "Organic Fertilizer", "Liquid Fertilizer", "Foliar Feed"],
      },
      {
        id: 43,
        name: "Pesticides",
        icon: "🚫",
        items: ["Insecticides", "Herbicides", "Fungicides", "Rodenticides", "Organic Pesticides"],
      },
      {
        id: 44,
        name: "Animal Feed",
        icon: "🌾",
        items: ["Poultry Feed", "Cattle Feed", "Pig Feed", "Fish Feed", "Feed Supplements"],
      },
      {
        id: 45,
        name: "Veterinary",
        icon: "💊",
        items: ["Vaccines", "Antibiotics", "Dewormers", "Vitamins", "First Aid"],
      },
      {
        id: 46,
        name: "Soil & Growth",
        icon: "🌱",
        items: ["Soil Conditioners", "Growth Hormones", "Rooting Powder", "Mulch", "Compost"],
      },
    ],
  },
]

// Popular categories for quick access
const POPULAR_CATEGORIES = [
  { id: 101, name: "Tomatoes", icon: "🍅", category: "Vegetables" },
  { id: 102, name: "Maize", icon: "🌽", category: "Cereals" },
  { id: 103, name: "Chickens", icon: "🐔", category: "Poultry" },
  { id: 104, name: "Fertilizers", icon: "🧪", category: "Farm Inputs" },
  { id: 105, name: "Rice", icon: "🌾", category: "Cereals" },
  { id: 106, name: "Goats", icon: "🐐", category: "Small Ruminants" },
]

interface MainCategoriesScreenProps {
  onBack: () => void
  onCategorySelect: (categoryName: string) => void
}

export default function MainCategoriesScreen({ onBack, onCategorySelect }: MainCategoriesScreenProps) {
  const insets = useSafeAreaInsets()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMainCategory, setSelectedMainCategory] = useState<number | null>(null)
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null)
  const [currentScreen, setCurrentScreen] = useState<"categories" | "category">("categories")
  const [selectedCategoryName, setSelectedCategoryName] = useState("")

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
    if (currentScreen === "category") {
      setCurrentScreen("categories")
    } else {
      onBack()
    }
  }

  const handleCategoryPress = (categoryName: string) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setSelectedCategoryName(categoryName)
    setCurrentScreen("category")
  }

  const handleMainCategoryPress = (categoryId: number) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId)
  }

  const renderPromoSection = () => (
    <Animated.View
      style={[
        styles.promoSection,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.promoContainer}>
        <Image source={require("../assets/images/farmer-promo.png")} style={styles.promoImage} resizeMode="cover" />
        <View style={styles.promoOverlay}>
          <View style={styles.promoContent}>
            <Text style={styles.promoTitle}>Buy From Farmer</Text>
            <Text style={styles.promoSubtitle}>Cheaper! Better!</Text>
            <TouchableOpacity style={styles.promoButton} activeOpacity={0.8}>
              <Text style={styles.promoButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  )

  const renderPopularCategories = () => (
    <Animated.View
      style={[
        styles.popularSection,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.sectionTitle}>Popular Categories</Text>
      <View style={styles.popularGrid}>
        {POPULAR_CATEGORIES.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.popularItem}
            onPress={() => handleCategoryPress(item.name)}
            activeOpacity={0.8}
          >
            <View style={styles.popularIconContainer}>
              <Text style={styles.popularIcon}>{item.icon}</Text>
            </View>
            <Text style={styles.popularName}>{item.name}</Text>
            <Text style={styles.popularCategory}>{item.category}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  )

  const renderMainCategory = (category: (typeof MAIN_CATEGORIES)[0]) => {
    const isExpanded = expandedCategory === category.id

    return (
      <Animated.View
        key={category.id}
        style={[
          styles.mainCategoryCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.mainCategoryHeader}
          onPress={() => handleMainCategoryPress(category.id)}
          activeOpacity={0.8}
        >
          <View style={styles.mainCategoryLeft}>
            <View style={[styles.mainCategoryIconContainer, { backgroundColor: category.bgColor }]}>
              <Text style={[styles.mainCategoryIcon, { color: category.color }]}>{category.icon}</Text>
            </View>
            <View style={styles.mainCategoryInfo}>
              <Text style={styles.mainCategoryName}>{category.name}</Text>
              <Text style={styles.mainCategoryCount}>{category.subcategories.length} subcategories</Text>
            </View>
          </View>
          <Animated.View
            style={{
              transform: [{ rotate: isExpanded ? "180deg" : "0deg" }],
            }}
          >
            <Ionicons name="chevron-down" size={responsiveFontSize(20)} color="#666666" />
          </Animated.View>
        </TouchableOpacity>

        {isExpanded && (
          <Animated.View style={styles.subcategoriesContainer}>
            {category.subcategories.map((subcategory) => (
              <TouchableOpacity
                key={subcategory.id}
                style={styles.subcategoryItem}
                onPress={() => handleCategoryPress(subcategory.name)}
                activeOpacity={0.7}
              >
                <View style={styles.subcategoryLeft}>
                  <Text style={styles.subcategoryIcon}>{subcategory.icon}</Text>
                  <View style={styles.subcategoryInfo}>
                    <Text style={styles.subcategoryName}>{subcategory.name}</Text>
                    <Text style={styles.subcategoryItems}>
                      {subcategory.items.slice(0, 3).join(", ")}
                      {subcategory.items.length > 3 && "..."}
                    </Text>
                  </View>
                </View>
                <View style={styles.subcategoryBadge}>
                  <Text style={styles.subcategoryBadgeText}>{subcategory.items.length}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}
      </Animated.View>
    )
  }

  if (currentScreen === "category") {
    return <CategoryScreen categoryName={selectedCategoryName} onBack={handleBack} />
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" backgroundColor="#F6FFF5" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Categories</Text>
        <View style={styles.headerSpacer} />
      </Animated.View>

      {/* Search Bar */}
      <Animated.View style={[styles.searchContainer, { opacity: fadeAnim }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={responsiveFontSize(20)} color="rgba(30, 30, 30, 0.67)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search categories..."
            placeholderTextColor="rgba(30, 30, 30, 0.67)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Promo Section */}
        {renderPromoSection()}

        {/* Popular Categories */}
        {renderPopularCategories()}

        {/* Main Categories */}
        <Animated.View
          style={[
            styles.mainCategoriesSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>All Categories</Text>
          {MAIN_CATEGORIES.map(renderMainCategory)}
        </Animated.View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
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
    backgroundColor: "#F6FFF5",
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

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveHeight(2),
  },

  // Promo Section
  promoSection: {
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
  },
  promoContainer: {
    borderRadius: responsiveWidth(4),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    position: "relative",
  },
  promoImage: {
    width: "100%",
    height: responsiveHeight(20),
  },
  promoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(6),
  },
  promoContent: {
    alignItems: "flex-start",
  },
  promoTitle: {
    fontSize: responsiveFontSize(28),
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  promoSubtitle: {
    fontSize: responsiveFontSize(28),
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  promoButton: {
    backgroundColor: "#8B4513",
    borderRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  promoButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Popular Categories
  popularSection: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(3),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  popularGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  popularItem: {
    width: responsiveWidth(28),
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(3),
    alignItems: "center",
    marginBottom: responsiveHeight(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  popularIconContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: "#F8F9FA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: responsiveHeight(1),
  },
  popularIcon: {
    fontSize: responsiveFontSize(24),
  },
  popularName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "600",
    color: "#000000",
    textAlign: "center",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  popularCategory: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "#666666",
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Main Categories
  mainCategoriesSection: {
    paddingHorizontal: responsiveWidth(4),
  },
  mainCategoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(3),
    marginBottom: responsiveHeight(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  mainCategoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: responsiveWidth(4),
  },
  mainCategoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  mainCategoryIconContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(3),
    alignItems: "center",
    justifyContent: "center",
    marginRight: responsiveWidth(3),
  },
  mainCategoryIcon: {
    fontSize: responsiveFontSize(24),
  },
  mainCategoryInfo: {
    flex: 1,
  },
  mainCategoryName: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(0.3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  mainCategoryCount: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Subcategories
  subcategoriesContainer: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    paddingTop: responsiveHeight(1),
  },
  subcategoryItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.03)",
  },
  subcategoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  subcategoryIcon: {
    fontSize: responsiveFontSize(20),
    marginRight: responsiveWidth(3),
  },
  subcategoryInfo: {
    flex: 1,
  },
  subcategoryName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#000000",
    marginBottom: responsiveHeight(0.3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  subcategoryItems: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "#666666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  subcategoryBadge: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    minWidth: responsiveWidth(6),
    alignItems: "center",
  },
  subcategoryBadgeText: {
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
