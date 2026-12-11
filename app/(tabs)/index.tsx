import {
  View,
  Text,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Inicio() {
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
          <Image
            source={require("../../assets/images/status-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.subtitulo}>
            Salve seus conteúdos favoritos
          </Text>
        </View>

        <View style={styles.linha}>
          <Pressable
            style={({ pressed }) => [
              styles.cardPrincipal,
              styles.card3D,
              pressed && styles.pressionado,
            ]}
            onPress={() => router.push("./whatsapp")}
          >
            <Ionicons
              name="logo-whatsapp"
              size={58}
              color="#009B36"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>
              WhatsApp
            </Text>

            <Text style={styles.cardDescricao}>
              Fotos e vídeos{"\n"}dos status
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.cardPrincipal,
              styles.card3D,
              pressed && styles.pressionado,
            ]}
            onPress={() => router.push("./tiktok")}
          >
            <Ionicons
              name="logo-tiktok"
              size={58}
              color="#171717"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>
              TikTok
            </Text>

            <Text style={styles.cardDescricao}>
              Download{"\n"}de vídeos
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.cardHorizontal,
            styles.card3D,
            pressed && styles.pressionado,
          ]}
          onPress={() => router.push("./salvos")}
        >
          <Ionicons
            name="folder-open"
            size={36}
            color="#009B36"
            style={styles.icone}
          />

          <View style={styles.areaTexto}>
            <Text style={styles.cardTexto}>
              Salvos
            </Text>

            <Text style={styles.descricaoHorizontal}>
              Suas fotos e vídeos baixados
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.cardHorizontal,
            styles.card3D,
            pressed && styles.pressionado,
          ]}
          onPress={() => router.push("./ajustes")}
        >
          <Ionicons
            name="settings"
            size={36}
            color="#009B36"
            style={styles.icone}
          />

          <View style={styles.areaTexto}>
            <Text style={styles.cardTexto}>
              Ajustes
            </Text>

            <Text style={styles.descricaoHorizontal}>
              Configurações do aplicativo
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

  logo: {
    width: "100%",
    maxWidth: 300,
    height: 160,
    backgroundColor: "transparent",
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
    backgroundColor: "transparent",
  },

  linha: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 20,
    backgroundColor: "transparent",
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

  cardPrincipal: {
    flex: 1,
    minHeight: 180,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    textAlign: "center",
    marginTop: 8,
    backgroundColor: "transparent",
  },

  cardDescricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#405B50",
    textAlign: "center",
    lineHeight: 17,
    marginTop: 4,
    backgroundColor: "transparent",
  },

  cardHorizontal: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 22,
    minHeight: 100,
    paddingHorizontal: 18,
    marginBottom: 20,
    gap: 14,
  },

  areaTexto: {
    flex: 1,
    backgroundColor: "transparent",
  },

  cardTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  descricaoHorizontal: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#405B50",
    marginTop: 3,
    backgroundColor: "transparent",
  },

  icone: {
    backgroundColor: "transparent",
  },
});