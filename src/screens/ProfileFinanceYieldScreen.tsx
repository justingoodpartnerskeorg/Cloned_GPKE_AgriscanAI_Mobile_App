import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    TextInput,
    Modal,
    StyleSheet,
    ActivityIndicator
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import ScreenContainer from "../components/layout/ScreenContainer";
import { AuthService } from "../services/auth";

const API = "http://164.92.206.164:5020";

/* ---------------- TYPES ---------------- */

type ProfileTab = "profile" | "finances" | "yields";

type Crop = {
    id: number;
    code_type: string;
    code_value: string;
    description: string;
};

export default function ProfileFinanceYieldScreen() {

    const farmerId = AuthService.getCurrentFarmerId() ?? 0;
    const createdById = farmerId;

    const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
    const [loading, setLoading] = useState(true);

    const [profile, setProfile] = useState<any>(null);
    const [financialSummary, setFinancialSummary] = useState<any>(null);
    const [financialEntries, setFinancialEntries] = useState<any[]>([]);
    const [yields, setYields] = useState<any[]>([]);

    /* ---------------- CROPS ---------------- */

    const [crops, setCrops] = useState<Crop[]>([]);
    const [selectedCrop, setSelectedCrop] = useState<number | null>(null);

    /* ---------------- MODALS ---------------- */

    const [financialModal, setFinancialModal] = useState(false);
    const [yieldModal, setYieldModal] = useState(false);

    /* ---------------- FORM STATE ---------------- */

    const [entryType, setEntryType] = useState("Expense");
    const [category, setCategory] = useState("");
    const [amount, setAmount] = useState("");
    const [entryDate, setEntryDate] = useState("");
    const [notes, setNotes] = useState("");

    const [quantity, setQuantity] = useState("");
    const [recordDate, setRecordDate] = useState("");

    /* ---------------- LOAD DATA ---------------- */

    useEffect(() => {
        loadAll();
        fetchCrops();
    }, []);

    async function loadAll() {

        try {

            const [
                profileRes,
                summaryRes,
                entriesRes,
                yieldsRes
            ] = await Promise.all([
                fetch(`${API}/profile/${farmerId}`),
                fetch(`${API}/profile/financial-summary/${farmerId}`),
                fetch(`${API}/profile/financial-entries/${farmerId}`),
                fetch(`${API}/profile/yields/${farmerId}`)
            ]);

            const profileData = await profileRes.json();
            const summaryData = await summaryRes.json();
            const entriesData = await entriesRes.json();
            const yieldsData = await yieldsRes.json();

            setProfile(profileData.data);
            setFinancialSummary(summaryData.data);
            setFinancialEntries(entriesData.data);
            setYields(yieldsData.data);

        } catch (err) {

            console.log(err);

        }

        setLoading(false);

    }

    /* ---------------- FETCH CROPS ---------------- */

    const fetchCrops = async () => {

        try {

            const res = await fetch(`${API}/crops`);
            const data = await res.json();

            if (data && data.crops) {
                setCrops(data.crops);
            }

        } catch (err) {

            console.error("Failed to load crops", err);

        }

    };

    /* ---------------- ADD FINANCIAL ENTRY ---------------- */

    async function submitFinancialEntry() {

        const res = await fetch(
            `${API}/profile/add-financial-entry/${farmerId}?created_by_id=${createdById}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    EntryType: entryType,
                    Category: category,
                    Amount: Number(amount),
                    EntryDate: entryDate,
                    Notes: notes
                })
            }
        );

        const data = await res.json();

        if (data.success) {

            setFinancialModal(false);

            setCategory("");
            setAmount("");
            setEntryDate("");
            setNotes("");

            loadAll();

        } else {

            alert("Failed to submit financial entry");

        }

    }

    /* ---------------- ADD YIELD ---------------- */

    async function submitYield() {

        if (!selectedCrop) {

            alert("Please select a crop");
            return;

        }

        const payload = {
            CropId: selectedCrop,
            Quantity: parseFloat(quantity),
            RecordDate: recordDate
        };

        const res = await fetch(
            `${API}/profile/record-yield/${farmerId}?created_by_id=${createdById}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            }
        );

        const data = await res.json();

        if (data.success) {

            setYieldModal(false);

            setSelectedCrop(null);
            setQuantity("");
            setRecordDate("");

            loadAll();

        } else {

            alert("Failed to record yield");

        }

    }

    /* ---------------- LOADING ---------------- */

    if (loading) {

        return (

            <ScreenContainer
                headerTitle="Profile, Finances and Yield Management"
                headerSubtitle="Manage your agricultural progress"
                activeTab="profile"
                onTabPress={() => {}}
            >

                <ActivityIndicator size="large" color="#2a7a31" />

            </ScreenContainer>

        );

    }

    /* ---------------- SCREEN ---------------- */

    return (

        <ScreenContainer
            headerTitle="Profile, Finances and Yield Management"
            headerSubtitle="Manage your agricultural progress"
            activeTab="profile"
            onTabPress={() => {}}
        >

            <ScrollView>

                {/* Tabs */}

                <View style={styles.tabs}>

                    <Pressable onPress={() => setActiveTab("profile")}>
                        <Text style={activeTab === "profile" ? styles.activeTab : styles.tab}>Profile</Text>
                    </Pressable>

                    <Pressable onPress={() => setActiveTab("finances")}>
                        <Text style={activeTab === "finances" ? styles.activeTab : styles.tab}>Finances</Text>
                    </Pressable>

                    <Pressable onPress={() => setActiveTab("yields")}>
                        <Text style={activeTab === "yields" ? styles.activeTab : styles.tab}>Yields</Text>
                    </Pressable>

                </View>

                {/* Instruction Card */}

                <View style={styles.instructionCard}>

                    <Text style={styles.instructionText}>
                        🌱 Use these tabs to view and manage your profile, financial entries, and crop yields.
                        Follow the instructions within each tab to add or update information.
                    </Text>

                </View>

                {/* PROFILE TAB */}

                {activeTab === "profile" && profile && (

                    <View style={styles.card}>

                        <Text style={styles.label}>Full Name</Text>
                        <Text style={styles.value}>{profile.FullName}</Text>

                        <Text style={styles.label}>Username</Text>
                        <Text style={styles.value}>{profile.Username}</Text>

                        <Text style={styles.label}>National ID</Text>
                        <Text style={styles.value}>{profile.IDNumber}</Text>

                        <Text style={styles.label}>Gender</Text>
                        <Text style={styles.value}>{profile.Gender}</Text>

                        <Text style={styles.label}>County</Text>
                        <Text style={styles.value}>{profile.County}</Text>

                        <Text style={styles.label}>Sub County</Text>
                        <Text style={styles.value}>{profile.SubCounty}</Text>

                    </View>

                )}

                {/* FINANCES TAB */}

                {activeTab === "finances" && financialSummary && (

                    <View>

                        <View style={styles.summaryRow}>

                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Income</Text>
                                <Text style={styles.summaryValue}>{financialSummary.Income}</Text>
                            </View>

                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Expenses</Text>
                                <Text style={styles.summaryValue}>{financialSummary.Expenses}</Text>
                            </View>

                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Balance</Text>
                                <Text style={styles.summaryValue}>{financialSummary.Balance}</Text>
                            </View>

                        </View>

                        {financialEntries.map((e, i) => (

                            <View key={i} style={styles.entryCard}>

                                <Text style={styles.entryTitle}>
                                    {e.EntryType} - {e.Category}
                                </Text>

                                <Text>KES {e.Amount}</Text>
                                <Text>{e.EntryDate}</Text>

                            </View>

                        ))}

                        <Pressable
                            style={styles.addButton}
                            onPress={() => setFinancialModal(true)}
                        >
                            <Text style={styles.addText}>+ Add Financial Entry</Text>
                        </Pressable>

                    </View>

                )}

                {/* YIELDS TAB */}

                {activeTab === "yields" && (

                    <View>

                        {yields.map((y, i) => {

                            const crop = crops.find(c => c.id === y.CropId);
                            const cropName = crop ? crop.code_value : y.CropId;

                            return (

                                <View key={i} style={styles.entryCard}>

                                    <Text style={styles.entryTitle}>{cropName}</Text>

                                    <Text>{y.Quantity} kg</Text>

                                    <Text>{new Date(y.Date).toDateString()}</Text>

                                </View>

                            );

                        })}

                        <Pressable
                            style={styles.addButton}
                            onPress={() => setYieldModal(true)}
                        >

                            <Text style={styles.addText}>
                                + Record Yield
                            </Text>

                        </Pressable>

                    </View>

                )}

                {/* ---------------- MODALS ---------------- */}

                {/* Yield Modal */}

                <Modal visible={yieldModal} animationType="slide" transparent>

                    <View style={styles.modalContainer}>

                        <View style={styles.modalContent}>

                            <Text style={styles.modalTitle}>Record Yield</Text>

                            <Picker
                                selectedValue={selectedCrop}
                                onValueChange={(value) => setSelectedCrop(value)}
                                style={{ width: "100%", marginBottom: 10 }}
                            >

                                <Picker.Item label="Select Crop" value={null} />

                                {crops.map((c) => (

                                    <Picker.Item
                                        key={c.id}
                                        label={c.code_value}
                                        value={c.id}
                                    />

                                ))}

                            </Picker>

                            <TextInput
                                placeholder="Quantity"
                                value={quantity}
                                onChangeText={setQuantity}
                                keyboardType="numeric"
                                style={styles.modalInput}
                            />

                            <TextInput
                                placeholder="Date (YYYY-MM-DD)"
                                value={recordDate}
                                onChangeText={setRecordDate}
                                style={styles.modalInput}
                            />

                            <Pressable
                                style={styles.modalButton}
                                onPress={submitYield}
                            >

                                <Text style={styles.modalButtonText}>Submit</Text>

                            </Pressable>

                            <Pressable
                                style={[styles.modalButton, { backgroundColor: "#aaa" }]}
                                onPress={() => setYieldModal(false)}
                            >

                                <Text style={styles.modalButtonText}>Cancel</Text>

                            </Pressable>

                        </View>

                    </View>

                </Modal>

            </ScrollView>

        </ScreenContainer>

    );

}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({

    tabs: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginBottom: 16
    },

    tab: {
        fontSize: 16,
        color: "#666"
    },

    activeTab: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#2a7a31",
        borderBottomWidth: 2,
        borderBottomColor: "#2a7a31"
    },

    card: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 10,
        marginBottom: 16
    },

    label: {
        color: "#888",
        fontSize: 12,
        marginBottom: 6
    },

    value: {
        fontSize: 16,
        marginBottom: 10
    },

    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16
    },

    summaryCard: {
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        width: "30%",
        alignItems: "center"
    },

    summaryTitle: {
        color: "#777"
    },

    summaryValue: {
        fontWeight: "bold",
        fontSize: 16
    },

    entryCard: {
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 10,
        marginBottom: 10
    },

    entryTitle: {
        fontWeight: "bold",
        marginBottom: 4
    },

    addButton: {
        backgroundColor: "#2a7a31",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10
    },

    addText: {
        color: "#fff",
        fontWeight: "bold"
    },

    instructionCard: {
        backgroundColor: "#dff5e1",
        padding: 16,
        borderRadius: 12,
        marginBottom: 16
    },

    instructionText: {
        color: "#555",
        fontSize: 14,
        lineHeight: 20
    },

    modalContainer: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },

    modalContent: {
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 12,
        width: "100%"
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 12
    },

    modalInput: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginBottom: 10
    },

    modalButton: {
        backgroundColor: "#2a7a31",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginBottom: 10
    },

    modalButtonText: {
        color: "#fff",
        fontWeight: "bold"
    }

});