"use client"

import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  ImageBackground,
  Easing,
  Vibration,
  Platform,
} from "react-native"
import { BlurView } from "expo-blur"
import { Link } from "expo-router";
import { useRouter } from "expo-router"; // at the top of your file

const router = useRouter(); 

  


const { width, height } = Dimensions.get("window")




export const options = {
  headerShown: false,
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(0)
  const [titleText, setTitleText] = useState("")

  // Enhanced Animation values
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scaleAnim = useRef(new Animated.Value(1)).current
  const basketOpacity = useRef(new Animated.Value(1)).current
  const titleScale = useRef(new Animated.Value(0.3)).current
  const titleOpacity = useRef(new Animated.Value(0)).current
  const titleWeight = useRef(new Animated.Value(0)).current
  const buttonTranslateY = useRef(new Animated.Value(100)).current
  const buttonOpacity = useRef(new Animated.Value(0)).current
  const buttonScale = useRef(new Animated.Value(0.8)).current
  const backgroundScale = useRef(new Animated.Value(1.2)).current
  const overlayOpacity = useRef(new Animated.Value(0)).current
  const registeredOpacity = useRef(new Animated.Value(0)).current
  const registeredScale = useRef(new Animated.Value(0.5)).current

  // Particle animations
  const particles = useRef(
    Array.from({ length: 12 }, () => ({
      translateX: new Animated.Value(Math.random() * width),
      translateY: new Animated.Value(Math.random() * height),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0),
    })),
  ).current

  // Enhanced basket animations with stagger effect
  const basketAnimations = useRef([
    {
      translateX: new Animated.Value(width * 0.87),
      translateY: new Animated.Value(height * 0.38),
      rotate: new Animated.Value(-20),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.5),
    },
    {
      translateX: new Animated.Value(width * 0.43),
      translateY: new Animated.Value(height * 0.97),
      rotate: new Animated.Value(-20),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.5),
    },
    {
      translateX: new Animated.Value(-width * 0.06),
      translateY: new Animated.Value(height * 0.38),
      rotate: new Animated.Value(20),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.5),
    },
    {
      translateX: new Animated.Value(width * 0.37),
      translateY: new Animated.Value(-height * 0.001),
      rotate: new Animated.Value(-20),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.5),
    },
  ]).current

  useEffect(() => {
    // Initial sophisticated entrance
    setTimeout(() => {
      animateInitialEntrance()
    }, 500)

    // Auto-advance with perfect timing
    const timer1 = setTimeout(() => {
      transitionToScreen1()
    }, 3000)

    const timer2 = setTimeout(() => {
      transitionToScreen2()
    }, 5500)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [])

  const animateInitialEntrance = () => {
    // Staggered basket entrance with bounce
    const basketEntrances = basketAnimations.map((basket, index) =>
      Animated.sequence([
        Animated.delay(index * 200),
        Animated.parallel([
          Animated.spring(basket.opacity, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.spring(basket.scale, {
            toValue: 1,
            tension: 80,
            friction: 6,
            useNativeDriver: true,
          }),
        ]),
      ]),
    )

    // Title entrance with sophisticated easing
    const titleEntrance = Animated.sequence([
      Animated.delay(800),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(titleScale, {
          toValue: 1,
          tension: 40,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ])

    // Registered mark delayed entrance
    const registeredEntrance = Animated.sequence([
      Animated.delay(1500),
      Animated.parallel([
        Animated.spring(registeredOpacity, {
          toValue: 1,
          tension: 60,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(registeredScale, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
      ]),
    ])

    Animated.parallel([...basketEntrances, titleEntrance, registeredEntrance]).start()

    // Subtle floating animation for baskets
    basketAnimations.forEach((basket, index) => {
      const floatAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(basket.translateY, {
            toValue: basket.translateY._value - 10,
            duration: 2000 + index * 200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(basket.translateY, {
            toValue: basket.translateY._value,
            duration: 2000 + index * 200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      )
      setTimeout(() => floatAnimation.start(), 2000 + index * 300)
    })
  }

  const transitionToScreen1 = () => {
    setCurrentScreen(1)

    // Haptic feedback
    if (Platform.OS === "ios") {
      Vibration.vibrate([10])
    }

    // Sophisticated basket exit with physics
    const basketExits = basketAnimations.map((basket, index) =>
      Animated.sequence([
        Animated.delay(index * 100),
        Animated.parallel([
          Animated.timing(basket.opacity, {
            toValue: 0,
            duration: 800,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(basket.scale, {
            toValue: 0.3,
            duration: 800,
            easing: Easing.in(Easing.back(2)),
            useNativeDriver: true,
          }),
          Animated.timing(basket.translateY, {
            toValue: basket.translateY._value - 100,
            duration: 800,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    )

    // Enhanced title transformation with character building effect
    const titleTransformation = Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.spring(titleScale, {
          toValue: 1.3,
          tension: 30,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(titleWeight, {
          toValue: 1,
          duration: 1500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ])

    // Particle burst effect
    const particleAnimations = particles.map((particle, index) =>
      Animated.sequence([
        Animated.delay(index * 50),
        Animated.parallel([
          Animated.spring(particle.opacity, {
            toValue: 0.6,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.spring(particle.scale, {
            toValue: 1,
            tension: 80,
            friction: 6,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(1000),
        Animated.timing(particle.opacity, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    )

    Animated.parallel([...basketExits, titleTransformation, ...particleAnimations]).start()

    // Typewriter effect for title
    setTimeout(() => {
      typewriterEffect()
    }, 800)
  }

  const typewriterEffect = () => {
    const fullText = "Kenten"
    let currentIndex = 0

    const interval = setInterval(() => {
      if (currentIndex <= fullText.length) {
        setTitleText(fullText.substring(0, currentIndex))
        currentIndex++
      } else {
        clearInterval(interval)
      }
    }, 150)
  }

  const transitionToScreen2 = () => {
    setCurrentScreen(2)

    // Enhanced haptic feedback
    if (Platform.OS === "ios") {
      Vibration.vibrate([10, 50, 10])
    }

    // Cinematic background entrance
    const backgroundEntrance = Animated.parallel([
      Animated.timing(backgroundScale, {
        toValue: 1,
        duration: 2000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0.85,
        duration: 1500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ])

    // Premium button entrance
    const buttonEntrance = Animated.sequence([
      Animated.delay(1000),
      Animated.parallel([
        Animated.spring(buttonOpacity, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(buttonTranslateY, {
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
    ])

    // Title final positioning
    const titleFinalPosition = Animated.spring(titleScale, {
      toValue: 1.1,
      tension: 40,
      friction: 8,
      useNativeDriver: true,
    })

    Animated.parallel([backgroundEntrance, buttonEntrance, titleFinalPosition]).start()
  }

  const handleGetStarted = () => {
    // Premium button interaction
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

    console.log("Get Started pressed!")
     router.push("/signup");
  }

  const renderBasket = (index) => {
    const basket = basketAnimations[index]
    return (
      <Animated.Image
        key={index}
        source={require("../assets/images/smallbasket.png")}
        style={[
          styles.basketImage,
          {
            opacity: basket.opacity,
            transform: [
              { translateX: basket.translateX },
              { translateY: basket.translateY },
              { scale: basket.scale },
              {
                rotate: basket.rotate.interpolate({
                  inputRange: [0, 360],
                  outputRange: ["0deg", "360deg"],
                }),
              },
            ],
          },
        ]}
      />
    )
  }

  const renderParticles = () => {
    return particles.map((particle, index) => (
      <Animated.View
        key={index}
        style={[
          styles.particle,
          {
            opacity: particle.opacity,
            transform: [
              { translateX: particle.translateX },
              { translateY: particle.translateY },
              { scale: particle.scale },
            ],
          },
        ]}
      />
    ))
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2D5A27" />

      {/* Enhanced Background */}
      {currentScreen === 2 ? (
        <Animated.View style={styles.backgroundContainer}>
          <Animated.View
            style={[
              styles.backgroundImageContainer,
              {
                transform: [{ scale: backgroundScale }],
              },
            ]}
          >
            <ImageBackground
              source={require("../assets/images/bigbasket.png")}
              style={styles.backgroundImage}
              resizeMode="cover"
            />
          </Animated.View>
          <Animated.View
            style={[
              styles.gradientOverlay,
              {
                opacity: overlayOpacity,
              },
            ]}
          />
          <BlurView intensity={20} style={styles.blurOverlay} />
        </Animated.View>
      ) : (
        <View style={styles.greenBackground}>
          <View style={styles.gradientBackground} />
        </View>
      )}

      {/* Particles */}
      {currentScreen === 1 && <View style={styles.particleContainer}>{renderParticles()}</View>}

      {/* Small baskets (Screen 0) */}
      {currentScreen === 0 && <View style={styles.basketContainer}>{[0, 1, 2, 3].map(renderBasket)}</View>}

      {/* Enhanced Title */}
      <Animated.View
        style={[
          styles.titleContainer,
          {
            opacity: titleOpacity,
            transform: [{ scale: titleScale }],
          },
        ]}
      >
        <Animated.Text
          style={[
            styles.title,
            currentScreen === 1 && styles.titleBuilding,
            {
              fontWeight: titleWeight.interpolate({
                inputRange: [0, 1],
                outputRange: ["400", "800"],
              }),
            },
          ]}
        >
          {currentScreen === 1 ? titleText : "Kenten"}
        </Animated.Text>
        <Animated.View
          style={[
            styles.registeredMark,
            {
              opacity: registeredOpacity,
              transform: [{ scale: registeredScale }],
            },
          ]}
        >
          <Text style={styles.registeredText}>®</Text>
        </Animated.View>
      </Animated.View>

      {/* Premium Get Started Button */}
      {currentScreen === 2 && (
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              opacity: buttonOpacity,
              transform: [{ translateY: buttonTranslateY }, { scale: buttonScale }],
            },
          ]}
        >
          <TouchableOpacity style={styles.getStartedButton} onPress={handleGetStarted} activeOpacity={0.9}>
            <View style={styles.buttonGradient} />
            <Text style={styles.buttonText}>Get started</Text>
            <View style={styles.buttonShine} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2D5A27",
  },
  greenBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#2D5A27",
  },
  gradientBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    background: "linear-gradient(135deg, #2D5A27 0%, #1e3a1a 100%)",
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundImageContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: width,
    height: height,
  },
  // gradientOverlay: {
  //   ...StyleSheet.absoluteFillObject,
  //   backgroundColor: "#2D5A27",
  // },
  // blurOverlay: {
  //   ...StyleSheet.absoluteFillObject,
  // },
  basketContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  basketImage: {
    position: "absolute",
    width: 90,
    height: 90,
  },
  particleContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  particle: {
    position: "absolute",
    width: 4,
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 2,
  },
  titleContainer: {
    position: "absolute",
    top: height * 0.42,
    left: 0,
    right: 0,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    fontWeight: "800",

  },
  title: {
    fontFamily: Platform.OS === "ios" ? "System" : "Poppins",
    fontSize: width > 400 ? 64 : 48,
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: 'bold'
   
    
  },
  titleBuilding: {
    letterSpacing: 2,
    fontWeight: "800",

  },
  registeredMark: {
    marginLeft: 8,
    marginTop: -20,
  },
  registeredText: {
    fontSize: 24,
    color: "#FFFFFF",
    fontWeight: "400",
    
   
   
  },
  buttonContainer: {
    position: "absolute",
    bottom: height * 0.15,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
  },
  getStartedButton: {
    backgroundColor: "#2D5A27",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: "center",
    
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  buttonGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    background: "linear-gradient(135deg, #2D5A27 0%, #1e3a1a 100%)",
  },
  buttonShine: {
    position: "absolute",
    top: 0,
    left: -100,
    width: 50,
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    transform: [{ skewX: "-20deg" }],
  },
  buttonText: {
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
    fontWeight: "800",
    fontSize: 26,
    color: "#FFFFFF",
   
    
    letterSpacing: 0.5,
  },
})
