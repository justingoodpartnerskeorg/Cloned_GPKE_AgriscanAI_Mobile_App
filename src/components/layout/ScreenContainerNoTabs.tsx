import { ReactNode } from "react";
import { SafeAreaView, ScrollView, StyleSheet, StyleProp, ViewStyle } from "react-native";
import AppHeader from "./AppHeader";

type ScreenContainerNoTabsProps = {
    headerTitle: string;
    headerSubtitle: string;
    children: ReactNode;
    contentContainerStyle?: StyleProp<ViewStyle>;
};

export default function ScreenContainerNoTabs({
                                                  headerTitle,
                                                  headerSubtitle,
                                                  children,
                                                  contentContainerStyle,
                                              }: ScreenContainerNoTabsProps) {
    return (
        <SafeAreaView style={styles.container}>
            <AppHeader title={headerTitle} subtitle={headerSubtitle} />
            <ScrollView
                style={styles.contentScroll}
                contentContainerStyle={contentContainerStyle}
            >
                {children}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f3f3f5",
    },
    contentScroll: {
        flex: 1,
    },
});