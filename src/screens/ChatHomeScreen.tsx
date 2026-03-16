// src/screens/ChatHomeScreen.tsx
import { View, Text, Pressable, StyleSheet } from "react-native";
import ScreenContainer from "../components/layout/ScreenContainer";
import { useNavigation } from "@react-navigation/native";
import { AuthService } from "../services/auth";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "mwanedu">;

export default function ChatHomeScreen() {
    const navigation = useNavigation<NavigationProp>();
    const farmerId = AuthService.getCurrentFarmerId() ?? 0; // ensure number

    return (
        <ScreenContainer
            headerTitle="Mwanedu Chatbot"
            headerSubtitle="Get agricultural insight from AI"
            activeTab="mwanedu"
            onTabPress={(tab) => navigation.navigate(tab, { farmerId })}
        >
            <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                    Mwanedu is your AI-powered farming assistant. Ask clear questions
                    about your crops, soil, livestock, or farming practices to receive
                    helpful guidance and recommendations.
                </Text>

                <Text style={styles.bullet}>• Identify crop diseases and symptoms</Text>
                <Text style={styles.bullet}>• Get advice on fertilizers and soil health</Text>
                <Text style={styles.bullet}>• Learn irrigation and crop management tips</Text>
                <Text style={styles.bullet}>• Ask about livestock diseases and treatment</Text>
                <Text style={styles.bullet}>• Receive practical farming recommendations</Text>
            </View>

            <Pressable
                style={styles.startButton}
                onPress={() => navigation.navigate("chatconversation", { farmerId })}
            >
                <Text style={styles.startText}>Start New Chat</Text>
            </Pressable>

            <Pressable
                style={styles.historyButton}
                onPress={() => navigation.navigate("chathistory", { farmerId })}
            >
                <Text style={styles.historyText}>View Chat History</Text>
            </Pressable>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    infoBox: {
        backgroundColor: "#dff5e1",
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
    },
    infoText: {
        fontWeight: "600",
        marginBottom: 10,
        color: "#374151",
    },
    bullet: {
        marginVertical: 2,
        color: "#374151",
    },
    startButton: {
        backgroundColor: "#2a7a31",
        padding: 14,
        borderRadius: 10,
        marginBottom: 12,
        alignItems: "center",
    },
    startText: {
        color: "#fff",
        fontWeight: "600",
    },
    historyButton: {
        padding: 12,
        alignItems: "center",
    },
    historyText: {
        color: "#2a7a31",
        fontWeight: "600",
    },
});