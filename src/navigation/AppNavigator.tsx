// AppNavigator.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./type"; 

/* SCREENS */
import RegisterScreen from "../screens/RegisterScreen";
import ChatConversationScreen from "../screens/ChatConversationScreen";
import ChatHistoryScreen from "../screens/ChatHistoryScreen";
import LoginScreen from "../screens/LoginScreen";
import DashboardScreen from "../screens/DashboardScreen";
import DiseaseScannerScreen from "../screens/DiseaseScannerScreen";
import CarbonEmissionAndSequestrationScreen from "../screens/CarbonEmissionAndSequestrationScreen";
import ChatHomeScreen from "../screens/ChatHomeScreen";
import ProfileFinanceYieldScreen from "../screens/ProfileFinanceYieldScreen";

const Stack = createNativeStackNavigator<RootStackParamList>(); // <-- add param list here

export default function AppNavigator() {
    return (
        <Stack.Navigator
            initialRouteName="register"
            screenOptions={{
                headerShown: false
            }}
        >
            <Stack.Screen name="register" component={RegisterScreen} />
            <Stack.Screen name="login" component={LoginScreen} />
            <Stack.Screen name="dashboard" component={DashboardScreen} />
            <Stack.Screen name="scan" component={DiseaseScannerScreen} />
            <Stack.Screen name="mwanedu" component={ChatHomeScreen} />
            <Stack.Screen name="chatconversation" component={ChatConversationScreen} />
            <Stack.Screen name="chathistory" component={ChatHistoryScreen} />
            <Stack.Screen name="carbon" component={CarbonEmissionAndSequestrationScreen} />
            <Stack.Screen name="profile" component={ProfileFinanceYieldScreen} />
        </Stack.Navigator>
    );
}