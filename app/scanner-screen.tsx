"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  Vibration,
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

interface ScannerScreenProps {
  onBack: () => void
  onProductFound: (productId: string) => void
}

export default function ScannerScreen({ onBack, onProductFound }: ScannerScreenProps) {
  const insets = useSafeAreaInsets()
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [scanned, setScanned] = useState(false)
  const [flashOn, setFlashOn] = useState(false)
  const [scanning, setScanning] = useState(true)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scanLineAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Request camera permissions
    requestCameraPermission()

    // Entrance animations
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()

    // Scanning animation
    const scanAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    )

    // Pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    )

    if (scanning) {
      scanAnimation.start()
      pulseAnimation.start()
    }

    return () => {
      scanAnimation.stop()
      pulseAnimation.stop()
    }
  }, [scanning])

  const requestCameraPermission = async () => {
    // Simulate permission request
    setTimeout(() => {
      setHasPermission(true)
    }, 1000)
  }

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true)
    setScanning(false)

    if (Platform.OS === "ios") {
      Vibration.vibrate([100])
    }

    // Simulate product lookup
    setTimeout(() => {
      Alert.alert("Product Found!", `Scanned: ${data}\nProduct: Fresh Organic Tomatoes\nPrice: ₵15.67`, [
        {
          text: "View Product",
          onPress: () => {
            onProductFound(data)
            onBack()
          },
        },
        {
          text: "Scan Again",
          onPress: () => {
            setScanned(false)
            setScanning(true)
          },
        },
      ])
    }, 500)
  }

  const handleBack = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    onBack()
  }

  const toggleFlash = () => {
    setFlashOn(!flashOn)
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  const simulateScan = () => {
    // Simulate a successful scan for demo purposes
    handleBarCodeScanned({ type: "qr", data: "SAMBO_TOMATO_001" })
  }

  if (hasPermission === null) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="light" backgroundColor="#000000" translucent={false} />
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={responsiveFontSize(64)} color="#CCCCCC" />
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      </View>
    )
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="light" backgroundColor="#000000" translucent={false} />
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-off-outline" size={responsiveFontSize(64)} color="#E74C3C" />
          <Text style={styles.permissionText}>Camera permission denied</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission} activeOpacity={0.8}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#000000" translucent={false} />

      {/* Camera View Simulation */}
      <View style={styles.cameraContainer}>
        <View style={styles.cameraView}>
          <Text style={styles.cameraPlaceholder}>📷 Camera View</Text>
        </View>

        {/* Scanning Overlay */}
        <Animated.View style={[styles.scannerOverlay, { opacity: fadeAnim }]}>
          {/* Corner Brackets */}
          <View style={styles.scannerFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />

            {/* Scanning Line */}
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

          {/* Instructions */}
          <Animated.View
            style={[
              styles.instructionsContainer,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Text style={styles.instructionsTitle}>{scanning ? "Scanning for products..." : "Scan complete!"}</Text>
            <Text style={styles.instructionsText}>
              {scanning
                ? "Position the barcode or QR code within the frame"
                : "Product information retrieved successfully"}
            </Text>
          </Animated.View>
        </Animated.View>

        {/* Header Controls */}
        <Animated.View style={[styles.headerControls, { opacity: fadeAnim }]}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={responsiveFontSize(28)} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Scanner</Text>

          <TouchableOpacity style={styles.flashButton} onPress={toggleFlash} activeOpacity={0.7}>
            <Ionicons
              name={flashOn ? "flash" : "flash-off"}
              size={responsiveFontSize(24)}
              color={flashOn ? "#FBC02D" : "#FFFFFF"}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Bottom Controls */}
        <Animated.View style={[styles.bottomControls, { opacity: fadeAnim }]}>
          <View style={styles.controlsContainer}>
            <TouchableOpacity style={styles.galleryButton} activeOpacity={0.7}>
              <Ionicons name="images-outline" size={responsiveFontSize(24)} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.scanButton, scanning && styles.scanButtonActive]}
              onPress={simulateScan}
              activeOpacity={0.8}
            >
              <View style={styles.scanButtonInner}>
                <Ionicons name="scan" size={responsiveFontSize(32)} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.historyButton} activeOpacity={0.7}>
              <Ionicons name="time-outline" size={responsiveFontSize(24)} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>History</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tipContainer}>
            <Ionicons
              name="information-circle-outline"
              size={responsiveFontSize(16)}
              color="rgba(255, 255, 255, 0.8)"
            />
            <Text style={styles.tipText}>Tap the scan button to simulate scanning</Text>
          </View>
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  // Permission Styles
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(8),
  },
  permissionText: {
    fontSize: responsiveFontSize(18),
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(3),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  permissionButton: {
    backgroundColor: "#56A24B",
    borderRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
  },
  permissionButtonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Camera Styles
  cameraContainer: {
    flex: 1,
    position: "relative",
  },
  cameraView: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraPlaceholder: {
    fontSize: responsiveFontSize(48),
    color: "#666666",
  },

  // Scanner Overlay
  scannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  scannerFrame: {
    width: responsiveWidth(70),
    height: responsiveHeight(35),
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    borderColor: "#56A24B",
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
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

  // Instructions
  instructionsContainer: {
    position: "absolute",
    bottom: -responsiveHeight(12),
    alignItems: "center",
    paddingHorizontal: responsiveWidth(8),
  },
  instructionsTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: responsiveHeight(1),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  instructionsText: {
    fontSize: responsiveFontSize(14),
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    lineHeight: responsiveFontSize(20),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Header Controls
  headerControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  flashButton: {
    padding: responsiveWidth(2),
  },

  // Bottom Controls
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    paddingVertical: responsiveHeight(3),
  },
  controlsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: responsiveWidth(8),
    marginBottom: responsiveHeight(2),
  },
  galleryButton: {
    alignItems: "center",
  },
  historyButton: {
    alignItems: "center",
  },
  controlButtonText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "#FFFFFF",
    marginTop: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  scanButton: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: "rgba(86, 162, 75, 0.3)",
    borderWidth: 3,
    borderColor: "#56A24B",
    alignItems: "center",
    justifyContent: "center",
  },
  scanButtonActive: {
    backgroundColor: "rgba(86, 162, 75, 0.5)",
    shadowColor: "#56A24B",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  scanButtonInner: {
    width: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: responsiveWidth(8),
    backgroundColor: "#56A24B",
    alignItems: "center",
    justifyContent: "center",
  },
  tipContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: responsiveWidth(4),
    gap: responsiveWidth(2),
  },
  tipText: {
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
