"use client"

import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useRef, useState } from "react"
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive dimensions - Same as signup
const isSmallScreen = screenWidth < 375
const isMediumScreen = screenWidth >= 375 && screenWidth < 414
const isLargeScreen = screenWidth >= 414

const responsiveWidth = (percentage: number) => (screenWidth * percentage) / 100
const responsiveHeight = (percentage: number) => (screenHeight * percentage) / 100
const responsiveFontSize = (size: number) => {
  if (isSmallScreen) return size * 0.9
  if (isMediumScreen) return size
  return size * 1.1
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets()

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [rememberMe, setRememberMe] = useState(false)

  // Animation values - Exact same as signup
  const headerScale = useRef(new Animated.Value(0.8)).current
  const headerOpacity = useRef(new Animated.Value(0)).current
  const formTranslateY = useRef(new Animated.Value(50)).current
  const formOpacity = useRef(new Animated.Value(0)).current
  const buttonScale = useRef(new Animated.Value(0.9)).current
  const socialButtonsOpacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Entrance animations - Exact same as signup
    Animated.sequence([
      // Header animation
      Animated.parallel([
        Animated.spring(headerOpacity, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(headerScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      // Form animation
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(formOpacity, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(formTranslateY, {
          toValue: 0,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(buttonScale, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
      ]),
      // Social buttons
      Animated.delay(300),
      Animated.timing(socialButtonsOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleLogin = () => {
    // Button press animation - Same as signup
    Animated.sequence([
      Animated.spring(buttonScale, {
        toValue: 0.95,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start()

    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }

    console.log("Login with:", formData, "Remember me:", rememberMe)
    // Add your login logic here
     router.push("/(tabs)/home");
  }

  const handleSocialLogin = (provider: string) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log(`Login with ${provider}`)
  }

  const handleSignupNavigation = () => {
    router.push("/signup")
  }

  const handleForgotPassword = () => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log("Forgot password pressed")
    // Add forgot password logic here
  }

  const toggleRememberMe = () => {
    setRememberMe(!rememberMe)
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#2D5A27" translucent={false} />

      {/* Header Section - Professional Safe Area Handling */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [{ scale: headerScale }],
          },
        ]}
      >
        <Text style={styles.headerTitle}>Kenten</Text>
        <Text style={styles.headerRegistered}>®</Text>
      </Animated.View>

      {/* Form Section - Same structure as signup */}
      <Animated.View
        style={[
          styles.formContainer,
          {
            opacity: formOpacity,
            transform: [{ translateY: formTranslateY }],
            paddingBottom: insets.bottom,
          },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Welcome back title - Changed from "Create your account" */}
          <Text style={styles.formTitle}>Welcome back</Text>

          {/* Email or Mobile Number Input - Single field instead of name fields */}
          <TextInput
            style={[styles.input, styles.fullWidthInput]}
            placeholder="Email or Mobile Number"
            placeholderTextColor="#716B6B"
            value={formData.email}
            onChangeText={(value) => handleInputChange("email", value)}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {/* Password Field - Same as signup */}
          <TextInput
            style={[styles.input, styles.fullWidthInput]}
            placeholder="Password"
            placeholderTextColor="#716B6B"
            secureTextEntry
            value={formData.password}
            onChangeText={(value) => handleInputChange("password", value)}
          />

          {/* Remember Me and Forgot Password Row - New addition */}
          <View style={styles.optionsRow}>
            <TouchableOpacity style={styles.rememberMeContainer} onPress={toggleRememberMe}>
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
              <Text style={styles.rememberMeText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* Login Button - Same styling as signup button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.9}>
              <Text style={styles.loginButtonText}>Log in</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Signup Link - Changed from "Already have an Account? Log in" */}
          <View style={styles.signupSection}>
            <Text style={styles.dontHaveAccountText}>Don't have an account? </Text>
            <TouchableOpacity onPress={handleSignupNavigation}>
              <Text style={styles.signupLinkText}>Sign up</Text>
            </TouchableOpacity>
          </View>

          {/* Divider - Exact same as signup */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Buttons - Same as signup but with "Log in" text */}
          <Animated.View style={{ opacity: socialButtonsOpacity }}>
            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("Google")}>
              <View style={styles.socialIconContainer}>
                <Text style={styles.googleIcon}>G</Text>
              </View>
              <Text style={styles.socialButtonText}>Log in with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("Facebook")}>
              <View style={[styles.socialIconContainer, styles.facebookIconContainer]}>
                <Text style={styles.facebookIcon}>f</Text>
              </View>
              <Text style={styles.socialButtonText}>Log in with Facebook</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("X")}>
              <View style={styles.socialIconContainer}>
                <Text style={styles.twitterIcon}>𝕏</Text>
              </View>
              <Text style={styles.socialButtonText}>Log in with X</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </Animated.View>
    </View>
  )
}

// Styles - Based exactly on signup screen with minimal changes
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2D5A27",
  },

  // Header - Professional Safe Area Handling
  header: {
    backgroundColor: "#2D5A27",
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(5),
    borderBottomLeftRadius: responsiveWidth(8),
    borderBottomRightRadius: responsiveWidth(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    minHeight: responsiveHeight(18),
  },
  headerTitle: {
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    fontWeight: "800",
    fontSize: responsiveFontSize(36),
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerRegistered: {
    fontSize: responsiveFontSize(18),
    color: "#FFFFFF",
    marginLeft: responsiveWidth(1),
    marginTop: -responsiveHeight(1),
  },

  // Form Container - Same as signup with Safe Area
  formContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    marginTop: -responsiveHeight(2),
    borderTopLeftRadius: responsiveWidth(6),
    borderTopRightRadius: responsiveWidth(6),
    paddingHorizontal: responsiveWidth(5),
    paddingTop: responsiveHeight(4),
  },
  scrollContent: {
    paddingBottom: responsiveHeight(3),
  },

  // Form Title - Same as signup
  formTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: responsiveHeight(4),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Input Styles - Same as signup
  input: {
    borderWidth: 1,
    borderColor: "#56A24B",
    borderRadius: responsiveWidth(3.5),
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
    fontSize: responsiveFontSize(16),
    color: "#716B6B",
    backgroundColor: "#FFFFFF",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Full Width Input - Same as signup
  fullWidthInput: {
    marginBottom: responsiveHeight(2.5),
  },

  // Options Row (Remember Me + Forgot Password) - New
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(1),
  },

  // Remember Me - New
  rememberMeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    borderWidth: 2,
    borderColor: "#56A24B",
    borderRadius: responsiveWidth(1),
    marginRight: responsiveWidth(2),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  checkboxChecked: {
    backgroundColor: "#56A24B",
    borderColor: "#56A24B",
  },
  rememberMeText: {
    fontSize: responsiveFontSize(14),
    color: "#6A6666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Forgot Password - New
  forgotPasswordText: {
    fontSize: responsiveFontSize(14),
    color: "#56A24B",
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Login Button - Same styling as signup button
  loginButton: {
    backgroundColor: "#2D5A27",
    borderRadius: responsiveWidth(3.5),
    paddingVertical: responsiveHeight(2.2),
    alignItems: "center",
    marginBottom: responsiveHeight(3),
    shadowColor: "#2D5A27",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: responsiveFontSize(22),
    fontWeight: "800",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Signup Section - Same as login section in signup
  signupSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: responsiveHeight(4),
    flexWrap: "wrap",
  },
  dontHaveAccountText: {
    color: "#6A6666",
    fontSize: responsiveFontSize(16),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  signupLinkText: {
    color: "#56A24B",
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Divider - Same as signup
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(3),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E3E0E0",
  },
  orText: {
    marginHorizontal: responsiveWidth(4),
    fontSize: responsiveFontSize(14),
    color: "#6A6666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Social Buttons - Same as signup
  socialButton: {
    backgroundColor: "#F9F4F4",
    borderRadius: responsiveWidth(3.5),
    paddingVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(4),
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(1.5),
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  socialIconContainer: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    alignItems: "center",
    justifyContent: "center",
    marginRight: responsiveWidth(4),
  },
  socialButtonText: {
    flex: 1,
    textAlign: "center",
    fontSize: responsiveFontSize(16),
    color: "#6A6666",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Social Icons - Same as signup
  googleIcon: {
    fontSize: responsiveFontSize(18),
    fontWeight: "bold",
    color: "#4285F4",
  },
  facebookIconContainer: {
    backgroundColor: "#1877F2",
    borderRadius: responsiveWidth(1),
  },
  facebookIcon: {
    fontSize: responsiveFontSize(16),
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  twitterIcon: {
    fontSize: responsiveFontSize(16),
    fontWeight: "bold",
    color: "#000000",
  },
})
