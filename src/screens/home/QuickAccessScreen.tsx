import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

const ACTIONS = [
  { id: "blacklist", title: "Lista Negra", icon: "ban-outline", desc: "Agregar o ver números bloqueados" },
  { id: "whitelist", title: "Lista Blanca", icon: "checkmark-circle-outline", desc: "Contactos permitidos" },
  { id: "reports", title: "Reportes", icon: "document-text-outline", desc: "Ver actividad y reportes" },
  { id: "scan-link", title: "Escanear enlace", icon: "link-outline", desc: "Analizar URL antes de abrir" },
  { id: "settings", title: "Ajustes rápido", icon: "settings-outline", desc: "Permisos y notificaciones" },
];

export default function QuickAccessScreen() {
  const router = useRouter();

  const handleAction = (id: string) => {
    switch (id) {
      case "blacklist":
        router.push("/profile?tab=blacklist");
        return;
      case "whitelist":
        router.push("/profile?tab=whitelist");
        return;
      case "reports":
        router.push("/explore");
        return;
      case "scan-link":
        router.push("/scan");
        return;
      case "settings":
        router.push("/settings");
        return;
      default:
        return;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Acceso Rápido</Text>
      <FlatList
        data={ACTIONS}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingVertical: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => handleAction(item.id)} activeOpacity={0.8}>
            <View style={styles.iconWrap}>
              <Ionicons name={item.icon as any} size={26} color="#064E3B" />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>
        )}
      />
      <View style={{ height: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 16 },
  title: { fontSize: 20, fontWeight: "700", color: "#0f172a", marginBottom: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#ecfeff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  cardSubtitle: { fontSize: 13, color: "#64748b", marginTop: 2 },
});