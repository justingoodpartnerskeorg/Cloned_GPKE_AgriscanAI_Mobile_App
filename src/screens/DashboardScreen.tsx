
// src/screens/DashboardScreen.tsx

import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import ScreenContainer from "../components/layout/ScreenContainer";
import { AuthService } from "../services/auth";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { useNavigation } from "@react-navigation/native";

const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://164.92.206.164:5020";

// Quick actions mapped to exact screens
const quickActions: {
    icon: string;
    title: string;
    subtitle: string;
    screen: keyof Pick<RootStackParamList, "scan" | "mwanedu" | "carbon" | "profile">;
}[] = [
    { icon: "📷", title: "Scan Plant", subtitle: "Check for diseases", screen: "scan" },
    { icon: "💬", title: "Ask Mwanedu", subtitle: "Get agricultural advice", screen: "mwanedu" },
    { icon: "🌿", title: "Add Activity", subtitle: "Record farm activities", screen: "carbon" },
    { icon: "💱", title: "Track Finances", subtitle: "Manage expenses", screen: "profile" },
];

// Properly typed navigation prop
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DashboardScreen() {
    const navigation = useNavigation<NavigationProp>();

    const [weather, setWeather] = useState<any | null>(null);
    const [stats, setStats] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    const farmerId = AuthService.getCurrentFarmerId() ?? 0; // must be number
    const farmerName = AuthService.getCurrentFarmerName() ?? "Farmer";

    const recentActivities = useMemo(
        () => [
            { icon: "🔍", title: "Scan saved: Maize Rust", time: "Today" },
            { icon: "🌿", title: "Activity added: Fertilizer", time: "Yesterday" },
            { icon: "💰", title: "Expense added: Seeds", time: "2 days ago" },
        ],
        []
    );

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/dashboard/${farmerId}`);
            const data = await response.json();

            setStats(data.stats ?? {});

            if (data.weather && data.weather.length > 0) {
                setWeather(data.weather[0]);
            } else {
                setWeather(null);
            }
        } catch (error) {
            console.log("Dashboard fetch error:", error);
            setStats({});
            setWeather(null);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <ScreenContainer
                headerTitle="Farmer Dashboard"
                headerSubtitle={`Welcome back, ${farmerName}`}
                activeTab="dashboard"
                onTabPress={() => {}}
            >
                <ActivityIndicator size="large" color="#2a7a31" />
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer
            headerTitle="Farmer Dashboard"
            headerSubtitle={`Welcome back, ${farmerName}`}
            activeTab="dashboard"
            onTabPress={() => {}}
        >
            {/* WEATHER CARD */}
            <View style={styles.weatherCard}>
                <Text style={styles.cardTitle}>
                    Weather – {weather?.county_name ?? "Your Location"}
                </Text>
                <Text style={styles.weatherCondition}>
                    🌤 {weather?.condition ?? "Unavailable"}
                </Text>
                <View style={styles.weatherRow}>
                    <Text>🌡 {weather?.temperature ?? "--"}°C</Text>
                    <Text>💧 {weather?.humidity ?? "--"}%</Text>
                    <Text>🌬 {weather?.wind_speed ?? "--"} m/s</Text>
                </View>
            </View>

            {/* FARM STATS */}
            {stats && (
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>🌾</Text>
                        <Text style={styles.statValue}>
                            {(stats?.average_yield ?? 0).toFixed(1)} kg
                        </Text>
                        <Text style={styles.statLabel}>Average Yield</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>🚜</Text>
                        <Text style={styles.statValue}>{stats?.total_activities ?? 0}</Text>
                        <Text style={styles.statLabel}>Activities</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>📷</Text>
                        <Text style={styles.statValue}>{stats?.total_scans ?? 0}</Text>
                        <Text style={styles.statLabel}>Plant Scans</Text>
                    </View>
                </View>
            )}

            {/* QUICK ACTIONS */}
            <View style={styles.quickGrid}>
                {quickActions.map((item) => (
                    <Pressable
                        key={item.title}
                        style={styles.quickCard}
                        onPress={() => navigation.navigate(item.screen, { farmerId })}
                    >
                        <Text style={styles.quickIcon}>{item.icon}</Text>
                        <Text style={styles.quickTitle}>{item.title}</Text>
                        <Text style={styles.quickSubtitle}>{item.subtitle}</Text>
                    </Pressable>
                ))}
            </View>

            {/* RECENT ACTIVITY */}
            <View style={styles.activityCard}>
                <Text style={styles.cardTitle}>Recent Activity</Text>

                {recentActivities.map((item, index) => (
                    <View key={index} style={styles.activityRow}>
                        <Text style={styles.activityIcon}>{item.icon}</Text>

                        <View>
                            <Text style={styles.activityTitle}>{item.title}</Text>
                            <Text style={styles.activityTime}>{item.time}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    weatherCard: {
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    weatherCondition: {
        fontSize: 16,
        marginTop: 4,
        marginBottom: 8,
    },
    weatherRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    statCard: {
        backgroundColor: "#ffffff",
        padding: 14,
        borderRadius: 12,
        width: "31%",
        alignItems: "center",
    },
    statIcon: {
        fontSize: 22,
    },
    statValue: {
        fontSize: 16,
        fontWeight: "700",
        marginTop: 4,
    },
    statLabel: {
        fontSize: 12,
        color: "#6b7280",
    },
    quickGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginBottom: 20,
    },
    quickCard: {
        width: "48%",
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        elevation: 3,
    },
    quickIcon: { fontSize: 28 },
    quickTitle: {
        fontWeight: "600",
        marginTop: 8,
    },
    quickSubtitle: {
        color: "#6b7280",
        fontSize: 12,
    },
    activityCard: {
        backgroundColor: "#ffffff",
        padding: 16,
        borderRadius: 12,
    },
    cardTitle: {
        fontWeight: "700",
        marginBottom: 10,
    },
    activityRow: {
        flexDirection: "row",
        marginBottom: 10,
    },
    activityIcon: {
        fontSize: 20,
        marginRight: 10,
    },
    activityTitle: {
        fontWeight: "600",
    },
    activityTime: {
        fontSize: 12,
        color: "#6b7280",
    },
});