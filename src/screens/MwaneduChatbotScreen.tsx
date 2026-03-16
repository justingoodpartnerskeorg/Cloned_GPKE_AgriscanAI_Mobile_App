import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import ScreenContainer from "../components/layout/ScreenContainer";

export default function MwaneduChatbotScreen() {

    const [messages, setMessages] = useState([
        { role: "assistant", text: "Hello! I'm Mwanedu 🌿" }
    ]);

    const [input, setInput] = useState("");

    const sendMessage = () => {
        if (!input) return;

        setMessages([...messages,
            { role: "user", text: input },
            { role: "assistant", text: "Let me help with that." }
        ]);

        setInput("");
    };

    return (
        <ScreenContainer title="Mwanedu Assistant" subtitle="Your AI farming guide">

            <ScrollView style={styles.chatBox}>
                {messages.map((msg, i) => (
                    <View key={i} style={msg.role === "user" ? styles.userMsg : styles.botMsg}>
                        <Text>{msg.text}</Text>
                    </View>
                ))}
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

        </ScreenContainer>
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
        flexDirection: "row"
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