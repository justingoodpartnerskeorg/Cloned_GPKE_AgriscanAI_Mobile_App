// src/screens/LoginScreen.tsx

import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ApiError } from "../services/api";
import { loginFarmer } from "../services/auth";
import { useNavigation } from "@react-navigation/native";

type LoginScreenProps = {
  onOpenRegister?: () => void;
  onLoginSuccess?: (farmer: {
    id: number;
    firstName: string;
    surname: string;
  }) => void;
};

export default function LoginScreen({
                                      onOpenRegister,
                                      onLoginSuccess,
                                    }: LoginScreenProps) {

  const navigation = useNavigation<any>();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {

    const normalizedUsername = username.trim().toLowerCase();

    if (!normalizedUsername || !password.trim()) {
      setError("Enter username and password.");
      return;
    }

    try {

      setError(null);
      setIsLoading(true);

      const response = await loginFarmer({
        username: normalizedUsername,
        password,
      });

      if (!response.success || !response.farmer_id) {
        setError(response.message || "Login failed");
        return;
      }

      navigation.replace("dashboard");

    } catch (err) {

      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Network error. Please try again.");
      }

    } finally {

      setIsLoading(false);

    }
  };

  return (
      <SafeAreaView style={styles.container}>
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >

          <View style={styles.logoWrapper}>
            <Image
                source={require("../../assets/AgriScanAI Transparent mono logo (1) 1.png")}
                style={styles.logo}
                resizeMode="contain"
            />
          </View>

          <Text style={styles.welcomeTitle}>Welcome to AgriScan</Text>

          <Text style={styles.welcomeSubtitle}>
            Sign in to continue or register an account
          </Text>

          {/* USERNAME */}

          <Text style={styles.label}>Username</Text>

          <TextInput
              style={styles.input}
              placeholder="Enter your username"
              autoCapitalize="none"
              autoCorrect={false}
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                setError(null);
              }}
              returnKeyType="next"
          />

          {/* PASSWORD */}

          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>

            <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError(null);
                }}
                returnKeyType="done"
            />

            <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
            >
              <Text style={styles.eyeIcon}>
                {showPassword ? "🙈" : "👁"}
              </Text>
            </Pressable>

          </View>

          {error && (
              <Text style={styles.errorText}>
                {error}
              </Text>
          )}

          {/* LOGIN BUTTON */}

          <Pressable
              style={[
                styles.loginButton,
                isLoading && { opacity: 0.7 },
              ]}
              onPress={handleLogin}
              disabled={isLoading}
          >
            {isLoading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.loginButtonText}>
                  Login
                </Text>
            )}
          </Pressable>

          {/* REGISTER */}

          <View style={styles.registerRow}>

            <Text>New to AgriScan? </Text>

            <Pressable
                onPress={() => {
                  if (onOpenRegister) {
                    onOpenRegister();
                  } else {
                    navigation.navigate("register");
                  }
                }}
            >
              <Text style={styles.registerLink}>
                Register an Account
              </Text>
            </Pressable>

          </View>

        </ScrollView>

        <StatusBar style="dark" />

      </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f3f3f5",
  },

  scrollContent: {
    padding: 30,
  },

  logoWrapper: {
    alignItems: "center",
    marginBottom: 20,
  },

  logo: {
    width: 220,
    height: 80,
  },

  welcomeTitle: {
    textAlign: "center",
    fontSize: 22,
    color: "#225f2a",
    fontWeight: "600",
  },

  welcomeSubtitle: {
    textAlign: "center",
    marginBottom: 30,
    color: "#5f5f5f",
  },

  label: {
    marginBottom: 6,
    fontSize: 16,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    backgroundColor: "#fff",
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 20,
    backgroundColor: "#fff",
  },

  passwordInput: {
    flex: 1,
    fontSize: 16,
  },

  eyeButton: {
    paddingLeft: 10,
  },

  eyeIcon: {
    fontSize: 18,
  },

  loginButton: {
    backgroundColor: "#1f6429",
    height: 50,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  loginButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 18,
  },

  errorText: {
    color: "red",
    marginBottom: 10,
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
  },

  registerLink: {
    color: "#2b6a34",
    fontWeight: "700",
  },

});