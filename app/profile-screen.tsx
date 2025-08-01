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
  Alert,
  Switch,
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

interface ProfileScreenProps {
  onBack: () => void
}

export default function ProfileScreen({ onBack }: ProfileScreenProps) {
  const insets = useSafeAreaInsets()
  const [isEditing, setIsEditing] = useState(false)
  const [userInfo, setUserInfo] = useState({
    name: "Reagan",
    email: "reagan@samboagri.com",
    phone: "+233 24 123 4567",
    location: "Ayeduase New Site, Kumasi",
    bio: "Passionate about sustainable agriculture and connecting farmers with quality products.",
  })
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: false,
    newsletter: true,
    sms: false,
  })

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

  const handleSaveProfile = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }
    setIsEditing(false)
    Alert.alert("Profile Updated", "Your profile has been updated successfully!")
  }

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          Alert.alert("Logged Out", "You have been logged out successfully.")
          onBack()
        },
      },
    ])
  }

  const renderProfileSection = () => (
    <Animated.View
      style={[
        styles.profileSection,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={responsiveFontSize(40)} color="#FFFFFF" />
        </View>
        <TouchableOpacity style={styles.editAvatarButton} activeOpacity={0.7}>
          <Ionicons name="camera" size={responsiveFontSize(16)} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>{userInfo.name}</Text>
        <Text style={styles.profileEmail}>{userInfo.email}</Text>
        <View style={styles.locationContainer}>
          <Ionicons name="location-outline" size={responsiveFontSize(16)} color="rgba(255, 255, 255, 0.8)" />
          <Text style={styles.profileLocation}>{userInfo.location}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(!isEditing)} activeOpacity={0.7}>
        <Ionicons name={isEditing ? "checkmark" : "pencil"} size={responsiveFontSize(20)} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  )

  const renderMenuItem = (icon: string, title: string, subtitle?: string, onPress?: () => void, showArrow = true) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItemLeft}>
        <View style={styles.menuIconContainer}>
          <Ionicons name={icon as any} size={responsiveFontSize(20)} color="#56A24B" />
        </View>
        <View style={styles.menuItemText}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={responsiveFontSize(20)} color="#CCCCCC" />}
    </TouchableOpacity>
  )

  const renderNotificationItem = (key: keyof typeof notifications, title: string, subtitle: string) => (
    <View style={styles.notificationItem}>
      <View style={styles.notificationText}>
        <Text style={styles.notificationTitle}>{title}</Text>
        <Text style={styles.notificationSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={notifications[key]}
        onValueChange={(value) => setNotifications((prev) => ({ ...prev, [key]: value }))}
        trackColor={{ false: "#E0E0E0", true: "#56A24B" }}
        thumbColor={notifications[key] ? "#FFFFFF" : "#FFFFFF"}
      />
    </View>
  )

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#56A24B" translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </Animated.View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        {renderProfileSection()}

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Account Section */}
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.sectionTitle}>Account</Text>
            {renderMenuItem("person-outline", "Personal Information", "Update your details")}
            {renderMenuItem("location-outline", "Addresses", "Manage delivery addresses")}
            {renderMenuItem("card-outline", "Payment Methods", "Cards and payment options")}
            {renderMenuItem("shield-checkmark-outline", "Security", "Password and security settings")}
          </Animated.View>

          {/* Orders Section */}
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.sectionTitle}>Orders & Activity</Text>
            {renderMenuItem("bag-outline", "Order History", "View past orders")}
            {renderMenuItem("heart-outline", "Saved Products", "Your favorite items")}
            {renderMenuItem("star-outline", "Reviews", "Rate and review products")}
            {renderMenuItem("receipt-outline", "Invoices", "Download receipts")}
          </Animated.View>

          {/* Notifications Section */}
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.sectionTitle}>Notifications</Text>
            <View style={styles.notificationsContainer}>
              {renderNotificationItem("orderUpdates", "Order Updates", "Get notified about order status")}
              {renderNotificationItem("promotions", "Promotions", "Receive offers and discounts")}
              {renderNotificationItem("newsletter", "Newsletter", "Weekly agricultural tips")}
              {renderNotificationItem("sms", "SMS Notifications", "Text message alerts")}
            </View>
          </Animated.View>

          {/* Support Section */}
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.sectionTitle}>Support</Text>
            {renderMenuItem("help-circle-outline", "Help Center", "FAQs and support")}
            {renderMenuItem("chatbubble-outline", "Contact Us", "Get in touch")}
            {renderMenuItem("document-text-outline", "Terms & Privacy", "Legal information")}
            {renderMenuItem("information-circle-outline", "About", "App version and info")}
          </Animated.View>

          {/* Logout Button */}
          <Animated.View
            style={[
              styles.logoutSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
              <Ionicons name="log-out-outline" size={responsiveFontSize(20)} color="#E74C3C" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </View>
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
    backgroundColor: "#56A24B",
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
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  headerSpacer: {
    width: responsiveWidth(10),
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
  },

  // Profile Section
  profileSection: {
    backgroundColor: "#56A24B",
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(4),
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginRight: responsiveWidth(4),
  },
  avatar: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#2D5A27",
    borderRadius: responsiveWidth(3),
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  profileEmail: {
    fontSize: responsiveFontSize(16),
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileLocation: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    marginLeft: responsiveWidth(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  editButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: responsiveWidth(6),
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    alignItems: "center",
    justifyContent: "center",
  },

  // Content Container
  contentContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(6),
    borderTopRightRadius: responsiveWidth(6),
    marginTop: -responsiveHeight(2),
    paddingTop: responsiveHeight(3),
    flex: 1,
  },

  // Section Styles
  section: {
    paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(3),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#000000",
    marginBottom: responsiveHeight(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Menu Item Styles
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIconContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(2),
    backgroundColor: "rgba(86, 162, 75, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: responsiveWidth(3),
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  menuItemSubtitle: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    marginTop: responsiveHeight(0.3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Notifications Styles
  notificationsContainer: {
    backgroundColor: "#F8F9FA",
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(4),
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  notificationText: {
    flex: 1,
    marginRight: responsiveWidth(3),
  },
  notificationTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#000000",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  notificationSubtitle: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(0, 0, 0, 0.6)",
    marginTop: responsiveHeight(0.3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Logout Section
  logoutSection: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(231, 76, 60, 0.1)",
    borderRadius: responsiveWidth(3),
    paddingVertical: responsiveHeight(2),
    gap: responsiveWidth(2),
  },
  logoutText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#E74C3C",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Bottom Spacing
  bottomSpacing: {
    height: responsiveHeight(4),
  },
})
