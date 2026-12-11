import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

type Props = {
  visivel: boolean;
  titulo?: string;
  mensagem: string;
  tipo?: "sucesso" | "erro" | "aviso" | "confirmacao";
  aoFechar: () => void;
  aoConfirmar?: () => void;
};

export default function Alerta({
  visivel,
  titulo = "StatusDownload",
  mensagem,
  tipo = "sucesso",
  aoFechar,
  aoConfirmar,
}: Props) {
  const cor =
    tipo === "erro" || tipo === "confirmacao"
      ? "#C62828"
      : tipo === "aviso"
        ? "#D97706"
        : "#008C32";

  const icone =
    tipo === "erro"
      ? "close-circle-outline"
      : tipo === "aviso"
        ? "alert-circle-outline"
        : tipo === "confirmacao"
          ? "trash-outline"
          : "checkmark-circle-outline";

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={aoFechar}
    >
      <View style={styles.fundo}>
        <View style={styles.card}>
          <View
            style={[
              styles.areaIcone,
              { backgroundColor: `${cor}15` },
            ]}
          >
            <Ionicons
              name={icone}
              size={52}
              color={cor}
            />
          </View>

          <Text style={styles.titulo}>
            {titulo}
          </Text>

          <Text style={styles.mensagem}>
            {mensagem}
          </Text>

          <View style={styles.acoes}>
            {aoConfirmar && (
              <Pressable
                style={styles.cancelar}
                onPress={aoFechar}
              >
                <Text style={styles.cancelarTexto}>
                  Cancelar
                </Text>
              </Pressable>
            )}

            <Pressable
              style={[
                styles.botao,
                { backgroundColor: cor },
              ]}
              onPress={() => {
                aoFechar();
                aoConfirmar?.();
              }}
            >
              <Text style={styles.botaoTexto}>
                {aoConfirmar ? "Confirmar" : "OK"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },

  card: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "rgba(245,255,248,0.96)",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    paddingHorizontal: 22,
    paddingVertical: 24,
    alignItems: "center",
    overflow: "hidden",
  },

  areaIcone: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 20,
    color: "#142B23",
    textAlign: "center",
    backgroundColor: "transparent",
  },

  mensagem: {
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    color: "#405B50",
    textAlign: "center",
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 24,
    backgroundColor: "transparent",
  },

  acoes: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },

  botao: {
    flex: 1,
    minHeight: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
    backgroundColor: "transparent",
  },

  cancelar: {
    flex: 1,
    minHeight: 48,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    backgroundColor: "rgba(255,255,255,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelarTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: "#405B50",
    backgroundColor: "transparent",
  },
});