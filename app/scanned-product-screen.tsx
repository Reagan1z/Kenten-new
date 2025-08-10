"use client"

import { Ionicons } from "@expo/vector-icons"
import { router, useLocalSearchParams } from "expo-router"
import { StatusBar } from "expo-status-bar"
import {
    Dimensions,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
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

export default function ScannedProductScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{
    name?: string
    brand?: string
    imageUrl?: string
    barcode?: string
    price?: string
    weight?: string
    origin?: string
  }>()

  const onBack = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    router.back()
  }

  return (
    <View style={[styles.container]}>
      <StatusBar style="dark" translucent />
      <View style={[styles.topBar, { paddingTop: insets.top + responsiveHeight(1) }]}>
        <TouchableOpacity onPress={onBack} style={styles.iconButton} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={responsiveFontSize(24)} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.title}>Scanned Product</Text>
        <View style={{ width: responsiveWidth(8) }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: responsiveWidth(4), paddingBottom: responsiveHeight(4) }}>
        <View style={styles.card}>
          {params.imageUrl ? (
            <Image source={{ uri: params.imageUrl }} style={styles.image} resizeMode="cover" />
          ) : (
            <View
              style={[styles.image, { alignItems: "center", justifyContent: "center", backgroundColor: "#F2F2F2" }]}
            >
              <Ionicons name="image-outline" size={responsiveFontSize(32)} color="#999999" />
            </View>
          )}

          <View style={styles.body}>
            <Text style={styles.name}>{params.name || "Unknown Product"}</Text>
            {!!params.brand && <Text style={styles.brand}>{params.brand}</Text>}
            {!!params.barcode && <Text style={styles.meta}>Barcode: {params.barcode}</Text>}
            {!!params.weight && <Text style={styles.meta}>Weight: {params.weight}</Text>}
            {!!params.origin && <Text style={styles.meta}>Origin: {params.origin}</Text>}
            {!!params.price && <Text style={styles.price}>₵{Number(params.price).toFixed(2)}</Text>}
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={onBack} activeOpacity={0.85}>
            <Text style={styles.secondaryText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              if (Platform.OS === "ios") Vibration.vibrate([10])
              // In a full app, add to cart or save to favorites here.
              router.push("/cart-screen")
            }}
            activeOpacity={0.9}
          >
            <Ionicons name="bag" size={responsiveFontSize(18)} color="#FFFFFF" />
            <Text style={styles.primaryText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  topBar: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(1),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: { padding: responsiveWidth(2) },
  title: { fontSize: responsiveFontSize(18), fontWeight: "800", color: "#1E1E1E" },

  card: {
    borderRadius: responsiveWidth(3),
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  image: { width: "100%", height: responsiveHeight(24), backgroundColor: "#F7F7F7" },
  body: { padding: responsiveWidth(4), gap: responsiveHeight(0.5) },
  name: { fontSize: responsiveFontSize(20), fontWeight: "900", color: "#111111" },
  brand: { fontSize: responsiveFontSize(14), fontWeight: "700", color: "#666666" },
  meta: { fontSize: responsiveFontSize(12), fontWeight: "600", color: "#444444" },
  price: { marginTop: responsiveHeight(1), fontSize: responsiveFontSize(18), fontWeight: "900", color: "#2D5A27" },

  actions: { flexDirection: "row", gap: responsiveWidth(3), marginTop: responsiveHeight(2) },
  secondaryButton: {
    flex: 1,
    backgroundColor: "rgba(102,102,102,0.08)",
    paddingVertical: responsiveHeight(1.5),
    borderRadius: responsiveWidth(3),
    alignItems: "center",
  },
  secondaryText: { fontSize: responsiveFontSize(16), fontWeight: "800", color: "#444444" },
  primaryButton: {
    flex: 1,
    backgroundColor: "#56A24B",
    paddingVertical: responsiveHeight(1.5),
    borderRadius: responsiveWidth(3),
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: responsiveWidth(2),
  },
  primaryText: { fontSize: responsiveFontSize(16), fontWeight: "800", color: "#FFFFFF" },
})
