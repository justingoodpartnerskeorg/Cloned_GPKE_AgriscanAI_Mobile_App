import { useEffect, useState } from "react";
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    TextInput,
    ActivityIndicator,
    ScrollView
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import ScreenContainer from "../components/layout/ScreenContainer";
import { AuthService } from "../services/auth";

const API_BASE =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://62.12.113.25";

export default function CarbonEmissionAndSequestrationScreen() {

    const farmerId = AuthService.getCurrentFarmerId();

    if (!farmerId) {
        return (
            <ScreenContainer
                headerTitle="Carbon Impact"
                headerSubtitle="No farmer logged in"
                activeTab="carbon"
                onTabPress={() => {}}
            >
                <Text>Please log in to see your carbon data.</Text>
            </ScreenContainer>
        );
    }

    const today = new Date();
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());

    const [activityTypes, setActivityTypes] = useState<any[]>([]);
    const [sequestrationTypes, setSequestrationTypes] = useState<any[]>([]);

    const [emissionsSummary, setEmissionsSummary] = useState<any>(null);
    const [sequestrationSummary, setSequestrationSummary] = useState<any>(null);

    const [activityValue, setActivityValue] = useState("");
    const [selectedActivityType, setSelectedActivityType] = useState<number | null>(null);

    const [sequestrationValue, setSequestrationValue] = useState("");
    const [selectedSequestrationType, setSelectedSequestrationType] = useState<number | null>(null);

    const [loading, setLoading] = useState(true);

    // ✅ ADDED MONTH LABELS HERE
    const months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    useEffect(() => {
        loadInitialData();
    }, []);

    useEffect(() => {
        loadSummaries();
    }, [month, year]);

    const loadInitialData = async () => {
        try {
            const activityRes = await fetch(`${API_BASE}/api/activity-types`);
            const activityData = await activityRes.json();
            setActivityTypes(activityData);

            const sequestrationRes = await fetch(`${API_BASE}/api/sequestration-types`);
            const sequestrationData = await sequestrationRes.json();
            setSequestrationTypes(sequestrationData);

            await loadSummaries();
        } catch (err) {
            console.log("Carbon screen init error", err);
        } finally {
            setLoading(false);
        }
    };

    const loadSummaries = async () => {
        try {
            const emissionRes = await fetch(
                `${API_BASE}/api/emissions/summary?farmerId=${farmerId}&reportingYear=${year}&reportingMonth=${month}`
            );
            const emissionData = await emissionRes.json();
            setEmissionsSummary(emissionData);

            const sequestrationRes = await fetch(
                `${API_BASE}/api/sequestration/summary?farmerId=${farmerId}&reportingYear=${year}&reportingMonth=${month}`
            );
            const sequestrationData = await sequestrationRes.json();
            setSequestrationSummary(sequestrationData);
        } catch (err) {
            console.log("Summary fetch error", err);
        }
    };

    const submitActivity = async () => {
        if (selectedActivityType === null || !activityValue) return;

        try {
            const res = await fetch(`${API_BASE}/api/farmer-activities`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_id: farmerId,
                    activity_type_id: selectedActivityType,
                    value: Number(activityValue),
                    reporting_year: year,
                    reporting_month: month
                })
            });

            if (!res.ok) return;

            setActivityValue("");
            setSelectedActivityType(null);
            loadSummaries();
        } catch (err) {
            console.log("Submit activity error", err);
        }
    };

    const submitSequestration = async () => {
        if (selectedSequestrationType === null || !sequestrationValue) return;

        try {
            const res = await fetch(`${API_BASE}/api/farmer-sequestration-activities`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_id: farmerId,
                    sequestration_type_id: selectedSequestrationType,
                    value: Number(sequestrationValue),
                    reporting_year: year,
                    reporting_month: month
                })
            });

            if (!res.ok) return;

            setSequestrationValue("");
            setSelectedSequestrationType(null);
            loadSummaries();
        } catch (err) {
            console.log("Submit sequestration error", err);
        }
    };

    const totalEmissions = emissionsSummary?.total_co2e ?? 0;
    const totalRemoved = sequestrationSummary?.total_co2e_removed ?? 0;
    const netImpact = totalRemoved - totalEmissions;

    const emissionsPerAcre = emissionsSummary?.co2e_per_acre ?? 0;
    const sequestrationPerAcre = sequestrationSummary?.co2e_removed_per_acre ?? 0;
    const netPerAcre = sequestrationPerAcre - emissionsPerAcre;

    if (loading) {
        return (
            <ScreenContainer
                headerTitle="Carbon Impact"
                headerSubtitle="Loading carbon data"
                activeTab="carbon"
                onTabPress={() => {}}
            >
                <ActivityIndicator size="large" color="#2a7a31" />
            </ScreenContainer>
        );
    }

    const netColor = netImpact < 0 ? "red" : "green";

    return (
        <ScreenContainer
            headerTitle="Carbon Impact"
            headerSubtitle="Your farm's environmental performance"
            activeTab="carbon"
            onTabPress={() => {}}
        >
            <ScrollView>

                {/* ✅ ADDED MONTH/YEAR PICKER HERE */}
                <View style={styles.card}>
                    <Text style={styles.title}>📅 Select Period</Text>

                    <Picker
                        selectedValue={month}
                        onValueChange={(value) => setMonth(value)}
                    >
                        {months.map((m, index) => (
                            <Picker.Item
                                key={index}
                                label={m}
                                value={index + 1}
                            />
                        ))}
                    </Picker>

                    <Picker
                        selectedValue={year}
                        onValueChange={(value) => setYear(value)}
                    >
                        {[2022, 2023, 2024, 2025, 2026].map((y) => (
                            <Picker.Item key={y} label={`${y}`} value={y} />
                        ))}
                    </Picker>
                </View>

                {/* SUMMARY */}
                <View style={styles.card}>
                    <Text style={styles.title}>🌍 Net Carbon Impact</Text>

                    <Text style={[styles.bigNumber, { color: netColor }]}>
                        {netImpact.toFixed(0)} kg CO₂e
                    </Text>

                    <Text style={styles.netLabel}>
                        {netImpact < 0
                            ? "⚠️ Your farm emits more carbon than it removes"
                            : "🌱 Your farm removes more carbon than it emits"}
                    </Text>

                    <Text style={{ marginTop: 6 }}>
                        {netPerAcre.toFixed(1)} kg CO₂e / acre
                    </Text>

                    <Text style={styles.infoText}>
                        💡 Emissions = pollution from your farm{"\n"}
                        💡 Carbon removed = what your farm absorbs{"\n"}
                        🎯 Goal = remove more than you emit
                    </Text>
                </View>

                {/* EMISSIONS */}
                <View style={styles.card}>
                    <Text style={styles.title}>🚜 Emissions</Text>

                    <Text style={styles.bigNumber}>
                        {totalEmissions.toFixed(0)} kg CO₂e
                    </Text>

                    <Text style={styles.subText}>
                        {emissionsPerAcre.toFixed(1)} kg CO₂e / acre
                    </Text>

                    {emissionsSummary?.breakdown_by_activity?.map((a: any) => (
                        <Text key={a.activity_type_id}>
                            🚜 {a.activity_name}: {(a.co2e_value ?? 0).toFixed(0)} kg
                        </Text>
                    ))}
                </View>

                {/* SEQUESTRATION */}
                <View style={styles.card}>
                    <Text style={styles.title}>🌳 Carbon Removed (trees & soil)</Text>

                    <Text style={styles.bigNumber}>
                        {totalRemoved.toFixed(0)} kg CO₂e
                    </Text>

                    <Text style={styles.subText}>
                        {sequestrationPerAcre.toFixed(1)} kg CO₂e / acre
                    </Text>

                    {sequestrationSummary?.breakdown_by_practice?.map((s: any) => (
                        <Text key={s.sequestration_type_id}>
                            🌳 {s.sequestration_name}: {(s.co2e_removed ?? 0).toFixed(0)} kg
                        </Text>
                    ))}
                </View>

                {/* INPUTS */}
                <View style={styles.card}>
                    <Text style={styles.title}>➕ Record Activity</Text>

                    <Picker
                        selectedValue={selectedActivityType}
                        onValueChange={setSelectedActivityType}
                    >
                        <Picker.Item label="Select Activity Type" value={null} />
                        {activityTypes.map((type) => (
                            <Picker.Item key={type.id} label={type.name} value={type.id} />
                        ))}
                    </Picker>

                    <TextInput
                        placeholder="Enter value"
                        value={activityValue}
                        onChangeText={setActivityValue}
                        style={styles.input}
                    />

                    <Pressable style={styles.addButton} onPress={submitActivity}>
                        <Text style={styles.addText}>+ Record Activity</Text>
                    </Pressable>
                </View>

                <View style={styles.card}>
                    <Text style={styles.title}>🌳 Record Carbon Removal</Text>

                    <Picker
                        selectedValue={selectedSequestrationType}
                        onValueChange={setSelectedSequestrationType}
                    >
                        <Picker.Item label="Select Practice Type" value={null} />
                        {sequestrationTypes.map((type) => (
                            <Picker.Item key={type.id} label={type.name} value={type.id} />
                        ))}
                    </Picker>

                    <TextInput
                        placeholder="Enter value"
                        value={sequestrationValue}
                        onChangeText={setSequestrationValue}
                        style={styles.input}
                    />

                    <Pressable style={styles.addButton} onPress={submitSequestration}>
                        <Text style={styles.addText}>+ Record Sequestration</Text>
                    </Pressable>
                </View>

            </ScrollView>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        marginBottom: 16
    },
    title: {
        fontWeight: "700",
        marginBottom: 10,
        fontSize: 16
    },
    bigNumber: {
        fontSize: 22,
        fontWeight: "700"
    },
    subText: {
        color: "#666",
        marginBottom: 6
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 10,
        borderRadius: 8,
        marginVertical: 10
    },
    addButton: {
        backgroundColor: "#2a7a31",
        padding: 14,
        borderRadius: 12,
        marginTop: 12
    },
    addText: {
        color: "#fff",
        textAlign: "center",
        fontWeight: "600"
    },
    netLabel: {
        marginTop: 6,
        color: "#555"
    },
    infoText: {
        marginTop: 10,
        color: "#666",
        lineHeight: 18
    }
});