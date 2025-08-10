"use client"

import { Ionicons } from "@expo/vector-icons"
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from "expo-camera"
import { router } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useRef, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { resolveScannedProduct, type ResolvedProduct } from "../lib/scan-utils"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive helpers
const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (screenWidth < 375) return size * 0.9
  if (screenWidth >= 375 && screenWidth < 414) return size
  return size * 1.1
}

export default function ScannerScreen() {
  const insets = useSafeAreaInsets()

  // Permissions
  const [permission, requestPermission] = useCameraPermissions()

  // UI state
  const [flashOn, setFlashOn] = useState(false)
  const [scanning, setScanning] = useState(true)
  const [isResolving, setIsResolving] = useState(false)
  const [sheetVisible, setSheetVisible] = useState(false)
  const [product, setProduct] = useState<ResolvedProduct | null>(null)
  const lastScanAtRef = useRef<number>(0)

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scanLineAnim = useRef(new Animated.Value(0)).current
  const sheetTranslate = useRef(new Animated.Value(responsiveHeight(50))).current // bottom sheet

  useEffect(() => {
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start()
  }, [])

  // Start continuous scanning line animation while scanning is active
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null

    if (scanning) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
          Animated.timing(scanLineAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ]),
      )
      loop.start()
    }

    return () => {
      if (loop) loop.stop()
    }
  }, [scanning])

  // Bottom sheet controls
  const openSheet = () => {
    setSheetVisible(true)
    Animated.timing(sheetTranslate, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start()
  }

  const closeSheet = () => {
    Animated.timing(sheetTranslate, {
      toValue: responsiveHeight(50),
      duration: 240,
      useNativeDriver: true,
    }).start(() => setSheetVisible(false))
  }

  const handleBack = () => {
    if (Platform.OS === "ios") Vibration.vibrate([5])
    router.back()
  }

  const onBarcodeScanned = async (result: BarcodeScanningResult) => {
    // Debounce scanning events
    const now = Date.now()
    if (now - lastScanAtRef.current < 1500) return
    lastScanAtRef.current = now

    if (!result?.data) return

    setScanning(false)
    setIsResolving(true)
    if (Platform.OS === "ios") Vibration.vibrate([15])

    try {
      const resolved = await resolveScannedProduct(result.data, result.type)
      setProduct(resolved)
      setIsResolving(false)
      openSheet()
    } catch (e) {
      setIsResolving(false)
      Alert.alert("Scan Error", "We couldn't identify this code. Please try again.")
      setScanning(true)
    }
  }

  const onScanAgain = () => {
    closeSheet()
    setProduct(null)
    setScanning(true)
    if (Platform.OS === "ios") Vibration.vibrate([5])
  }

  const onViewProduct = () => {
    if (!product) return
    closeSheet()
    if (Platform.OS === "ios") Vibration.vibrate([10])

    if (product.source === "local" && product.localProductId) {
      router.push({
        pathname: "/product-detail-screen",
        params: { productId: String(product.localProductId) },
      })
    } else {
      // Navigate to a dedicated scanned product screen for external products
      router.push({
        pathname: "/scanned-product-screen",
        params: {
          name: product.name ?? "",
          brand: product.brand ?? "",
          imageUrl: product.imageUrl ?? "",
          barcode: product.barcode ?? "",
          price: product.price ? String(product.price) : "",
          weight: product.weight ?? "",
          origin: product.origin ?? "",
        },
      })
    }
  }

  // Permission states
  if (!permission) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="light" translucent />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#56A24B" />
          <Text style={styles.permissionText}>Checking camera permission...</Text>
        </View>
      </View>
    )
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="light" translucent />
        <View style={styles.centerContent}>
          <Ionicons name="camera-outline" size={responsiveFontSize(64)} color="#CCCCCC" />
          <Text style={styles.permissionText}>We need your permission to use the camera</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission} activeOpacity={0.85}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent />

      {/* Camera */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableZoomGesture
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "pdf417",
            "code128",
            "code39",
            "code93",
            "codabar",
            "ean13",
            "ean8",
            "upc_a",
            "upc_e",
            "itf14",
            "aztec",
            "datamatrix",
          ],
        }}
        onBarcodeScanned={scanning ? onBarcodeScanned : undefined}
        torch={flashOn ? "on" : "off"}
      />

      {/* Top overlay to ensure OS time/battery remain visible */}
      <View style={[styles.statusBarOverlay, { height: insets.top + responsiveHeight(1.5) }]} />

      {/* Header Controls */}
      <Animated.View style={[styles.headerControls, { opacity: fadeAnim, paddingTop: insets.top }]}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={responsiveFontSize(28)} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Scan Product</Text>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            setFlashOn((f) => !f)
            if (Platform.OS === "ios") Vibration.vibrate([5])
          }}
          activeOpacity={0.7}
          accessibilityLabel="Toggle flashlight"
        >
          <Ionicons
            name={flashOn ? "flash" : "flash-off"}
            size={responsiveFontSize(24)}
            color={flashOn ? "#FBC02D" : "#FFFFFF"}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Scanner frame and animated line */}
      <Animated.View style={[styles.overlayContainer, { opacity: fadeAnim }]}>
        <View style={styles.scannerFrame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />

          {scanning && (
            <Animated.View
              style={[
                styles.scanLine,
                {
                  transform: [
                    {
                      translateY: scanLineAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, responsiveHeight(30)],
                      }),
                    },
                  ],
                },
              ]}
            />
          )}
        </View>

        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>{scanning ? "Align code within the frame" : "Hold on..."}</Text>
          <Text style={styles.instructionsText}>
            {scanning ? "We’ll automatically detect QR or barcodes" : "Processing your scan"}
          </Text>
        </View>
      </Animated.View>

      {/* Bottom controls */}
      <Animated.View style={[styles.bottomBar, { opacity: fadeAnim }]}>
        <View style={styles.bottomControls}>
          <View style={styles.bottomHint}>
            <Ionicons name="information-circle-outline" size={responsiveFontSize(16)} color="rgba(255,255,255,0.9)" />
            <Text style={styles.bottomHintText}>Point the camera steadily at the code</Text>
          </View>
          {!scanning && (
            <TouchableOpacity style={styles.scanAgainInline} onPress={onScanAgain} activeOpacity={0.8}>
              <Ionicons name="scan" size={responsiveFontSize(18)} color="#FFFFFF" />
              <Text style={styles.scanAgainInlineText}>Scan again</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Resolving overlay */}
      {isResolving && (
        <View style={styles.resolvingOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#56A24B" />
        </View>
      )}

      {/* Bottom Sheet: Product Preview */}
      {sheetVisible && product && (
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              transform: [{ translateY: sheetTranslate }],
            },
          ]}
        >
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Product Found</Text>
            {product.source === "off" ? (
              <View style={styles.sourceTag}>
                <Text style={styles.sourceTagText}>Open Food Facts</Text>
              </View>
            ) : (
              <View style={[styles.sourceTag, { backgroundColor: "rgba(86,162,75,0.12)", borderColor: "#56A24B" }]}>
                <Text style={[styles.sourceTagText, { color: "#2D5A27" }]}>Local Catalog</Text>
              </View>
            )}
          </View>

          <View style={styles.sheetContent}>
            <View style={styles.productRow}>
              {product.imageUrl ? (
                <Image
                  source={{ uri: product.imageUrl }}
                  style={styles.productThumb}
                  resizeMode="cover"
                  accessible
                  accessibilityLabel="Scanned product image"
                />
              ) : product.localImage ? (
                <Image source={product.localImage} style={styles.productThumb} resizeMode="cover" />
              ) : (
                <View
                  style={[
                    styles.productThumb,
                    { alignItems: "center", justifyContent: "center", backgroundColor: "#F1F1F1" },
                  ]}
                >
                  <Ionicons name="image-outline" size={responsiveFontSize(28)} color="#999999" />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{product.name ?? "Unknown product"}</Text>
                {!!product.brand && <Text style={styles.productBrand}>{product.brand}</Text>}
                {!!product.barcode && (
                  <View style={styles.metaRow}>
                    <Ionicons name="barcode-outline" size={responsiveFontSize(14)} color="#666666" />
                    <Text style={styles.metaText}>{product.barcode}</Text>
                  </View>
                )}
                {product.weight || product.price ? (
                  <View style={styles.metaRow}>
                    {product.price ? (
                      <Text style={styles.metaText}>{`₵${Number(product.price).toFixed(2)}`}</Text>
                    ) : null}
                    {product.weight ? (
                      <Text style={[styles.metaText, { marginLeft: responsiveWidth(2) }]}>{product.weight}</Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          <View style={styles.sheetActions}>
            <TouchableOpacity style={styles.secondaryButton} onPress={onScanAgain} activeOpacity={0.85}>
              <Text style={styles.secondaryButtonText}>Scan Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryButton} onPress={onViewProduct} activeOpacity={0.9}>
              <Text style={styles.primaryButtonText}>View Product</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  // Top overlay strip to keep OS time/battery readable over camera
  statusBarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 2,
  },

  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveHeight(2),
  },
  permissionText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    opacity: 0.9,
    paddingHorizontal: responsiveWidth(8),
  },
  permissionButton: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
    marginTop: responsiveHeight(1),
  },
  permissionButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  headerControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(1.5),
    paddingTop: responsiveHeight(2),
    backgroundColor: "rgba(0,0,0,0.15)",
    zIndex: 3,
  },
  iconButton: {
    padding: responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  overlayContainer: {
    position: "absolute",
    top: responsiveHeight(12),
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1,
  },
  scannerFrame: {
    width: responsiveWidth(75),
    height: responsiveHeight(35),
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    borderColor: "#56A24B",
    borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },

  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#56A24B",
    shadowColor: "#56A24B",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },

  instructions: {
    marginTop: responsiveHeight(2),
    alignItems: "center",
    paddingHorizontal: responsiveWidth(6),
  },
  instructionsTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: responsiveHeight(0.5),
  },
  instructionsText: {
    fontSize: responsiveFontSize(13),
    fontWeight: "500",
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingVertical: responsiveHeight(2),
    zIndex: 2,
  },
  bottomControls: {
    gap: responsiveHeight(1.5),
  },
  bottomHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: responsiveWidth(2),
  },
  bottomHintText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)",
  },
  scanAgainInline: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
    borderRadius: responsiveWidth(6),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  scanAgainInlineText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  resolvingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },

  // Bottom Sheet
  sheetContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: responsiveWidth(6),
    borderTopRightRadius: responsiveWidth(6),
    paddingBottom: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(1),
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    zIndex: 4,
  },
  sheetHandle: {
    alignSelf: "center",
    width: responsiveWidth(12),
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E0E0E0",
    marginBottom: responsiveHeight(1),
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: responsiveHeight(1),
  },
  sourceTag: {
    paddingHorizontal: responsiveWidth(2.5),
    paddingVertical: responsiveHeight(0.5),
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: responsiveWidth(3),
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  sourceTagText: {
    fontSize: responsiveFontSize(11),
    fontWeight: "700",
    color: "#444444",
  },
  sheetTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "800",
    color: "#1E1E1E",
  },
  sheetContent: {
    paddingVertical: responsiveHeight(1.5),
  },
  productRow: {
    flexDirection: "row",
    gap: responsiveWidth(3),
    alignItems: "center",
  },
  productThumb: {
    width: responsiveWidth(22),
    height: responsiveWidth(22),
    borderRadius: responsiveWidth(2),
    backgroundColor: "#F5F5F5",
    overflow: "hidden",
  },
  productName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "800",
    color: "#000000",
    marginBottom: responsiveHeight(0.5),
  },
  productBrand: {
    fontSize: responsiveFontSize(13),
    fontWeight: "700",
    color: "rgba(0,0,0,0.6)",
    marginBottom: responsiveHeight(0.5),
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(1.5),
  },
  metaText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "600",
    color: "#444444",
  },
  sheetActions: {
    flexDirection: "row",
    gap: responsiveWidth(3),
    marginTop: responsiveHeight(2),
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "rgba(102,102,102,0.08)",
    paddingVertical: responsiveHeight(1.5),
    borderRadius: responsiveWidth(3),
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "800",
    color: "#444444",
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#56A24B",
    paddingVertical: responsiveHeight(1.5),
    borderRadius: responsiveWidth(3),
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "800",
    color: "#FFFFFF",
  },
})
