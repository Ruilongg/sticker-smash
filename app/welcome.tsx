import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";

export default function Welcome() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to the App!</Text>

      <Pressable style={styles.btn} onPress={() => router.push("/calendar")}>
        <Text style={styles.btnText}>GO TO TODO PAGE</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 16 },
  btn: { backgroundColor: "#1e90ff", paddingVertical: 12, paddingHorizontal: 18, borderRadius: 8 },
  btnText: { color: "white", fontWeight: "600" },
});