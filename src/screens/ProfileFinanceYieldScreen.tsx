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

const API = "http://62.12.113.25";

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

        if (!category.trim()) {
            alert("Please enter a category");
            return;
        }

        if (!amount.trim()) {
            alert("Please enter an amount");
            return;
        }

        if (!entryDate.trim()) {
            alert("Please enter a date");
            return;
        }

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

            setEntryType("Expense");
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

        if (!quantity.trim()) {
            alert("Please enter quantity");
            return;
        }

        if (!recordDate.trim()) {
            alert("Please enter a date");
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
                                <Text style={styles.summaryValue}>KES {financialSummary.Income}</Text>
                            </View>

                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Expenses</Text>
                                <Text style={styles.summaryValue}>KES {financialSummary.Expenses}</Text>
                            </View>

                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryTitle}>Balance</Text>
                                <Text style={styles.summaryValue}>KES {financialSummary.Balance}</Text>
                            </View>

                        </View>

                        {financialEntries.length === 0 ? (
                            <View style={styles.emptyCard}>
                                <Text style={styles.emptyText}>No financial entries yet. Tap the button below to add your first entry.</Text>
                            </View>
                        ) : (
                            financialEntries.map((e, i) => (

                                <View key={i} style={styles.entryCard}>

                                    <Text style={styles.entryTitle}>
                                        {e.EntryType} - {e.Category}
                                    </Text>

                                    <Text>KES {e.Amount}</Text>
                                    <Text>{e.EntryDate}</Text>
                                    {e.Notes ? <Text style={styles.notesText}>📝 {e.Notes}</Text> : null}

                                </View>

                            ))
                        )}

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

                        {yields.length === 0 ? (
                            <View style={styles.emptyCard}>
                                <Text style={styles.emptyText}>No yield records yet. Tap the button below to record your first yield.</Text>
                            </View>
                        ) : (
                            yields.map((y, i) => {

                                const crop = crops.find(c => c.id === y.CropId);
                                const cropName = crop ? crop.code_value : y.CropId;

                                return (

                                    <View key={i} style={styles.entryCard}>

                                        <Text style={styles.entryTitle}>{cropName}</Text>

                                        <Text>{y.Quantity} kg</Text>

                                        <Text>{new Date(y.Date).toDateString()}</Text>

                                    </View>

                                );

                            })
                        )}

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

                {/* Financial Modal */}

                <Modal visible={financialModal} animationType="slide" transparent>

                    <View style={styles.modalContainer}>

                        <View style={styles.modalContent}>

                            <Text style={styles.modalTitle}>Add Financial Entry</Text>

                            <Text style={styles.modalLabel}>Entry Type</Text>
                            <Picker
                                selectedValue={entryType}
                                onValueChange={(value) => setEntryType(value)}
                                style={styles.picker}
                            >
                                <Picker.Item label="Expense" value="Expense" />
                                <Picker.Item label="Income" value="Income" />
                            </Picker>

                            <Text style={styles.modalLabel}>Category</Text>
                            <TextInput
                                placeholder="e.g., Seeds, Fertilizer, Equipment, Crop Sales"
                                value={category}
                                onChangeText={setCategory}
                                style={styles.modalInput}
                            />

                            <Text style={styles.modalLabel}>Amount (KES)</Text>
                            <TextInput
                                placeholder="Enter amount"
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                style={styles.modalInput}
                            />

                            <Text style={styles.modalLabel}>Date</Text>
                            <TextInput
                                placeholder="YYYY-MM-DD"
                                value={entryDate}
                                onChangeText={setEntryDate}
                                style={styles.modalInput}
                            />

                            <Text style={styles.modalLabel}>Notes (Optional)</Text>
                            <TextInput
                                placeholder="Additional notes"
                                value={notes}
                                onChangeText={setNotes}
                                style={styles.modalInput}
                                multiline
                                numberOfLines={3}
                            />

                            <Pressable
                                style={styles.modalButton}
                                onPress={submitFinancialEntry}
                            >
                                <Text style={styles.modalButtonText}>Submit</Text>
                            </Pressable>

                            <Pressable
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => {
                                    setFinancialModal(false);
                                    setEntryType("Expense");
                                    setCategory("");
                                    setAmount("");
                                    setEntryDate("");
                                    setNotes("");
                                }}
                            >
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </Pressable>

                        </View>

                    </View>

                </Modal>

                {/* Yield Modal */}

                <Modal visible={yieldModal} animationType="slide" transparent>

                    <View style={styles.modalContainer}>

                        <View style={styles.modalContent}>

                            <Text style={styles.modalTitle}>Record Yield</Text>

                            <Text style={styles.modalLabel}>Select Crop</Text>
                            <Picker
                                selectedValue={selectedCrop}
                                onValueChange={(value) => setSelectedCrop(value)}
                                style={styles.picker}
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

                            <Text style={styles.modalLabel}>Quantity (kg)</Text>
                            <TextInput
                                placeholder="Enter quantity in kilograms"
                                value={quantity}
                                onChangeText={setQuantity}
                                keyboardType="numeric"
                                style={styles.modalInput}
                            />

                            <Text style={styles.modalLabel}>Date</Text>
                            <TextInput
                                placeholder="YYYY-MM-DD"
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
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => {
                                    setYieldModal(false);
                                    setSelectedCrop(null);
                                    setQuantity("");
                                    setRecordDate("");
                                }}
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
        color: "#777",
        fontSize: 12,
        marginBottom: 4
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
        marginBottom: 4,
        fontSize: 16
    },

    notesText: {
        color: "#666",
        fontSize: 12,
        marginTop: 6,
        fontStyle: "italic"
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
        fontWeight: "bold",
        fontSize: 16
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

    emptyCard: {
        backgroundColor: "#f9f9f9",
        padding: 20,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 16
    },

    emptyText: {
        color: "#888",
        fontSize: 14,
        textAlign: "center"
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
        width: "100%",
        maxHeight: "90%"
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
        textAlign: "center",
        color: "#2a7a31"
    },

    modalLabel: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 6,
        color: "#333"
    },

    modalInput: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginBottom: 16,
        fontSize: 14
    },

    picker: {
        width: "100%",
        marginBottom: 16,
        backgroundColor: "#f9f9f9",
        borderRadius: 8
    },

    modalButton: {
        backgroundColor: "#2a7a31",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginBottom: 10
    },

    cancelButton: {
        backgroundColor: "#aaa"
    },

    modalButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16
    }

});