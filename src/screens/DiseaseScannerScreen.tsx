// src/screens/DiseaseScannerScreen.tsx
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
    View,
    Text,
    Image,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
} from "react-native";

import ScreenContainer from "../components/layout/ScreenContainer";
import { AuthService } from "../services/auth";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";

const API_BASE_URL = "http://192.168.100.30:5020";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "scan">;

export default function DiseaseScannerScreen() {
    const navigation = useNavigation<NavigationProp>();

    const farmerId = AuthService.getCurrentFarmerId() ?? 0; // fetch from auth

    const [crops, setCrops] = useState<any[]>([]);
    const [selectedCrop, setSelectedCrop] = useState<number | null>(null);
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [scanResult, setScanResult] = useState<any | null>(null);

    // Fetch crops
    useEffect(() => {
        fetch(`${API_BASE_URL}/crops`)
            .then((res) => res.json())
            .then((data) => setCrops(data.crops || []))
            .catch((err) => console.error("Failed to load crops:", err));
    }, []);

    // Image capture
    const takePhoto = async () => {
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
            setScanResult(null);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
            setScanResult(null);
        }
    };

    // Scan crop
    const scanCrop = async () => {
        if (!selectedCrop || !imageUri) return;

        setLoading(true);
        const formData = new FormData();

        formData.append("farmer_id", String(farmerId));
        formData.append("crop_type_id", String(selectedCrop));
        formData.append("image", {
            uri: imageUri,
            name: "scan.jpg",
            type: "image/jpeg",
        } as any);

        try {
            const response = await fetch(`${API_BASE_URL}/api/scans/`, {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            setScanResult(data);
        } catch (error) {
            console.error("Scan failed:", error);
        }

        setLoading(false);
    };

    return (
        <ScreenContainer
            headerTitle="Disease Scanner"
            headerSubtitle="AI-powered plant disease detection"
            activeTab="scan"
            onTabPress={(tab) => navigation.navigate(tab, { farmerId })}
        >
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* ------------------------------------------------ */}
                {/* Instructions Card */}
                {/* ------------------------------------------------ */}
                <View style={styles.instructionsCard}>
                    <Text style={styles.instructionsTitle}>How to Use the Scanner</Text>
                    <Text style={styles.instructionsSubtitle}>Photo Tips for Best Results:</Text>
                    <Text style={styles.instructionsText}>
                        • Upload photos of leaves, stems, or fruits to check for blight
                    </Text>
                    <Text style={styles.instructionsText}>
                        • Take clear, well-lit photos of leaf surfaces showing spots or lesions
                    </Text>
                    <Text style={styles.instructionsText}>
                        • Focus on affected areas; close-up shots work better than distant ones
                    </Text>
                    <Text style={styles.instructionsText}>
                        • Avoid blurry images or photos with poor lighting
                    </Text>
                </View>

                {/* ------------------------------------------------ */}
                {/* Crop Selection */}
                {/* ------------------------------------------------ */}
                <Text style={styles.sectionTitle}>Select Crop</Text>
                <View style={styles.cropContainer}>
                    {crops.map((crop) => (
                        <Pressable
                            key={crop.id}
                            style={[
                                styles.cropItem,
                                selectedCrop === crop.id && styles.cropSelected,
                            ]}
                            onPress={() => setSelectedCrop(crop.id)}
                        >
                            <Text
                                style={[
                                    styles.cropText,
                                    selectedCrop === crop.id && styles.cropTextSelected,
                                ]}
                            >
                                {crop.code_value}
                            </Text>
                        </Pressable>
                    ))}
                </View>

                {/* ------------------------------------------------ */}
                {/* Image Buttons */}
                {/* ------------------------------------------------ */}
                <View style={styles.buttonRow}>
                    <Pressable style={styles.actionButton} onPress={takePhoto}>
                        <Text style={styles.buttonIcon}>📷</Text>
                        <Text style={styles.buttonText}>Take Photo</Text>
                    </Pressable>

                    <Pressable style={styles.actionButton} onPress={pickImage}>
                        <Text style={styles.buttonIcon}>🖼</Text>
                        <Text style={styles.buttonText}>Upload</Text>
                    </Pressable>
                </View>

                {/* Image Preview */}
                {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

                {/* Scan Button */}
                <Pressable
                    style={[styles.scanButton, (!selectedCrop || !imageUri) && styles.scanDisabled]}
                    onPress={scanCrop}
                    disabled={!selectedCrop || !imageUri}
                >
                    <Text style={styles.scanText}>🔍 Scan Crop</Text>
                </Pressable>

                {/* Loading */}
                {loading && (
                    <View style={styles.loading}>
                        <ActivityIndicator size="large" color="#2a7a31" />
                        <Text style={styles.loadingText}>Scanning crop...</Text>
                    </View>
                )}

                {/* Scan Result */}
                {scanResult && (
                    <View style={styles.resultCard}>
                        <Text style={styles.disease}>🦠 {scanResult.disease_name}</Text>
                        <Text style={styles.confidence}>
                            Confidence: {(scanResult.confidence_score * 100).toFixed(0)}%
                        </Text>
                        <Text style={styles.description}>{scanResult.description}</Text>

                        <Text style={styles.sectionTitle}>Chemical Treatments</Text>
                        {scanResult.chemical_treatments.map((t: string, i: number) => (
                            <Text key={i} style={styles.listItem}>
                                • {t}
                            </Text>
                        ))}

                        <Text style={styles.sectionTitle}>Organic Treatments</Text>
                        {scanResult.organic_treatments.map((t: string, i: number) => (
                            <Text key={i} style={styles.listItem}>
                                • {t}
                            </Text>
                        ))}

                        <Text style={styles.sectionTitle}>Prevention Measures</Text>
                        {scanResult.prevention_measures.map((t: string, i: number) => (
                            <Text key={i} style={styles.listItem}>
                                • {t}
                            </Text>
                        ))}
                    </View>
                )}
            </ScrollView>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    instructionsCard: {
        backgroundColor: "#dff5e1",
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    instructionsTitle: {
        fontWeight: "700",
        fontSize: 16,
        marginBottom: 4,
        color: "#374151",
    },
    instructionsSubtitle: {
        fontWeight: "600",
        fontSize: 14,
        marginBottom: 8,
        color: "#374151",
    },
    instructionsText: {
        fontSize: 13,
        marginBottom: 2,
        color: "#374151",
    },
    sectionTitle: {
        fontWeight: "700",
        marginTop: 18,
        marginBottom: 8,
        fontSize: 16,
    },
    cropContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    cropItem: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#ccc",
    },
    cropSelected: {
        backgroundColor: "#2a7a31",
        borderColor: "#2a7a31",
    },
    cropText: {
        color: "#333",
    },
    cropTextSelected: {
        color: "#fff",
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 20,
    },
    actionButton: {
        flex: 1,
        backgroundColor: "#2a7a31",
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonIcon: {
        fontSize: 20,
    },
    buttonText: {
        color: "#fff",
        marginTop: 4,
    },
    preview: {
        width: "100%",
        height: 260,
        marginTop: 20,
        borderRadius: 12,
    },
    scanButton: {
        backgroundColor: "#2a7a31",
        padding: 16,
        borderRadius: 10,
        marginTop: 20,
    },
    scanDisabled: {
        opacity: 0.4,
    },
    scanText: {
        textAlign: "center",
        color: "#fff",
        fontWeight: "600",
    },
    loading: {
        alignItems: "center",
        marginTop: 20,
    },
    loadingText: {
        marginTop: 10,
    },
    resultCard: {
        backgroundColor: "#fff",
        padding: 18,
        marginTop: 24,
        borderRadius: 12,
        elevation: 2,
    },
    disease: {
        fontSize: 20,
        fontWeight: "700",
    },
    confidence: {
        marginTop: 6,
        fontWeight: "600",
    },
    description: {
        marginTop: 10,
    },
    listItem: {
        marginTop: 4,
    },
});