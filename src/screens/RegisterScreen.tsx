// src/screens/RegisterScreen.tsx

import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";

import { Picker } from "@react-native-picker/picker";

import { useNavigation } from "@react-navigation/native";
import { AuthService, County, SubCounty } from "../services/auth";

export default function RegisterScreen() {

  const navigation = useNavigation<any>();

  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [surname, setSurname] = useState("");
  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [dob, setDob] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [tenantCode, setTenantCode] = useState("");

  const [sexId] = useState<number>(1);

  const [counties, setCounties] = useState<County[]>([]);
  const [subcounties, setSubcounties] = useState<SubCounty[]>([]);

  const [countyId, setCountyId] = useState<number | null>(null);
  const [subcountyId, setSubcountyId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  // ✅ Step A: New state variables
  const [isOrganizationMember, setIsOrganizationMember] = useState<"yes" | "no" | null>(null);
  const [tenants, setTenants] = useState<{ id: number; company_name: string; serial_code: string }[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);

  useEffect(() => {
    loadCounties();
  }, []);

  const loadCounties = async () => {
    try {
      const data = await AuthService.getCounties();
      setCounties(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSubcounties = async (countyId: number) => {
    try {
      const data = await AuthService.getSubCounties(countyId);
      setSubcounties(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Step B: Load tenants from backend
  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    try {
      const response = await AuthService.getTenants(); // new backend API
      setTenants(response);
    } catch (err) {
      console.error(err);
    }
  };

  // PASSWORD STRENGTH CALCULATOR
  const getPasswordStrength = (
      pwd: string
  ): { label: string; color: string; width: `${number}%` } => {

    let score = 0;

    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;

    if (/[a-z]/.test(pwd)) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[@$!%*?&.#_-]/.test(pwd)) score++;

    if (score <= 2) {
      return { label: "Weak", color: "#dc2626", width: "33%" };
    }

    if (score <= 4) {
      return { label: "Medium", color: "#f59e0b", width: "66%" };
    }

    return { label: "Strong", color: "#16a34a", width: "100%" };
  };

  const strength = getPasswordStrength(password);

  // FORMAT DATE FOR BACKEND (YYYY-MM-DD)
  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const validatePassword = (pwd: string) => {

    if (pwd.length > 72) {
      Alert.alert("Error", "Password cannot exceed 72 characters");
      return false;
    }

    const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,72}$/;

    if (!passwordRegex.test(pwd)) {
      Alert.alert(
          "Weak Password",
          "Password must contain:\n\n• 8–72 characters\n• Uppercase letter\n• Lowercase letter\n• Number\n• Special character"
      );
      return false;
    }

    return true;
  };

  const handleRegister = async () => {

    if (!countyId || !subcountyId) {
      Alert.alert("Error", "Please select county and subcounty");
      return;
    }

    if (!validatePassword(password)) return;

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {

      setLoading(true);

      await AuthService.registerFarmer({
        first_name: firstName,
        middle_name: middleName || undefined,
        surname,
        username,
        password,
        sex_id: sexId,
        dob: dob ? formatDate(dob) : "",
        national_id: nationalId,
        phone_number: phone,
        county_id: countyId,
        subcounty_id: subcountyId,
        // ✅ Step D: Updated tenant payload
        tenant_serial_code: isOrganizationMember === "yes" && selectedTenantId
            ? tenants.find(t => t.id === selectedTenantId)?.serial_code || ""
            : "",
      });

      Alert.alert("Success", "Registration successful");

      navigation.replace("login");

    } catch (err: any) {

      Alert.alert("Registration Failed", err.message);

    } finally {

      setLoading(false);

    }
  };

  return (
      <SafeAreaView style={styles.container}>

        <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >

          <View style={styles.logoBlock}>
            <Image
                source={require("../../assets/AgriScanAI Transparent mono logo (1) 1.png")}
                style={styles.logoImage}
                resizeMode="contain"
            />
          </View>

          <Text style={styles.welcomeTitle}>Welcome to AgriScan</Text>
          <Text style={styles.welcomeSubtitle}>Register a New Account</Text>

          <View style={styles.formSection}>

            <Text style={styles.label}>First Name</Text>
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />

            <Text style={styles.label}>Middle Name</Text>
            <TextInput style={styles.input} value={middleName} onChangeText={setMiddleName} />

            <Text style={styles.label}>Surname</Text>
            <TextInput style={styles.input} value={surname} onChangeText={setSurname} />

            <Text style={styles.label}>Username</Text>
            <TextInput style={styles.input} value={username} onChangeText={setUsername} />

            {/* PASSWORD */}
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                  style={{ flex: 1 }}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.eye}>👁</Text>
              </Pressable>
            </View>

            {/* PASSWORD STRENGTH METER */}
            <View style={styles.strengthWrapper}>

              <View style={styles.strengthBarBackground}>
                <View
                    style={[
                      styles.strengthBar,
                      { width: strength.width, backgroundColor: strength.color }
                    ]}
                />
              </View>

              {password.length > 0 && (
                  <Text style={[styles.strengthText, { color: strength.color }]}>
                    {strength.label} password
                  </Text>
              )}

            </View>

            {/* CONFIRM PASSWORD */}
            <Text style={styles.label}>Confirm Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                  style={{ flex: 1 }}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
              />
              <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Text style={styles.eye}>👁</Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Date of Birth</Text>

            <Pressable
                style={[styles.input, { justifyContent: "center" }]}
                onPress={() => setShowDatePicker(true)}
            >
              <Text style={{ fontSize: 16, color: dob ? "#111827" : "#9ca3af" }}>
                {dob ? formatDate(dob) : "Select date of birth"}
              </Text>
            </Pressable>

            {showDatePicker && (
                <DateTimePicker
                    value={dob || new Date(2000, 0, 1)}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={(event, selectedDate) => {
                      if (event.type === "dismissed") {
                        setShowDatePicker(false);
                        return;
                      }

                      if (selectedDate) {
                        setDob(selectedDate);
                      }

                      setShowDatePicker(false);
                    }}
                />
            )}

            <Text style={styles.label}>National ID</Text>
            <TextInput style={styles.input} value={nationalId} onChangeText={setNationalId} />

            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} />

            {/* ✅ Step C: Replace tenant serial input */}
            <Text style={styles.label}>Are you part of an organization?</Text>

            <View style={{ flexDirection: "row", marginBottom: 14 }}>
              <Pressable
                  style={{ marginRight: 20 }}
                  onPress={() => setIsOrganizationMember("yes")}
              >
                <Text style={{ color: isOrganizationMember === "yes" ? "#225f2a" : "#111827" }}>Yes</Text>
              </Pressable>

              <Pressable onPress={() => setIsOrganizationMember("no")}>
                <Text style={{ color: isOrganizationMember === "no" ? "#225f2a" : "#111827" }}>No</Text>
              </Pressable>
            </View>

            {isOrganizationMember === "yes" && (
                <>
                  <Text style={styles.label}>Select Organization</Text>
                  <Picker
                      selectedValue={selectedTenantId}
                      style={styles.input}
                      onValueChange={(value) => setSelectedTenantId(value)}
                  >
                    <Picker.Item label="Select Organization" value={null} />
                    {tenants.map((t) => (
                        <Picker.Item key={t.id} label={t.company_name} value={t.id} />
                    ))}
                  </Picker>
                </>
            )}

            <Text style={styles.label}>County</Text>

            <Picker
                selectedValue={countyId}
                style={styles.input}
                onValueChange={(value) => {
                  setCountyId(value);
                  setSubcountyId(null);
                  if (value) loadSubcounties(value);
                }}
            >
              <Picker.Item label="Select County" value={null} />
              {counties.map((c) => (
                  <Picker.Item key={c.id} label={c.name} value={c.id} />
              ))}
            </Picker>

            <Text style={styles.label}>SubCounty</Text>

            <Picker
                selectedValue={subcountyId}
                style={styles.input}
                onValueChange={(value) => setSubcountyId(value)}
            >
              <Picker.Item label="Select SubCounty" value={null} />
              {subcounties.map((s) => (
                  <Picker.Item key={s.id} label={s.name} value={s.id} />
              ))}
            </Picker>

            <Pressable
                style={[
                  styles.signUpButton,
                  strength.label === "Weak" && { opacity: 0.5 }
                ]}
                onPress={handleRegister}
            >
              <Text style={styles.signUpButtonText}>
                {loading ? "Registering..." : "Sign up"}
              </Text>
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account? </Text>

              <Pressable onPress={() => navigation.navigate("login")}>
                <Text style={styles.loginLink}>Login</Text>
              </Pressable>

            </View>

          </View>
        </ScrollView>

        <StatusBar style="dark" />

      </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container:{flex:1,backgroundColor:"#f3f3f5"},

  scrollContent:{paddingHorizontal:28,paddingTop:40,paddingBottom:28},

  logoBlock:{alignItems:"center",marginBottom:16},

  logoImage:{width:240,height:80},

  welcomeTitle:{textAlign:"center",color:"#225f2a",fontSize:20,fontWeight:"600",marginBottom:4},

  welcomeSubtitle:{textAlign:"center",color:"#666",fontSize:16,marginBottom:16},

  formSection:{width:"100%"},

  label:{color:"#121212",fontSize:18,marginBottom:6},

  input:{
    height:52,
    borderRadius:8,
    borderWidth:1,
    borderColor:"#d1d5db",
    paddingHorizontal:16,
    fontSize:16,
    color:"#111827",
    marginBottom:14,
    backgroundColor:"white"
  },

  passwordContainer:{
    flexDirection:"row",
    alignItems:"center",
    height:52,
    borderRadius:8,
    borderWidth:1,
    borderColor:"#d1d5db",
    paddingHorizontal:16,
    marginBottom:6,
    backgroundColor:"white"
  },

  eye:{
    fontSize:18,
    marginLeft:10
  },

  strengthWrapper:{
    marginBottom:14
  },

  strengthBarBackground:{
    height:6,
    backgroundColor:"#e5e7eb",
    borderRadius:6,
    overflow:"hidden"
  },

  strengthBar:{
    height:6,
    borderRadius:6
  },

  strengthText:{
    marginTop:4,
    fontSize:12
  },

  signUpButton:{
    height:54,
    borderRadius:8,
    backgroundColor:"#1f6429",
    justifyContent:"center",
    alignItems:"center",
    marginTop:10,
    marginBottom:18
  },

  signUpButtonText:{color:"#fff",fontSize:20,fontWeight:"700"},

  loginRow:{flexDirection:"row",justifyContent:"center"},

  loginText:{color:"#2c3642",fontSize:16},

  loginLink:{color:"#2b6a34",fontWeight:"700"}

});