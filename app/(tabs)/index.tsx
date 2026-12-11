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

          <Text style={styles.titulo}>
            Status<Text style={styles.verde}>Download</Text>
          </Text>

          <Text style={styles.subtitulo}>
            Baixe fotos e vídeos dos seus{"\n"}
            status com facilidade.
          </Text>
        </View>

        <View style={styles.linha}>
          <Pressable
            style={styles.cardPrincipal}
            onPress={() => router.push("./fotos")}
          >
            <Ionicons
              name="images"
              size={48}
              color="#009B36"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>
              Status{"\n"}Fotos
            </Text>
          </Pressable>

          <Pressable
            style={styles.cardPrincipal}
            onPress={() => router.push("./videos")}
          >
            <Ionicons
              name="play-circle"
              size={52}
              color="#009B36"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>
              Status{"\n"}Vídeos
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.cardHorizontal}
          onPress={() => router.push("./salvos")}
        >
          <Ionicons
            name="folder-open"
            size={34}
            color="#009B36"
            style={styles.icone}
          />

          <Text style={styles.cardTexto}>
            Arquivos salvos
          </Text>

          <Ionicons
            name="chevron-forward"
            size={24}
            color="#284B38"
            style={styles.icone}
          />
        </Pressable>

        <Pressable
          style={styles.cardHorizontal}
          onPress={() => router.push("./ajustes")}
        >
          <Ionicons
            name="settings"
            size={34}
            color="#009B36"
            style={styles.icone}
          />

          <Text style={styles.cardTexto}>
            Ajustes
          </Text>

          <Ionicons
            name="chevron-forward"
            size={24}
            color="#284B38"
            style={styles.icone}
          />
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
    width: 155,
    height: 155,
    borderRadius: 30,
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 28,
    color: "#142B23",
    textAlign: "center",
    letterSpacing: -1.2,
    backgroundColor: "transparent",
  },

  verde: {
    color: "#009B36",
    backgroundColor: "transparent",
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    marginTop: 5,
    lineHeight: 21,
    backgroundColor: "transparent",
  },

  linha: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 20,
    backgroundColor: "transparent",
  },

  cardPrincipal: {
    flex: 1,
    minHeight: 180,
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    overflow: "hidden",
    elevation: 0,
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    textAlign: "center",
    marginTop: 10,
    backgroundColor: "transparent",
  },

  cardHorizontal: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    minHeight: 100,
    paddingHorizontal: 18,
    marginBottom: 20,
    gap: 14,
    overflow: "hidden",
    elevation: 0,
  },

  cardTexto: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  icone: {
    backgroundColor: "transparent",
  },
});