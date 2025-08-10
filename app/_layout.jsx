// app/_layout.jsx
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Screen name="home" options={{ headerShown: false }} />
      <Stack.Screen name="profile-screen" options={{ headerShown: false }} />
      <Stack.Screen name="category-screen" options={{ headerShown: false }} />
      <Stack.Screen
        name="main-categories-screen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="product-detail-screen"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="cart-screen" options={{ headerShown: false }} />
      <Stack.Screen name="orders-screen" options={{ headerShown: false }} />
      <Stack.Screen
        name="best-selling-screen"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="scanner-screen" options={{ headerShown: false }} />

      {/* other screens */}
    </Stack>
  );
}
