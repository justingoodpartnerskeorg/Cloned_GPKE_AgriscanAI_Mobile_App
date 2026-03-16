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
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://192.168.100.30:5020";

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
        if (!selectedActivityType || !activityValue) return;

        try {
            await fetch(`${API_BASE}/api/farmer-activities`, {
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

            setActivityValue("");
            loadSummaries();
        } catch (err) {
            console.log("Submit activity error", err);
        }
    };

    const submitSequestration = async () => {
        if (!selectedSequestrationType || !sequestrationValue) return;

        try {
            await fetch(`${API_BASE}/api/farmer-sequestration-activities`, {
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

            setSequestrationValue("");
            loadSummaries();
        } catch (err) {
            console.log("Submit sequestration error", err);
        }
    };

    const totalEmissions = emissionsSummary?.total_co2e ?? 0;
    const totalRemoved = sequestrationSummary?.total_co2e_removed ?? 0;
    const netImpact = (totalRemoved ?? 0) - (totalEmissions ?? 0);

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

    return (
        <ScreenContainer
            headerTitle="Activities and Environmental Impact"
            headerSubtitle="Accurately track your carbon output"
            activeTab="carbon"
            onTabPress={() => {}}
        >
            <ScrollView>

                {/* Instruction Card */}
                <View style={styles.instructionCard}>
                    <Text style={styles.instructionText}>
                        🌱 In agriculture, carbon emissions come from activities like plowing, fertilization, and machinery use. Carbon sequestration comes from practices like planting trees, cover cropping, and soil management.{"\n\n"}
                        ➤ Use the inputs below to record your farm's emissions and sequestration activities.
                    </Text>
                </View>

                {/* Reporting Period */}
                <View style={styles.card}>
                    <Text style={styles.title}>Reporting Period</Text>

                    <View style={styles.row}>
                        <Text>Month</Text>
                        <Text>Year</Text>
                    </View>

                    <View style={styles.row}>
                        <Picker
                            selectedValue={month}
                            style={styles.picker}
                            onValueChange={(itemValue) => setMonth(itemValue)}
                        >
                            {Array.from({ length: 12 }, (_, i) => (
                                <Picker.Item key={i + 1} label={`${i + 1}`} value={i + 1} />
                            ))}
                        </Picker>

                        <Picker
                            selectedValue={year}
                            style={styles.picker}
                            onValueChange={(itemValue) => setYear(itemValue)}
                        >
                            {[2023, 2024, 2025, 2026, 2027].map((y) => (
                                <Picker.Item key={y} label={`${y}`} value={y} />
                            ))}
                        </Picker>
                    </View>
                </View>

                {/* Emissions */}
                <View style={styles.card}>
                    <Text style={styles.title}>🚜 Farm Emissions</Text>
                    <Text style={styles.bigNumber}>
                        {(totalEmissions ?? 0).toFixed(0)} kg CO₂e
                    </Text>

                    {emissionsSummary?.breakdown_by_activity?.map((a: any) => (
                        <Text key={a.activity_type}>
                            🚜 {a.activity_type}: {(a.co2e ?? 0).toFixed(0)} kg
                        </Text>
                    ))}

                    <TextInput
                        placeholder="Activity value"
                        value={activityValue}
                        onChangeText={setActivityValue}
                        style={styles.input}
                    />

                    <Text style={styles.label}>Activity Type</Text>
                    <Picker
                        selectedValue={selectedActivityType}
                        onValueChange={(itemValue) => setSelectedActivityType(itemValue)}
                        style={styles.dropdown}
                    >
                        <Picker.Item label="Select Activity Type" value={null} />
                        {activityTypes.map((type) => (
                            <Picker.Item
                                key={type.id}
                                label={type.name}
                                value={type.id}
                            />
                        ))}
                    </Picker>

                    <Pressable style={styles.addButton} onPress={submitActivity}>
                        <Text style={styles.addText}>+ Record Activity</Text>
                    </Pressable>
                </View>

                {/* Sequestration */}
                <View style={styles.card}>
                    <Text style={styles.title}>🌳 Carbon Sequestration</Text>
                    <Text style={styles.bigNumber}>
                        {(totalRemoved ?? 0).toFixed(0)} kg CO₂e removed
                    </Text>

                    {sequestrationSummary?.breakdown_by_practice?.map((s: any) => (
                        <Text key={s.practice}>
                            🌳 {s.practice}: {(s.co2e_removed ?? 0).toFixed(0)} kg
                        </Text>
                    ))}

                    <TextInput
                        placeholder="Practice value"
                        value={sequestrationValue}
                        onChangeText={setSequestrationValue}
                        style={styles.input}
                    />

                    <Text style={styles.label}>Practice Type</Text>
                    <Picker
                        selectedValue={selectedSequestrationType}
                        onValueChange={(itemValue) => setSelectedSequestrationType(itemValue)}
                        style={styles.dropdown}
                    >
                        <Picker.Item label="Select Practice Type" value={null} />
                        {sequestrationTypes.map((type) => (
                            <Picker.Item
                                key={type.id}
                                label={type.name}
                                value={type.id}
                            />
                        ))}
                    </Picker>

                    <Pressable style={styles.addButton} onPress={submitSequestration}>
                        <Text style={styles.addText}>+ Record Sequestration</Text>
                    </Pressable>
                </View>

                {/* Net Impact */}
                <View style={styles.card}>
                    <Text style={styles.title}>🌍 Net Carbon Impact</Text>
                    <Text style={styles.bigNumber}>
                        {(netImpact ?? 0).toFixed(0)} kg CO₂e
                    </Text>
                    <Text style={styles.netLabel}>
                        {netImpact < 0 ? "Net Carbon Source" : "Net Carbon Sink"}
                    </Text>
                </View>

            </ScrollView>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({

    card:{
        backgroundColor:"#fff",
        padding:16,
        borderRadius:12,
        marginBottom:16
    },

    title:{
        fontWeight:"700",
        marginBottom:10,
        fontSize:16
    },

    label:{
        marginTop:10,
        fontWeight:"600"
    },

    row:{
        flexDirection:"row",
        justifyContent:"space-between"
    },

    bigNumber:{
        fontSize:22,
        fontWeight:"700",
        marginBottom:10
    },

    input:{
        borderWidth:1,
        borderColor:"#ddd",
        padding:10,
        borderRadius:8,
        marginVertical:10
    },

    dropdown:{
        backgroundColor:"#f9f9f9",
        borderRadius:8
    },

    picker:{
        flex:1
    },

    addButton:{
        backgroundColor:"#2a7a31",
        padding:14,
        borderRadius:12,
        marginTop:12
    },

    addText:{
        color:"#fff",
        textAlign:"center",
        fontWeight:"600"
    },

    netLabel:{
        marginTop:6,
        color:"#555"
    },

    instructionCard:{
        backgroundColor:"#e6f4ea",
        padding:16,
        borderRadius:12,
        marginBottom:16
    },

    instructionText:{
        color:"#555",
        fontSize:14,
        lineHeight:20
    }

});