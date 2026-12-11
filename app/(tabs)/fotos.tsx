import { useState, useCallback } from "react";

import {
  View,
  Text,
  Image,
  ImageBackground,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  ActivityIndicator,
} from "react-native";

import Alerta from "../../components/Alerta";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";

import {
  listarStatus,
  salvarStatus,
  obterPastaStatus,
  type ArquivoStatus,
} from "../../lib/status";

export default function Fotos() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [fotos, setFotos] = useState<ArquivoStatus[]>([]);
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [visualizar, setVisualizar] = useState<ArquivoStatus | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [acesso, setAcesso] = useState(false);
  const [erro, setErro] = useState(false);
  const [alerta, setAlerta] = useState<{
    mensagem: string;
    tipo: "sucesso" | "erro";
  } | null>(null);

  const carregarFotos = useCallback(async () => {
    setCarregando(true);
    setErro(false);

    try {
      const pasta = await obterPastaStatus();

      if (!pasta) {
        setAcesso(false);
        setFotos([]);
        setSelecionadas([]);
        return;
      }

      const arquivos = await listarStatus();

      setAcesso(true);
      setFotos(
        arquivos.filter((arquivo) => arquivo.tipo === "foto")
      );
      setSelecionadas([]);
    } catch {
      setAcesso(false);
      setErro(true);
      setFotos([]);
      setSelecionadas([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void carregarFotos();
    }, [carregarFotos])
  );

  function selecionar(id: string) {
    setSelecionadas((anteriores) =>
      anteriores.includes(id)
        ? anteriores.filter((item) => item !== id)
        : [...anteriores, id]
    );
  }

  function selecionarTodas() {
    if (selecionadas.length === fotos.length) {
      setSelecionadas([]);
    } else {
      setSelecionadas(fotos.map((foto) => foto.id));
    }
  }

  async function salvarFotos(arquivos: ArquivoStatus[]) {
    if (salvando || arquivos.length === 0) return;

    setSalvando(true);

    let concluidas = 0;

    try {
      for (const arquivo of arquivos) {
        await salvarStatus(arquivo);
        concluidas++;
      }

      setSelecionadas([]);

      setAlerta({
        tipo: "sucesso",
        mensagem: concluidas === 1
          ? "Foto salva com sucesso!"
          : `${concluidas} fotos salvas com sucesso!`,
      });
    } catch {
      setAlerta({
        tipo: "erro",
        mensagem: `Não foi possível concluir o salvamento. ${concluidas} foto(s) salva(s).`,
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ImageBackground
      source={require("../../assets/images/status-fundo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            marginBottom: insets.bottom + 71,
          },
        ]}
      >
        <View style={styles.header}>
          <Ionicons
            name="images-outline"
            size={48}
            color="#008C32"
          />

          <Text style={styles.titulo}>Fotos</Text>

          <Text style={styles.subtitulo}>
            Fotos dos status do WhatsApp
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.atualizar, pressed && styles.pressionado]}
          onPress={() => void carregarFotos()}
          disabled={carregando || salvando}
        >
          <Ionicons
            name="refresh-outline"
            size={22}
            color="#008C32"
          />

          <Text style={styles.atualizarTexto}>
            Atualizar fotos
          </Text>
        </Pressable>

        {carregando ? (
          <View style={styles.vazio}>
            <ActivityIndicator
              size="large"
              color="#008C32"
            />

            <Text style={styles.vazioTexto}>
              Carregando fotos...
            </Text>
          </View>
        ) : !acesso ? (
          <View style={styles.vazio}>
            <Ionicons
              name="folder-open-outline"
              size={64}
              color="#779D85"
            />

            <Text style={styles.vazioTitulo}>
              {erro
                ? "Não foi possível acessar a pasta"
                : "Acesso necessário"}
            </Text>

            <Text style={styles.vazioTexto}>
              Autorize o acesso à pasta dos status
              do WhatsApp nos Ajustes.
            </Text>

            <Pressable
              style={styles.botaoAcesso}
              onPress={() => router.push("./ajustes")}
            >
              <Ionicons
                name="settings-outline"
                size={21}
                color="#FFFFFF"
              />

              <Text style={styles.botaoTexto}>
                Abrir Ajustes
              </Text>
            </Pressable>
          </View>
        ) : fotos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons
              name="images-outline"
              size={64}
              color="#779D85"
            />

            <Text style={styles.vazioTitulo}>
              Nenhuma foto encontrada
            </Text>

            <Text style={styles.vazioTexto}>
              Visualize os status no WhatsApp e
              atualize a lista.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.acoes}>
              <Pressable
                style={styles.selecionarTodas}
                onPress={selecionarTodas}
                disabled={salvando}
              >
                <Ionicons
                  name={
                    selecionadas.length === fotos.length
                      ? "checkbox"
                      : "square-outline"
                  }
                  size={23}
                  color="#008C32"
                />

                <Text style={styles.acaoTexto}>
                  {selecionadas.length === fotos.length
                    ? "Desmarcar todas"
                    : "Selecionar todas"}
                </Text>
              </Pressable>

              <Text style={styles.quantidade}>
                {fotos.length} fotos
              </Text>
            </View>

            <FlatList
              data={fotos}
              keyExtractor={(item) => item.id}
              numColumns={3}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.linhaFotos}
              contentContainerStyle={styles.lista}
              renderItem={({ item }) => {
                const marcada = selecionadas.includes(item.id);

                return (
                  <View
                    style={[
                      styles.cardFoto,
                      marcada && styles.cardSelecionado,
                    ]}
                  >
                    <Pressable
                      style={styles.areaFoto}
                      onPress={() => setVisualizar(item)}
                      onLongPress={() => selecionar(item.id)}
                    >
                      <Image
                        source={{ uri: item.uri }}
                        style={styles.miniatura}
                        resizeMode="cover"
                      />
                    </Pressable>

                    <Pressable
                      style={styles.check}
                      onPress={() => selecionar(item.id)}
                      disabled={salvando}
                    >
                      <Ionicons
                        name={
                          marcada
                            ? "checkmark-circle"
                            : "ellipse-outline"
                        }
                        size={26}
                        color={
                          marcada ? "#008C32" : "#FFFFFF"
                        }
                      />
                    </Pressable>

                    <Pressable
                      style={styles.download}
                      onPress={() => void salvarFotos([item])}
                      disabled={salvando}
                    >
                      <Ionicons
                        name="download-outline"
                        size={21}
                        color="#FFFFFF"
                      />
                    </Pressable>
                  </View>
                );
              }}
            />

            {selecionadas.length > 0 && (
              <Pressable
                style={styles.salvarSelecionadas}
                disabled={salvando}
                onPress={() =>
                  void salvarFotos(
                    fotos.filter((foto) =>
                      selecionadas.includes(foto.id)
                    )
                  )
                }
              >
                {salvando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name="download-outline"
                    size={24}
                    color="#FFFFFF"
                  />
                )}

                <Text style={styles.botaoTexto}>
                  {salvando
                    ? "Salvando..."
                    : `Salvar selecionadas (${selecionadas.length})`}
                </Text>
              </Pressable>
            )}
          </>
        )}
      </View>

      <Modal
        visible={visualizar !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setVisualizar(null)}
      >
        <View
          style={[
            styles.modal,
            {
              paddingTop: insets.top + 15,
              paddingBottom: insets.bottom + 15,
            },
          ]}
        >
          <Pressable
            style={styles.fechar}
            onPress={() => setVisualizar(null)}
          >
            <Ionicons
              name="close"
              size={30}
              color="#142B23"
            />
          </Pressable>

          {visualizar && (
            <>
              <Image
                source={{ uri: visualizar.uri }}
                style={styles.fotoAmpliada}
                resizeMode="contain"
              />

              <Pressable
                style={styles.salvarModal}
                disabled={salvando}
                onPress={() => void salvarFotos([visualizar])}
              >
                {salvando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name="download-outline"
                    size={24}
                    color="#FFFFFF"
                  />
                )}

                <Text style={styles.botaoTexto}>
                  {salvando ? "Salvando..." : "Salvar foto"}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </Modal>

      <Alerta
        visivel={alerta !== null}
        mensagem={alerta?.mensagem ?? ""}
        tipo={alerta?.tipo ?? "sucesso"}
        aoFechar={() => setAlerta(null)}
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
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
  },

  header: {
    alignItems: "center",
    marginBottom: 24,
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

  atualizar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 18,
    minHeight: 52,
    gap: 10,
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
    shadowOffset: { width: 2, height: 5 },
    shadowOpacity: 0.20,
    shadowRadius: 6,
    elevation: 4,
    overflow: "hidden",
  },

  pressionado: {
    transform: [{ scale: 0.98 }, { translateY: 2 }],
    elevation: 1,
  },

  atualizarTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#008C32",
    backgroundColor: "transparent",
  },

  vazio: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  vazioTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    marginTop: 16,
    textAlign: "center",
    backgroundColor: "transparent",
  },

  vazioTexto: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22,
    backgroundColor: "transparent",
  },

  botaoAcesso: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#008C32",
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingVertical: 13,
    marginTop: 20,
    gap: 9,
  },

  botaoTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: "#FFFFFF",
    backgroundColor: "transparent",
  },

  acoes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 12,
  },

  selecionarTodas: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  acaoTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: "#142B23",
  },

  quantidade: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: "#405B50",
  },

  lista: {
    paddingBottom: 4,
  },

  linhaFotos: {
    gap: 9,
    marginBottom: 9,
  },

  cardFoto: {
    width: "31.5%",
    aspectRatio: 0.85,
    borderRadius: 16,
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
    shadowOffset: { width: 2, height: 5 },
    shadowOpacity: 0.20,
    shadowRadius: 6,
    elevation: 4,
    backgroundColor: "rgba(255,255,255,0.45)",
    overflow: "hidden",
  },

  cardSelecionado: {
    borderWidth: 2,
    borderColor: "#008C32",
    borderTopColor: "#008C32",
    borderLeftColor: "#008C32",
    borderRightColor: "#008C32",
    borderBottomColor: "#008C32",
  },

  areaFoto: {
    flex: 1,
  },

  miniatura: {
    width: "100%",
    height: "100%",
  },

  check: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 2,
  },

  download: {
    position: "absolute",
    bottom: 7,
    right: 7,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,140,50,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },

  salvarSelecionadas: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#008C32",
    borderRadius: 18,
    minHeight: 52,
    marginTop: 8,
    marginBottom: 5,
    gap: 10,
  },

  modal: {
    flex: 1,
    backgroundColor: "rgba(245,255,248,0.98)",
    paddingHorizontal: 16,
  },

  fechar: {
    alignSelf: "flex-end",
    padding: 8,
    borderRadius: 22,
    backgroundColor: "rgba(0,140,50,0.10)",
  },

  fotoAmpliada: {
    flex: 1,
    width: "100%",
    marginVertical: 12,
  },

  salvarModal: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#008C32",
    borderRadius: 18,
    minHeight: 52,
    gap: 10,
  },
});