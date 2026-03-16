import { useEffect, useState } from "react";
import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";

// ✅ Use the NoTabs container
import ScreenContainerNoTabs from "../components/layout/ScreenContainerNoTabs";

export default function ChatHistoryScreen() {

    const [conversations, setConversations] = useState<any[]>([]);

    useEffect(() => {
        fetch("http://164.92.206.164:5020/chat/conversations?farmer_id=25")
            .then(res => res.json())
            .then(setConversations)
            .catch(console.error);
    }, []);

    const renderItem = ({ item }: { item: any }) => (
        <Pressable style={styles.row}>
            <Text style={styles.title}>{item.title || "New Conversation"}</Text>
            <Text style={styles.date}>{item.last_message_at}</Text>
        </Pressable>
    );

    return (
        <ScreenContainerNoTabs
            headerTitle="Chat History"
            headerSubtitle="Your previous conversations"
        >
            <FlatList
                data={conversations}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
            />
        </ScreenContainerNoTabs>
    );
}

const styles = StyleSheet.create({
    row: {
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 10,
        marginBottom: 10
    },
    title: {
        fontWeight: "600"
    },
    date: {
        color: "#777",
        fontSize: 12,
        marginTop: 4
    }
});