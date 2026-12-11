import {
  View,
  Text,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function WhatsAppScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ImageBackground
      source={require("../../assets/images/status-fundo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 85,
          },
        ]}
      >
        <View style={styles.header}>
          <Ionicons
            name="logo-whatsapp"
            size={85}
            color="#009B36"
          />

          <Text style={styles.titulo}>
            WhatsApp
          </Text>

          <Text style={styles.subtitulo}>
            Salve fotos e vídeos dos seus status.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            styles.card3D,
            pressed && styles.pressionado,
          ]}
          onPress={() => router.push("./fotos")}
        >
          <Ionicons
            name="images"
            size={48}
            color="#009B36"
          />

          <View style={styles.areaTexto}>
            <Text style={styles.cardTitulo}>
              Fotos
            </Text>

            <Text style={styles.descricao}>
              Visualizar e salvar fotos dos status
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            styles.card3D,
            pressed && styles.pressionado,
          ]}
          onPress={() => router.push("./videos")}
        >
          <Ionicons
            name="play-circle"
            size={48}
            color="#009B36"
          />

          <View style={styles.areaTexto}>
            <Text style={styles.cardTitulo}>
              Vídeos
            </Text>

            <Text style={styles.descricao}>
              Reproduzir e salvar vídeos dos status
            </Text>
          </View>
        </Pressable>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
  },

  header: {
    alignItems: "center",
    marginBottom: 28,
    backgroundColor: "transparent",
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 28,
    color: "#142B23",
    marginTop: 12,
    backgroundColor: "transparent",
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    marginTop: 5,
    backgroundColor: "transparent",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 120,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 20,
    gap: 16,
    borderRadius: 24,
  },

  card3D: {
    backgroundColor: "rgba(255,255,255,0.45)",

    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",

    borderTopWidth: 2,
    borderTopColor: "rgba(255,255,255,0.90)",

    borderLeftWidth: 2,
    borderLeftColor: "rgba(255,255,255,0.70)",

    borderRightWidth: 2,
    borderRightColor: "rgba(0,100,40,0.35)",

    borderBottomWidth: 4,
    borderBottomColor: "rgba(0,100,40,0.55)",

    shadowColor: "#174C38",
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowOpacity: 0.20,
    shadowRadius: 6,

    elevation: 4,
  },

  pressionado: {
    transform: [
      { scale: 0.98 },
      { translateY: 2 },
    ],
    elevation: 1,
    borderBottomColor: "rgba(0,100,40,0.25)",
  },

  areaTexto: {
    flex: 1,
    backgroundColor: "transparent",
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 19,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  descricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#405B50",
    lineHeight: 19,
    marginTop: 4,
    backgroundColor: "transparent",
  },
});