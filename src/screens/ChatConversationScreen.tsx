import { useState, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    StyleSheet,
    ActivityIndicator
} from "react-native";

import ScreenContainerNoTabs from "../components/layout/ScreenContainerNoTabs";

export default function ChatConversationScreen() {

    const scrollRef = useRef<ScrollView>(null);

    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hello! I'm Mwanedu 🌱 Ask me anything about farming."
        }
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState<number | null>(null);

    const farmerId = 25;

    const API_BASE = "http://62.12.113.25";

    // 🌍 Normalize text (English + Swahili + Sheng)
    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .replace(/mahindi/g, "maize")
            .replace(/maharagwe/g, "beans")
            .replace(/mvua/g, "rain")
            .replace(/hakuna/g, "no")
            .replace(/dawa/g, "pesticide")
            .replace(/udongo/g, "soil")
            .replace(/mbegu/g, "seed")
            .replace(/shamba/g, "farm");
    };

    // 🌽 Crop detection
    const detectCrop = (text: string) => {
        if (text.includes("maize")) return "maize";
        if (text.includes("beans")) return "beans";
        if (text.includes("coffee")) return "coffee";
        if (text.includes("tea")) return "tea";
        return null;
    };

    // 🧠 Intent type
    type Intent = {
        name: string;
        keywords: string[];
        response: () => string;
    };

    // 🧠 Improved scoring (word-based)
    const scoreIntent = (text: string, keywords: string[]): number => {
        let score = 0;
        keywords.forEach(k => {
            const regex = new RegExp(`\\b${k}\\b`, "i");
            if (regex.test(text)) score++;
        });
        return score;
    };

    // 🧠 Smart fallback brain (EXPANDED)
    const getFallbackResponse = (message: string): string => {
        const text = normalizeText(message);
        const crop = detectCrop(text);

        const intents: Intent[] = [

            {
                name: "disease",
                keywords: ["disease", "pest", "insect", "worms", "spots", "yellow", "fungus", "wilting"],
                response: () => {
                    if (crop === "maize") {
                        return "🌽 Maize: Could be fall armyworm or nutrient deficiency. Check for holes or yellow leaves. Use pesticide + nitrogen fertilizer.";
                    }
                    if (crop === "beans") {
                        return "🌱 Beans: Likely leaf spots or aphids. Check underside of leaves. Apply fungicide or insecticide.";
                    }
                    if (crop === "coffee") {
                        return "☕ Coffee: Watch for leaf rust (orange spots). Use fungicides and prune infected leaves.";
                    }
                    if (crop === "tea") {
                        return "🍃 Tea: Fungal diseases common. Prune and apply fungicide.";
                    }
                    return "Your crop may have pests or disease. Check leaves, stems, and roots carefully. Which crop is affected?";
                }
            },

            {
                name: "soil",
                keywords: ["soil", "fertilizer", "manure", "nutrient", "npk"],
                response: () =>
                    "Improve soil with compost or manure. Use balanced fertilizers and rotate crops for long-term fertility."
            },

            {
                name: "planting",
                keywords: ["plant", "seed", "spacing", "germination"],
                response: () =>
                    "Use certified seeds, plant at the right time, and maintain proper spacing for better yields."
            },

            {
                name: "irrigation",
                keywords: ["water", "irrigation", "drip"],
                response: () =>
                    "Use drip irrigation if possible. Water early morning or evening to reduce evaporation."
            },

            {
                name: "climate",
                keywords: ["rain", "drought", "weather", "climate"],
                response: () =>
                    "Adapt to climate by using drought-resistant crops, mulching, and rainwater harvesting."
            },

            {
                name: "market",
                keywords: ["market", "sell", "price", "profit", "buyer"],
                response: () =>
                    "Sell through cooperatives or groups to get better prices. Avoid selling immediately after harvest."
            },

            {
                name: "livestock",
                keywords: ["cow", "goat", "chicken", "livestock"],
                response: () =>
                    "Provide clean water, good feed, and vaccinations. Maintain hygiene to prevent disease."
            },

            {
                name: "harvest",
                keywords: ["harvest", "pick", "cut", "storage"],
                response: () =>
                    "Harvest at the right maturity stage. Dry and store properly to prevent spoilage."
            },

            {
                name: "pest_control",
                keywords: ["pest", "control", "insect", "aphid", "armyworm"],
                response: () =>
                    "Use Integrated Pest Management: monitor regularly, use neem spray, and apply pesticides only when needed."
            },

            {
                name: "storage",
                keywords: ["store", "storage", "post harvest", "warehouse"],
                response: () =>
                    "Dry crops properly before storage. Use airtight containers and keep away from moisture and pests."
            }
        ];

        let bestIntent: Intent | null = null;
        let bestScore = 0;

        for (const intent of intents) {
            const score = scoreIntent(text, intent.keywords);
            if (score > bestScore) {
                bestScore = score;
                bestIntent = intent;
            }
        }

        if (bestIntent && bestScore > 0) {
            return bestIntent.response();
        }

        return "Sijapata vizuri 😅. Can you explain more? (crop + problem: pests, soil, water, or market)";
    };

    // 🚀 Start conversation
    const startConversation = async () => {
        try {
            const res = await fetch(`${API_BASE}/chat/conversations`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ farmer_id: farmerId })
            });

            const data = await res.json();
            setConversationId(data.conversation_id);
            return data.conversation_id;

        } catch (err) {
            console.error("Conversation error:", err);
            throw err;
        }
    };

    // 🚀 Send message
    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMessage = input;

        setMessages(prev => [...prev, { sender: "user", text: userMessage }]);
        setInput("");
        setLoading(true);

        try {
            let activeConversationId = conversationId;

            if (!activeConversationId) {
                activeConversationId = await startConversation();
            }

            const res = await fetch(`${API_BASE}/chat/message`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_id: farmerId,
                    conversation_id: activeConversationId,
                    message: userMessage
                })
            });

            const data = await res.json();

            const reply = data?.answer || getFallbackResponse(userMessage);

            setMessages(prev => [...prev, { sender: "bot", text: reply }]);

        } catch (err) {
            console.error(err);

            const fallback = getFallbackResponse(userMessage);
            setMessages(prev => [...prev, { sender: "bot", text: fallback }]);
        }

        setLoading(false);
        scrollRef.current?.scrollToEnd({ animated: true });
    };

    return (
        <ScreenContainerNoTabs
            headerTitle="New Conversation"
            headerSubtitle="Chat with Mwanedu 🌱"
        >
            <ScrollView style={styles.chatBox} ref={scrollRef}>
                {messages.map((msg, i) => (
                    <View
                        key={i}
                        style={msg.sender === "user" ? styles.userMsg : styles.botMsg}
                    >
                        <Text>{msg.text}</Text>
                    </View>
                ))}

                {loading && (
                    <ActivityIndicator size="small" color="#2a7a31" />
                )}
            </ScrollView>

            <View style={styles.inputRow}>
                <TextInput
                    value={input}
                    onChangeText={setInput}
                    placeholder="Ask about crops..."
                    style={styles.input}
                />
                <Pressable style={styles.sendButton} onPress={sendMessage}>
                    <Text style={styles.sendText}>Send</Text>
                </Pressable>
            </View>
        </ScreenContainerNoTabs>
    );
}

const styles = StyleSheet.create({
    chatBox: { flex: 1 },
    userMsg: {
        alignSelf: "flex-end",
        backgroundColor: "#d1fae5",
        padding: 10,
        borderRadius: 10,
        marginVertical: 4
    },
    botMsg: {
        alignSelf: "flex-start",
        backgroundColor: "#fff",
        padding: 10,
        borderRadius: 10,
        marginVertical: 4
    },
    inputRow: {
        flexDirection: "row",
        padding: 8
    },
    input: {
        flex: 1,
        backgroundColor: "#fff",
        padding: 10,
        borderRadius: 10
    },
    sendButton: {
        backgroundColor: "#2a7a31",
        padding: 12,
        marginLeft: 6,
        borderRadius: 10
    },
    sendText: { color: "#fff" }
});