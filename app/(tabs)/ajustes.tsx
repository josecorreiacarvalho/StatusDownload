import { useState, useCallback } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import Constants from "expo-constants";

import Alerta from "../../components/Alerta";

import { obterPastaStatus, solicitarAcessoStatus } from "../../lib/status";

import * as FileSystem from "expo-file-system/legacy";

type DadosAlerta = {
  titulo: string;
  mensagem: string;
  tipo: "sucesso" | "erro" | "aviso";
  aoConfirmar?: () => void;
};

export default function Ajustes() {
  const insets = useSafeAreaInsets();

  const [acesso, setAcesso] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const [alerta, setAlerta] = useState<DadosAlerta | null>(null);

  const verificarAcesso = useCallback(async () => {
    try {
      const pasta = await obterPastaStatus();

      if (!pasta) {
        setAcesso(false);
        return;
      }

      await FileSystem.StorageAccessFramework.readDirectoryAsync(pasta);

      setAcesso(true);
    } catch {
      setAcesso(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void verificarAcesso();
    }, [verificarAcesso]),
  );

  async function concederAcesso() {
    if (carregando) return;

    setCarregando(true);

    try {
      const concedido = await solicitarAcessoStatus();

      if (concedido) {
        await verificarAcesso();
      }
    } catch {
      setAlerta({
        titulo: "Acesso ao armazenamento",
        mensagem: "Não foi possível acessar a pasta selecionada.",
        tipo: "erro",
      });
    } finally {
      setCarregando(false);
    }
  }

  function selecionarPasta() {
    setAlerta({
      titulo: "Pasta do WhatsApp",
      mensagem:
        "Selecione a pasta .Statuses localizada em Android/media/com.whatsapp/WhatsApp/Media.",
      tipo: "aviso",
      aoConfirmar: () => void concederAcesso(),
    });
  }

  return (
    <ImageBackground
      source={require("../../assets/images/status-fundo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView
        style={{
          flex: 1,
          marginBottom: insets.bottom + 0,
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            paddingBottom: 0,
          },
        ]}
      >
        <View style={styles.header}>
          <Ionicons
            name="settings-outline"
            size={48}
            color="#008C32"
            style={styles.icone}
          />

          <Text style={styles.titulo}>Ajustes</Text>

          <Text style={styles.subtitulo}>Configurações do aplicativo</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.linha}>
            <Ionicons
              name="shield-checkmark-outline"
              size={30}
              color="#008C32"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>Permissões</Text>
          </View>

          <Text style={styles.descricao}>
            Acesso às fotos e aos vídeos dos status do WhatsApp.
          </Text>

          <Pressable
            style={styles.permissao}
            onPress={selecionarPasta}
            disabled={carregando}
          >
            <Ionicons
              name="folder-open-outline"
              size={24}
              color="#008C32"
              style={styles.icone}
            />

            <Text style={styles.permissaoTexto}>
              {acesso ? "Acesso concedido" : "Acesso ao armazenamento"}
            </Text>

            {carregando ? (
              <ActivityIndicator size="small" color="#008C32" />
            ) : (
              <Ionicons
                name={acesso ? "checkmark-circle" : "chevron-forward"}
                size={23}
                color="#008C32"
                style={styles.icone}
              />
            )}
          </Pressable>
        </View>

        <View style={styles.cardApp}>
          <Image
            source={require("../../assets/images/status-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={[styles.subtitulo, { transform: [{ translateY: 4 }] }]}>
            Salve seus status favoritos
          </Text>

          <Text style={styles.versao}>
            Versão {Constants.expoConfig?.version ?? "1.0.0"}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.linha}>
            <Ionicons
              name="code-slash-outline"
              size={28}
              color="#008C32"
              style={styles.icone}
            />

            <Text style={styles.cardTitulo}>Desenvolvimento</Text>
          </View>

          <View style={styles.desenvolvedor}>
            <Image
              source={require("../../assets/images/foto-jose.png")}
              style={styles.foto}
              resizeMode="cover"
            />

            <View style={styles.dados}>
              <Text style={styles.nome}>José Correia Carvalho</Text>

              <Text style={styles.cargo}>Desenvolvedor</Text>

              <Image
                source={require("../../assets/images/rubrica-dark.png")}
                style={styles.rubrica}
                resizeMode="contain"
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <Alerta
        visivel={alerta !== null}
        titulo={alerta?.titulo}
        mensagem={alerta?.mensagem ?? ""}
        tipo={alerta?.tipo ?? "aviso"}
        aoFechar={() => setAlerta(null)}
        aoConfirmar={alerta?.aoConfirmar}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "transparent",
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
  },

  header: {
    alignItems: "center",
    marginBottom: 24,
    backgroundColor: "transparent",
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 30,
    color: "#142B23",
    marginTop: 6,
    backgroundColor: "transparent",
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    backgroundColor: "transparent",
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 22,
    padding: 18,
    marginBottom: 9,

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
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },

  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "transparent",
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  descricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#405B50",
    marginTop: 10,
    lineHeight: 20,
    backgroundColor: "transparent",
  },

  permissao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    backgroundColor: "rgba(0,140,50,0.08)",
    padding: 12,
    borderRadius: 14,

    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.25)",

    borderTopWidth: 2,
    borderTopColor: "rgba(255,255,255,0.80)",

    borderBottomWidth: 3,
    borderBottomColor: "rgba(0,100,40,0.40)",
  },
  permissaoTexto: {
    flex: 1,
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: "#008C32",
    backgroundColor: "transparent",
  },

  cardApp: {
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 22,
    alignItems: "center",
    padding: 14,
    marginBottom: 9,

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
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },

  logo: {
    width: 230,
    height: 100,
    transform: [{ translateY: 7 }],
    backgroundColor: "transparent",
  },

  nomeApp: {
    fontFamily: "Poppins_700Bold",
    fontSize: 20,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  versao: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: "#008C32",
    marginTop: 8,
    backgroundColor: "transparent",
  },

  desenvolvedor: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 18,
    backgroundColor: "transparent",
  },

  foto: {
    width: 85,
    height: 85,
    borderRadius: 14,
    backgroundColor: "transparent",
  },

  dados: {
    flex: 1,
    backgroundColor: "transparent",
  },

  nome: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  cargo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#405B50",
    backgroundColor: "transparent",
  },

  rubrica: {
    width: 130,
    height: 45,
    marginTop: 5,
    backgroundColor: "transparent",
    tintColor: "#000000",
  },

  icone: {
    backgroundColor: "transparent",
  },
});
