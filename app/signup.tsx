"use client"

import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useRef, useState } from "react"
import {
  Animated,
  Dimensions,
  FlatList,
  Modal,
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

// Responsive dimensions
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

// Professional Country Data
const COUNTRIES = [
  { name: "Afghanistan", code: "+93", flag: "🇦🇫", iso: "AF" },
  { name: "Albania", code: "+355", flag: "🇦🇱", iso: "AL" },
  { name: "Algeria", code: "+213", flag: "🇩🇿", iso: "DZ" },
  { name: "Argentina", code: "+54", flag: "🇦🇷", iso: "AR" },
  { name: "Australia", code: "+61", flag: "🇦🇺", iso: "AU" },
  { name: "Austria", code: "+43", flag: "🇦🇹", iso: "AT" },
  { name: "Bangladesh", code: "+880", flag: "🇧🇩", iso: "BD" },
  { name: "Belgium", code: "+32", flag: "🇧🇪", iso: "BE" },
  { name: "Brazil", code: "+55", flag: "🇧🇷", iso: "BR" },
  { name: "Canada", code: "+1", flag: "🇨🇦", iso: "CA" },
  { name: "China", code: "+86", flag: "🇨🇳", iso: "CN" },
  { name: "Egypt", code: "+20", flag: "🇪🇬", iso: "EG" },
  { name: "France", code: "+33", flag: "🇫🇷", iso: "FR" },
  { name: "Germany", code: "+49", flag: "🇩🇪", iso: "DE" },
  { name: "Ghana", code: "+233", flag: "🇬🇭", iso: "GH" },
  { name: "India", code: "+91", flag: "🇮🇳", iso: "IN" },
  { name: "Indonesia", code: "+62", flag: "🇮🇩", iso: "ID" },
  { name: "Italy", code: "+39", flag: "🇮🇹", iso: "IT" },
  { name: "Japan", code: "+81", flag: "🇯🇵", iso: "JP" },
  { name: "Kenya", code: "+254", flag: "🇰🇪", iso: "KE" },
  { name: "Malaysia", code: "+60", flag: "🇲🇾", iso: "MY" },
  { name: "Mexico", code: "+52", flag: "🇲🇽", iso: "MX" },
  { name: "Netherlands", code: "+31", flag: "🇳🇱", iso: "NL" },
  { name: "Nigeria", code: "+234", flag: "🇳🇬", iso: "NG" },
  { name: "Pakistan", code: "+92", flag: "🇵🇰", iso: "PK" },
  { name: "Philippines", code: "+63", flag: "🇵🇭", iso: "PH" },
  { name: "Russia", code: "+7", flag: "🇷🇺", iso: "RU" },
  { name: "Saudi Arabia", code: "+966", flag: "🇸🇦", iso: "SA" },
  { name: "Singapore", code: "+65", flag: "🇸🇬", iso: "SG" },
  { name: "South Africa", code: "+27", flag: "🇿🇦", iso: "ZA" },
  { name: "South Korea", code: "+82", flag: "🇰🇷", iso: "KR" },
  { name: "Spain", code: "+34", flag: "🇪🇸", iso: "ES" },
  { name: "Thailand", code: "+66", flag: "🇹🇭", iso: "TH" },
  { name: "Turkey", code: "+90", flag: "🇹🇷", iso: "TR" },
  { name: "United Arab Emirates", code: "+971", flag: "🇦🇪", iso: "AE" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧", iso: "GB" },
  { name: "United States", code: "+1", flag: "🇺🇸", iso: "US" },
  { name: "Vietnam", code: "+84", flag: "🇻🇳", iso: "VN" },
].sort((a, b) => a.name.localeCompare(b.name))

export default function SignupScreen() {
  const insets = useSafeAreaInsets()

  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
    password: "",
    confirmPassword: "",
  })

  // Add password validation states
  const [passwordsMatch, setPasswordsMatch] = useState(true)
  const [showPasswordError, setShowPasswordError] = useState(false)

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Country picker states
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES.find((c) => c.iso === "GH") || COUNTRIES[0])
  const [showCountryPicker, setShowCountryPicker] = useState(false)
  const [countrySearchQuery, setCountrySearchQuery] = useState("")

  // Mobile number validation
  const [mobileError, setMobileError] = useState("")

  // Animation values
  const headerScale = useRef(new Animated.Value(0.8)).current
  const headerOpacity = useRef(new Animated.Value(0)).current
  const formTranslateY = useRef(new Animated.Value(50)).current
  const formOpacity = useRef(new Animated.Value(0)).current
  const buttonScale = useRef(new Animated.Value(0.9)).current
  const socialButtonsOpacity = useRef(new Animated.Value(0)).current
  const passwordErrorOpacity = useRef(new Animated.Value(0)).current
  const passwordErrorScale = useRef(new Animated.Value(0.8)).current
  const countryPickerOpacity = useRef(new Animated.Value(0)).current
  const countryPickerScale = useRef(new Animated.Value(0.9)).current

  useEffect(() => {
    // Entrance animations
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
    setFormData((prev) => {
      const newData = { ...prev, [field]: value }

      // Mobile number validation (10 digits max)
      if (field === "mobileNumber") {
        // Remove non-numeric characters
        const numericValue = value.replace(/[^0-9]/g, "")

        // Limit to 10 digits
        if (numericValue.length > 10) {
          return prev // Don't update if exceeds 10 digits
        }

        newData.mobileNumber = numericValue

        // Validate mobile number
        if (numericValue.length > 0 && numericValue.length < 10) {
          setMobileError("Mobile number must be 10 digits")
        } else {
          setMobileError("")
        }
      }

      // Real-time password validation
      if (field === "password" || field === "confirmPassword") {
        const password = field === "password" ? value : prev.password
        const confirmPassword = field === "confirmPassword" ? value : prev.confirmPassword

        if (confirmPassword.length > 0) {
          const match = password === confirmPassword
          setPasswordsMatch(match)
          setShowPasswordError(!match)

          // Animate error state
          if (!match) {
            Animated.parallel([
              Animated.spring(passwordErrorOpacity, {
                toValue: 1,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
              }),
              Animated.spring(passwordErrorScale, {
                toValue: 1,
                tension: 80,
                friction: 6,
                useNativeDriver: true,
              }),
            ]).start()
          } else {
            Animated.parallel([
              Animated.timing(passwordErrorOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
              }),
              Animated.spring(passwordErrorScale, {
                toValue: 0.8,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
              }),
            ]).start()
          }
        } else {
          setShowPasswordError(false)
          setPasswordsMatch(true)
        }
      }

      return newData
    })
  }

  const openCountryPicker = () => {
    setShowCountryPicker(true)
    Animated.parallel([
      Animated.timing(countryPickerOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(countryPickerScale, {
        toValue: 1,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start()
  }

  const closeCountryPicker = () => {
    Animated.parallel([
      Animated.timing(countryPickerOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(countryPickerScale, {
        toValue: 0.9,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowCountryPicker(false)
      setCountrySearchQuery("")
    })
  }

  const selectCountry = (country: (typeof COUNTRIES)[0]) => {
    setSelectedCountry(country)
    closeCountryPicker()
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
  }

  const filteredCountries = COUNTRIES.filter(
    (country) =>
      country.name.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
      country.code.includes(countrySearchQuery),
  )

  const handleSignUp = () => {
    // Validate mobile number
    if (formData.mobileNumber.length !== 10) {
      setMobileError("Mobile number must be exactly 10 digits")
      if (Platform.OS === "ios") {
        Vibration.vibrate([10, 100, 10])
      }
      return
    }

    // Validate passwords match before proceeding
    if (!passwordsMatch || formData.password !== formData.confirmPassword) {
      setShowPasswordError(true)
      Animated.sequence([
        Animated.spring(passwordErrorOpacity, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(passwordErrorScale, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start()

      if (Platform.OS === "ios") {
        Vibration.vibrate([10, 100, 10])
      }
      return
    }

    // Button press animation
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

    console.log("Sign up with:", {
      ...formData,
      country: selectedCountry,
      fullMobileNumber: `${selectedCountry.code}${formData.mobileNumber}`
    })
    
    router.replace("/(tabs)/home")
  }
  const handleSocialLogin = (provider: string) => {
    if (Platform.OS === "ios") {
      Vibration.vibrate([5])
    }
    console.log(`Sign up with ${provider}`)

    
  }

  const handleLoginNavigation = () => {
    router.push("/login")
    
  }

  const renderCountryItem = ({ item }: { item: (typeof COUNTRIES)[0] }) => (
    <TouchableOpacity style={styles.countryItem} onPress={() => selectCountry(item)} activeOpacity={0.7}>
      <Text style={styles.countryFlag}>{item.flag}</Text>
      <View style={styles.countryInfo}>
        <Text style={styles.countryName}>{item.name}</Text>
        <Text style={styles.countryCode}>{item.code}</Text>
      </View>
      {selectedCountry.iso === item.iso && (
        <Ionicons name="checkmark-circle" size={responsiveFontSize(20)} color="#56A24B" />
      )}
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#2D5A27" translucent={false} />

      {/* Header Section */}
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

      {/* Form Section */}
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
          <Text style={styles.formTitle}>Create your account</Text>

          {/* Full Name Field */}
          <TextInput
            style={[styles.input, styles.fullWidthInput]}
            placeholder="Full Name"
            placeholderTextColor="#716B6B"
            value={formData.fullName}
            onChangeText={(value) => handleInputChange("fullName", value)}
            autoCapitalize="words"
          />

          {/* Mobile Number Section with Country Picker */}
          <View style={styles.mobileSection}>
            <TouchableOpacity style={styles.countryCodeContainer} onPress={openCountryPicker} activeOpacity={0.7}>
              <Text style={styles.selectedCountryFlag}>{selectedCountry.flag}</Text>
              <Text style={styles.selectedCountryCode}>{selectedCountry.code}</Text>
              <Ionicons name="chevron-down" size={responsiveFontSize(16)} color="#111010" />
            </TouchableOpacity>

            <View style={styles.mobileInputContainer}>
              <TextInput
                style={[styles.input, styles.mobileInput, mobileError ? styles.inputError : null]}
                placeholder="Mobile Number"
                placeholderTextColor="#716B6B"
                keyboardType="phone-pad"
                value={formData.mobileNumber}
                onChangeText={(value) => handleInputChange("mobileNumber", value)}
                maxLength={10}
              />
              {formData.mobileNumber.length > 0 && (
                <Text style={styles.digitCounter}>{formData.mobileNumber.length}/10</Text>
              )}
            </View>
          </View>

          {/* Mobile Error Message */}
          {mobileError ? (
            <View style={styles.mobileErrorContainer}>
              <Ionicons name="alert-circle" size={responsiveFontSize(16)} color="#E74C3C" />
              <Text style={styles.mobileErrorText}>{mobileError}</Text>
            </View>
          ) : null}

          {/* Password Fields Section */}
          <View style={styles.passwordSection}>
            {/* Password Field with Eye Icon */}
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !passwordsMatch && showPasswordError && styles.inputError]}
                placeholder="Password"
                placeholderTextColor="#716B6B"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(value) => handleInputChange("password", value)}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={responsiveFontSize(20)} color="#716B6B" />
              </TouchableOpacity>
            </View>

            {/* Confirm Password Field with Eye Icon */}
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, !passwordsMatch && showPasswordError && styles.inputError]}
                placeholder="Confirm Password"
                placeholderTextColor="#716B6B"
                secureTextEntry={!showConfirmPassword}
                value={formData.confirmPassword}
                onChangeText={(value) => handleInputChange("confirmPassword", value)}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={responsiveFontSize(20)}
                  color="#716B6B"
                />
              </TouchableOpacity>
            </View>

            {/* Password Match Indicator */}
            {formData.confirmPassword.length > 0 && (
              <Animated.View
                style={[
                  styles.passwordFeedback,
                  {
                    opacity: passwordsMatch ? 1 : 0,
                  },
                ]}
              >
                <Ionicons name="checkmark-circle" size={responsiveFontSize(16)} color="#56A24B" />
                <Text style={styles.passwordMatchText}>Passwords match</Text>
              </Animated.View>
            )}

            {/* Password Error Message */}
            {showPasswordError && (
              <Animated.View
                style={[
                  styles.passwordError,
                  {
                    opacity: passwordErrorOpacity,
                    transform: [{ scale: passwordErrorScale }],
                  },
                ]}
              >
                <Ionicons name="alert-circle" size={responsiveFontSize(16)} color="#E74C3C" />
                <Text style={styles.passwordErrorText}>Passwords don't match</Text>
              </Animated.View>
            )}
          </View>

          {/* Sign Up Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp} activeOpacity={0.9}>
              <Text style={styles.signUpButtonText}>Sign up</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Login Link */}
          <View style={styles.loginSection}>
            <Text style={styles.alreadyHaveAccountText}>Already have an Account? </Text>
            <TouchableOpacity onPress={handleLoginNavigation}>
              <Text style={styles.loginLinkText}>Log in</Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Buttons */}
          <Animated.View style={{ opacity: socialButtonsOpacity }}>
            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("Google")}>
              <View style={styles.socialIconContainer}>
                <Text style={styles.googleIcon}>G</Text>
              </View>
              <Text style={styles.socialButtonText}>Sign up with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("Facebook")}>
              <View style={[styles.socialIconContainer, styles.facebookIconContainer]}>
                <Text style={styles.facebookIcon}>f</Text>
              </View>
              <Text style={styles.socialButtonText}>Sign up with Facebook</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={() => handleSocialLogin("X")}>
              <View style={styles.socialIconContainer}>
                <Text style={styles.twitterIcon}>𝕏</Text>
              </View>
              <Text style={styles.socialButtonText}>Sign up with X</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </Animated.View>

      {/* Professional Country Picker Modal */}
      <Modal visible={showCountryPicker} transparent={true} animationType="none" onRequestClose={closeCountryPicker}>
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.countryPickerModal,
              {
                opacity: countryPickerOpacity,
                transform: [{ scale: countryPickerScale }],
              },
            ]}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country</Text>
              <TouchableOpacity onPress={closeCountryPicker} style={styles.closeButton}>
                <Ionicons name="close" size={responsiveFontSize(24)} color="#111010" />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={responsiveFontSize(20)} color="#716B6B" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search countries..."
                placeholderTextColor="#716B6B"
                value={countrySearchQuery}
                onChangeText={setCountrySearchQuery}
              />
            </View>

            {/* Countries List */}
            <FlatList
              data={filteredCountries}
              renderItem={renderCountryItem}
              keyExtractor={(item) => item.iso}
              showsVerticalScrollIndicator={false}
              style={styles.countriesList}
            />
          </Animated.View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2D5A27",
  },

  // Header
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

  // Form Container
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

  // Form Title
  formTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: responsiveHeight(4),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Input Styles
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

  // Mobile Section - Enhanced
  mobileSection: {
    flexDirection: "row",
    gap: responsiveWidth(3),
    marginBottom: responsiveHeight(2.5),
  },
  countryCodeContainer: {
    backgroundColor: "#F9F4F4",
    borderRadius: responsiveWidth(3.5),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(2),
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveWidth(2),
    minWidth: responsiveWidth(25),
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  selectedCountryFlag: {
    fontSize: responsiveFontSize(20),
  },
  selectedCountryCode: {
    fontSize: responsiveFontSize(14),
    color: "#111010",
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  mobileInputContainer: {
    flex: 1,
    position: "relative",
  },
  mobileInput: {
    flex: 1,
  },
  digitCounter: {
    position: "absolute",
    right: responsiveWidth(4),
    top: "50%",
    transform: [{ translateY: -responsiveHeight(1) }],
    fontSize: responsiveFontSize(12),
    color: "#716B6B",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Mobile Error
  mobileErrorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -responsiveHeight(2),
    marginBottom: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(2),
    backgroundColor: "rgba(231, 76, 60, 0.1)",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
  },
  mobileErrorText: {
    fontSize: responsiveFontSize(14),
    color: "#E74C3C",
    fontWeight: "600",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Full Width Input
  fullWidthInput: {
    marginBottom: responsiveHeight(3),
  },

  // Sign Up Button
  signUpButton: {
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
  signUpButtonText: {
    color: "#FFFFFF",
    fontSize: responsiveFontSize(22),
    fontWeight: "800",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Login Section
  loginSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: responsiveHeight(4),
    flexWrap: "wrap",
  },
  alreadyHaveAccountText: {
    color: "#6A6666",
    fontSize: responsiveFontSize(16),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  loginLinkText: {
    color: "#56A24B",
    fontSize: responsiveFontSize(18),
    fontWeight: "700",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Divider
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

  // Social Buttons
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

  // Social Icons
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

  // Password Section
  passwordSection: {
    marginBottom: responsiveHeight(3),
  },

  // Input Error State
  inputError: {
    borderColor: "#E74C3C",
    borderWidth: 2,
  },

  // Password Feedback
  passwordFeedback: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
  },
  passwordMatchText: {
    fontSize: responsiveFontSize(14),
    color: "#56A24B",
    fontWeight: "600",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Password Error
  passwordError: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    backgroundColor: "rgba(231, 76, 60, 0.1)",
    borderRadius: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
  },
  passwordErrorText: {
    fontSize: responsiveFontSize(14),
    color: "#E74C3C",
    fontWeight: "600",
    marginLeft: responsiveWidth(2),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },

  // Password Input Container
  passwordInputContainer: {
    position: "relative",
    marginBottom: responsiveHeight(3),
  },

  // Password Input with Eye Icon Space
  passwordInput: {
    paddingRight: responsiveWidth(12),
  },

  // Eye Icon
  eyeIcon: {
    position: "absolute",
    right: responsiveWidth(4),
    top: "50%",
    transform: [{ translateY: -responsiveHeight(1.2) }],
    padding: responsiveWidth(1),
    borderRadius: responsiveWidth(2),
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    alignItems: "center",
    justifyContent: "center",
    width: responsiveWidth(8),
    height: responsiveWidth(8),
  },

  // Country Picker Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
  },
  countryPickerModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveWidth(4),
    width: "100%",
    maxHeight: responsiveHeight(70),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalTitle: {
    fontSize: responsiveFontSize(20),
    fontWeight: "700",
    color: "#111010",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  closeButton: {
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(2),
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    gap: responsiveWidth(3),
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(16),
    color: "#111010",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  countriesList: {
    maxHeight: responsiveHeight(50),
  },
  countryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  countryFlag: {
    fontSize: responsiveFontSize(24),
    marginRight: responsiveWidth(4),
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    color: "#111010",
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  countryCode: {
    fontSize: responsiveFontSize(14),
    color: "#716B6B",
    marginTop: responsiveHeight(0.5),
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
})
