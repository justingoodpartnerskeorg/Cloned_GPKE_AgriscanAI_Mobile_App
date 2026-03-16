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

// ✅ Use the new container without tabs
import ScreenContainerNoTabs from "../components/layout/ScreenContainerNoTabs";

export default function ChatConversationScreen() {

    const scrollRef = useRef<ScrollView>(null);

    const [messages, setMessages] = useState([
        { sender: "bot", text: "Hello! I'm Mwanedu, your AI agricultural assistant. How may I help you today?" }
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState<number | null>(null);

    const farmerId = 25;

    const startConversation = async () => {
        try {
            const res = await fetch("http://192.168.100.30:5020/chat/conversations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ farmer_id: farmerId })
            });

            const data = await res.json();
            setConversationId(data.conversation_id);
            return data.conversation_id;

        } catch (err) {
            console.error("Failed to start conversation", err);
            throw err;
        }
    };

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

            const res = await fetch("http://192.168.100.30:5020/chat/message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_id: farmerId,
                    conversation_id: activeConversationId,
                    message: userMessage
                })
            });

            const data = await res.json();
            setMessages(prev => [...prev, { sender: "bot", text: data.answer }]);

        } catch (err) {
            console.error(err);
        }

        setLoading(false);
        scrollRef.current?.scrollToEnd({ animated: true });
    };

    return (
        <ScreenContainerNoTabs
            headerTitle="New Conversation"
            headerSubtitle="Chat with MWanedu"
        >

            <ScrollView
                style={styles.chatBox}
                ref={scrollRef}
            >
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
    inputRow: { flexDirection: "row" },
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