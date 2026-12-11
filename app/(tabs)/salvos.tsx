import { useState, useCallback, useEffect } from "react";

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
  useWindowDimensions,
} from "react-native";

import Alerta from "../../components/Alerta";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { useVideoPlayer, VideoView } from "expo-video";
import * as VideoThumbnails from "expo-video-thumbnails";
import * as Sharing from "expo-sharing";

import {
  listarSalvos,
  excluirSalvo,
  type ArquivoStatus,
} from "../../lib/status";

function MiniaturaVideo({ uri }: { uri: string }) {
  const [miniatura, setMiniatura] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    setMiniatura(null);

    async function gerar() {
      try {
        const resultado = await VideoThumbnails.getThumbnailAsync(uri, {
          time: 0,
          quality: 0.6,
        });

        if (ativo) {
          setMiniatura(resultado.uri);
        }
      } catch {
        if (ativo) {
          setMiniatura(null);
        }
      }
    }

    void gerar();

    return () => {
      ativo = false;
    };
  }, [uri]);

  return (
    <View style={styles.areaMiniatura}>
      {miniatura ? (
        <Image
          source={{ uri: miniatura }}
          style={styles.miniatura}
          resizeMode="cover"
        />
      ) : (
        <Ionicons name="videocam-outline" size={38} color="#779D85" />
      )}

      <View style={styles.play}>
        <Ionicons name="play" size={25} color="#FFFFFF" />
      </View>
    </View>
  );
}

function Reprodutor({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (player) => {
    player.loop = false;
    player.play();
  });

  return (
    <VideoView
      player={player}
      style={styles.visualizacao}
      nativeControls
      contentFit="contain"
    />
  );
}

export default function Salvos() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

const alturaCard = ((width - 32) * 0.315) / 0.85;
const alturaLinha = alturaCard + 9;

  const [arquivos, setArquivos] = useState<ArquivoStatus[]>([]);
  const [visualizar, setVisualizar] = useState<ArquivoStatus | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState(false);
  const [alerta, setAlerta] = useState<{
    titulo?: string;
    mensagem: string;
    tipo: "erro" | "aviso" | "confirmacao";
    aoConfirmar?: () => void;
  } | null>(null);

  const totalFotos = arquivos.filter(
    (arquivo) => arquivo.tipo === "foto",
  ).length;

  const totalVideos = arquivos.filter(
    (arquivo) => arquivo.tipo === "video",
  ).length;

  const carregarArquivos = useCallback(async () => {
    setCarregando(true);
    setErro(false);

    try {
      const resultado = await listarSalvos();

      setArquivos(resultado);
    } catch {
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void carregarArquivos();

      return () => {
        setVisualizar(null);
        setAlerta(null);
      };
    }, [carregarArquivos]),
  );

  async function compartilhar(arquivo: ArquivoStatus) {
    if (ocupado) return;

    setOcupado(true);

    try {
      const disponivel = await Sharing.isAvailableAsync();

      if (!disponivel) {
        setAlerta({
          tipo: "aviso",
          mensagem: "Compartilhamento indisponível.",
        });

        return;
      }

      await Sharing.shareAsync(arquivo.uri, {
        dialogTitle: "Compartilhar status",
      });
    } catch {
      setAlerta({
        tipo: "erro",
        mensagem: "Não foi possível compartilhar o arquivo.",
      });
    } finally {
      setOcupado(false);
    }
  }

  async function apagarArquivo(arquivo: ArquivoStatus) {
    if (ocupado) return;

    setOcupado(true);

    try {
      await excluirSalvo(arquivo.uri);

      setVisualizar(null);

      setArquivos((anteriores) =>
        anteriores.filter((item) => item.id !== arquivo.id),
      );
    } catch {
      setAlerta({
        tipo: "erro",
        mensagem: "Não foi possível excluir o arquivo.",
      });
    } finally {
      setOcupado(false);
    }
  }

  function confirmarExclusao(arquivo: ArquivoStatus) {
    const tipo = arquivo.tipo === "foto" ? "esta foto" : "este vídeo";

    setAlerta({
      titulo: "Excluir arquivo",
      mensagem: `Deseja excluir ${tipo} dos arquivos salvos?`,
      tipo: "confirmacao",
      aoConfirmar: () => void apagarArquivo(arquivo),
    });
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
          <Ionicons name="folder-open-outline" size={48} color="#008C32" />

          <Text style={styles.titulo}>Salvos</Text>

          <Text style={styles.subtitulo}>Seus status baixados</Text>
        </View>

        <View style={styles.resumo}>
          <View style={styles.contador}>
            <Ionicons name="images-outline" size={28} color="#008C32" />

            <Text style={styles.numero}>{totalFotos}</Text>

            <Text style={styles.label}>Fotos</Text>
          </View>

          <View style={styles.divisor} />

          <View style={styles.contador}>
            <Ionicons name="play-circle-outline" size={28} color="#008C32" />

            <Text style={styles.numero}>{totalVideos}</Text>

            <Text style={styles.label}>Vídeos</Text>
          </View>
        </View>

        {carregando ? (
          <View style={styles.vazio}>
            <ActivityIndicator size="large" color="#008C32" />

            <Text style={styles.vazioTexto}>Carregando arquivos...</Text>
          </View>
        ) : erro ? (
          <View style={styles.vazio}>
            <Ionicons name="alert-circle-outline" size={64} color="#779D85" />

            <Text style={styles.vazioTitulo}>
              Não foi possível carregar os arquivos
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.botaoAtualizar,
                pressed && styles.pressionado,
              ]}
              onPress={() => void carregarArquivos()}
            >
              <Ionicons name="refresh-outline" size={22} color="#008C32" />

              <Text style={styles.atualizarTexto}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : arquivos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="folder-open-outline" size={64} color="#779D85" />

            <Text style={styles.vazioTitulo}>Nenhum arquivo salvo</Text>

            <Text style={styles.vazioTexto}>
              As fotos e os vídeos que você salvar aparecerão aqui.
            </Text>
          </View>
        ) : (
          <FlatList
            style={{
              flex: 1,
              overflow: "hidden",
            }}
            data={arquivos}
            keyExtractor={(item) => item.id}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.linhaArquivos}
            contentContainerStyle={styles.lista}
            renderItem={({ item }) => (
              <View style={styles.cardArquivo}>
                <Pressable
                  style={styles.areaArquivo}
                  onPress={() => setVisualizar(item)}
                >
                  {item.tipo === "foto" ? (
                    <Image
                      source={{ uri: item.uri }}
                      style={styles.miniatura}
                      resizeMode="cover"
                    />
                  ) : (
                    <MiniaturaVideo uri={item.uri} />
                  )}
                </Pressable>

                {item.origem && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.iconeOrigem,
                      { backgroundColor: item.origem === "tiktok" ? "#161616" : "#25D366" },
                    ]}
                  >
                    {item.origem === "tiktok" ? (
                      <>
                        <Ionicons name="logo-tiktok" size={18} color="#25F4EE" style={{ position: "absolute", transform: [{ translateX: -1 }, { translateY: -1 }] }} />
                        <Ionicons name="logo-tiktok" size={18} color="#FE2C55" style={{ position: "absolute", transform: [{ translateX: 1 }, { translateY: 1 }] }} />
                        <Ionicons name="logo-tiktok" size={18} color="#FFFFFF" />
                      </>
                    ) : (
                      <Ionicons name="logo-whatsapp" size={21} color="#FFFFFF" />
                    )}
                  </View>
                )}

                <View style={styles.acoesArquivo}>
                  <Pressable
                    style={styles.compartilhar}
                    disabled={ocupado}
                    onPress={() => void compartilhar(item)}
                  >
                    <Ionicons
                      name="share-social-outline"
                      size={20}
                      color="#FFFFFF"
                    />
                  </Pressable>

                  <Pressable
                    style={styles.excluir}
                    disabled={ocupado}
                    onPress={() => confirmarExclusao(item)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            )}
          />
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
          <Pressable style={styles.fechar} onPress={() => setVisualizar(null)}>
            <Ionicons name="close" size={30} color="#142B23" />
          </Pressable>

          {visualizar && (
            <>
              {visualizar.tipo === "foto" ? (
                <Image
                  source={{ uri: visualizar.uri }}
                  style={styles.visualizacao}
                  resizeMode="contain"
                />
              ) : (
                <Reprodutor key={visualizar.id} uri={visualizar.uri} />
              )}

              <View style={styles.acoesModal}>
                <Pressable
                  style={styles.botaoCompartilhar}
                  disabled={ocupado}
                  onPress={() => void compartilhar(visualizar)}
                >
                  <Ionicons
                    name="share-social-outline"
                    size={22}
                    color="#FFFFFF"
                  />

                  <Text style={styles.botaoTexto}>Compartilhar</Text>
                </Pressable>

                <Pressable
                  style={styles.botaoExcluir}
                  disabled={ocupado}
                  onPress={() => confirmarExclusao(visualizar)}
                >
                  <Ionicons name="trash-outline" size={22} color="#FFFFFF" />

                  <Text style={styles.botaoTexto}>Excluir</Text>
                </Pressable>
              </View>
            </>
          )}
          {visualizar !== null && (
            <Alerta
              visivel={alerta !== null}
              titulo={alerta?.titulo}
              mensagem={alerta?.mensagem ?? ""}
              tipo={alerta?.tipo ?? "aviso"}
              aoFechar={() => setAlerta(null)}
              aoConfirmar={alerta?.aoConfirmar}
            />
          )}
        </View>
      </Modal>
      {visualizar === null && (
        <Alerta
          visivel={alerta !== null}
          titulo={alerta?.titulo}
          mensagem={alerta?.mensagem ?? ""}
          tipo={alerta?.tipo ?? "aviso"}
          aoFechar={() => setAlerta(null)}
          aoConfirmar={alerta?.aoConfirmar}
        />
      )}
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
    marginBottom: 30,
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

  resumo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    paddingVertical: 18,
    marginBottom: 9,
    overflow: "hidden",
    borderTopWidth: 2,
    borderTopColor: "rgba(255,255,255,0.90)",
    borderLeftWidth: 2,
    borderLeftColor: "rgba(255,255,255,0.70)",
    borderRightWidth: 2,
    borderRightColor: "rgba(0,100,40,0.35)",
    borderBottomWidth: 4,
    borderBottomColor: "rgba(0,100,40,0.55)",
    shadowColor: "#174C38",
    elevation: 4,
  },

  contador: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    backgroundColor: "transparent",
  },

  numero: {
    fontFamily: "Poppins_700Bold",
    fontSize: 25,
    color: "#142B23",
    backgroundColor: "transparent",
  },

  label: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: "#405B50",
    backgroundColor: "transparent",
  },

  divisor: {
    width: 1,
    height: 65,
    backgroundColor: "rgba(0,100,40,0.30)",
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

  botaoAtualizar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    backgroundColor: "rgba(255,255,255,0.45)",
    padding: 14,
    marginTop: 18,
    gap: 8,
    borderTopWidth: 2,
    borderTopColor: "rgba(255,255,255,0.90)",
    borderLeftWidth: 2,
    borderLeftColor: "rgba(255,255,255,0.70)",
    borderRightWidth: 2,
    borderRightColor: "rgba(0,100,40,0.35)",
    borderBottomWidth: 4,
    borderBottomColor: "rgba(0,100,40,0.55)",
    shadowColor: "#174C38",
    elevation: 4,
  },

  pressionado: {
    transform: [{ scale: 0.98 }, { translateY: 2 }],
    elevation: 1,
    borderBottomColor: "rgba(0,100,40,0.25)",
  },

  atualizarTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: "#008C32",
  },

  lista: {
    paddingTop: 9,
    paddingBottom: 0,
  },

  linhaArquivos: {
    gap: 9,
    marginBottom: 9,
  },

  cardArquivo: {
    width: "31.5%",
    aspectRatio: 0.85,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    backgroundColor: "rgba(255,255,255,0.45)",
    overflow: "hidden",
    borderTopWidth: 2,
    borderTopColor: "rgba(255,255,255,0.90)",
    borderLeftWidth: 2,
    borderLeftColor: "rgba(255,255,255,0.70)",
    borderRightWidth: 2,
    borderRightColor: "rgba(0,100,40,0.35)",
    borderBottomWidth: 4,
    borderBottomColor: "rgba(0,100,40,0.55)",
    shadowColor: "#174C38",
    elevation: 4,
  },

  areaArquivo: {
    flex: 1,
  },

  areaMiniatura: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,140,50,0.08)",
  },

  miniatura: {
    width: "100%",
    height: "100%",
  },

  play: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },

  iconeOrigem: {
    position: "absolute",
    top: 6,
    left: 6,
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },

  acoesArquivo: {
    position: "absolute",
    bottom: 6,
    left: 6,
    right: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  compartilhar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,140,50,0.90)",
    alignItems: "center",
    justifyContent: "center",
  },

  excluir: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(200,35,35,0.90)",
    alignItems: "center",
    justifyContent: "center",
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

  visualizacao: {
    flex: 1,
    width: "100%",
    marginVertical: 12,
    borderRadius: 18,
    overflow: "hidden",
  },

  acoesModal: {
    flexDirection: "row",
    gap: 10,
  },

  botaoCompartilhar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#008C32",
    borderRadius: 18,
    minHeight: 52,
    gap: 8,
  },

  botaoExcluir: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#C62828",
    borderRadius: 18,
    minHeight: 52,
    gap: 8,
  },

  botaoTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 12,
    color: "#FFFFFF",
    backgroundColor: "transparent",
  },
});
