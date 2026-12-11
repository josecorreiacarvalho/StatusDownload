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
} from "react-native";

import Alerta from "../../components/Alerta";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";

import { useVideoPlayer, VideoView } from "expo-video";
import * as VideoThumbnails from "expo-video-thumbnails";

import {
  listarStatus,
  salvarStatus,
  obterPastaStatus,
  type ArquivoStatus,
} from "../../lib/status";

function MiniaturaVideo({ uri }: { uri: string }) {
  const [miniatura, setMiniatura] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    setMiniatura(null);

    async function gerarMiniatura() {
      try {
        const resultado =
          await VideoThumbnails.getThumbnailAsync(uri, {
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

    void gerarMiniatura();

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
        <Ionicons
          name="videocam-outline"
          size={38}
          color="#779D85"
        />
      )}

      <View style={styles.play}>
        <Ionicons
          name="play"
          size={25}
          color="#FFFFFF"
        />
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
      style={styles.videoAmpliado}
      nativeControls
      contentFit="contain"
    />
  );
}

export default function Videos() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [videos, setVideos] = useState<ArquivoStatus[]>([]);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [visualizar, setVisualizar] = useState<ArquivoStatus | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [acesso, setAcesso] = useState(false);
  const [erro, setErro] = useState(false);
  const [alerta, setAlerta] = useState<{ mensagem: string; tipo: "sucesso" | "erro" } | null>(null);

  const carregarVideos = useCallback(async () => {
    setCarregando(true);
    setErro(false);

    try {
      const pasta = await obterPastaStatus();

      if (!pasta) {
        setAcesso(false);
        setVideos([]);
        setSelecionados([]);
        return;
      }

      const arquivos = await listarStatus();

      setAcesso(true);

      setVideos(
        arquivos.filter((arquivo) => arquivo.tipo === "video")
      );

      setSelecionados([]);
    } catch {
      setAcesso(false);
      setErro(true);
      setVideos([]);
      setSelecionados([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void carregarVideos();

      return () => {
        setVisualizar(null);
      };
    }, [carregarVideos])
  );

  function selecionar(id: string) {
    setSelecionados((anteriores) =>
      anteriores.includes(id)
        ? anteriores.filter((item) => item !== id)
        : [...anteriores, id]
    );
  }

  function selecionarTodos() {
    if (selecionados.length === videos.length) {
      setSelecionados([]);
    } else {
      setSelecionados(videos.map((video) => video.id));
    }
  }

  async function salvarVideos(arquivos: ArquivoStatus[]) {
    if (salvando || arquivos.length === 0) return;

    setSalvando(true);

    let concluidos = 0;

    try {
      for (const arquivo of arquivos) {
        await salvarStatus(arquivo);
        concluidos++;
      }

      setSelecionados([]);

      setAlerta({
        tipo: "sucesso",
        mensagem: concluidos === 1
          ? "Vídeo salvo com sucesso!"
          : `${concluidos} vídeos salvos com sucesso!`,
      });
    } catch {
      setAlerta({
        tipo: "erro",
        mensagem: `Não foi possível concluir o salvamento. ${concluidos} vídeo(s) salvo(s).`,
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
            name="play-circle-outline"
            size={48}
            color="#008C32"
          />

          <Text style={styles.titulo}>Vídeos</Text>

          <Text style={styles.subtitulo}>
            Vídeos dos status do WhatsApp
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.atualizar, pressed && styles.pressionado]}
          onPress={() => void carregarVideos()}
          disabled={carregando || salvando}
        >
          <Ionicons
            name="refresh-outline"
            size={22}
            color="#008C32"
          />

          <Text style={styles.atualizarTexto}>
            Atualizar vídeos
          </Text>
        </Pressable>

        {carregando ? (
          <View style={styles.vazio}>
            <ActivityIndicator
              size="large"
              color="#008C32"
            />

            <Text style={styles.vazioTexto}>
              Carregando vídeos...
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
        ) : videos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons
              name="videocam-outline"
              size={64}
              color="#779D85"
            />

            <Text style={styles.vazioTitulo}>
              Nenhum vídeo encontrado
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
                style={styles.selecionarTodos}
                onPress={selecionarTodos}
                disabled={salvando}
              >
                <Ionicons
                  name={
                    selecionados.length === videos.length
                      ? "checkbox"
                      : "square-outline"
                  }
                  size={23}
                  color="#008C32"
                />

                <Text style={styles.acaoTexto}>
                  {selecionados.length === videos.length
                    ? "Desmarcar todos"
                    : "Selecionar todos"}
                </Text>
              </Pressable>

              <Text style={styles.quantidade}>
                {videos.length} vídeos
              </Text>
            </View>

            <FlatList
              data={videos}
              keyExtractor={(item) => item.id}
              numColumns={3}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.linhaVideos}
              contentContainerStyle={styles.lista}
              renderItem={({ item }) => {
                const marcado = selecionados.includes(item.id);

                return (
                  <View
                    style={[
                      styles.cardVideo,
                      marcado && styles.cardSelecionado,
                    ]}
                  >
                    <Pressable
                      style={styles.areaVideo}
                      onPress={() => setVisualizar(item)}
                      onLongPress={() => selecionar(item.id)}
                    >
                      <MiniaturaVideo uri={item.uri} />
                    </Pressable>

                    <Pressable
                      style={styles.check}
                      onPress={() => selecionar(item.id)}
                      disabled={salvando}
                    >
                      <Ionicons
                        name={
                          marcado
                            ? "checkmark-circle"
                            : "ellipse-outline"
                        }
                        size={26}
                        color={
                          marcado ? "#008C32" : "#FFFFFF"
                        }
                      />
                    </Pressable>

                    <Pressable
                      style={styles.download}
                      onPress={() => void salvarVideos([item])}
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

            {selecionados.length > 0 && (
              <Pressable
                style={styles.salvarSelecionados}
                disabled={salvando}
                onPress={() =>
                  void salvarVideos(
                    videos.filter((video) =>
                      selecionados.includes(video.id)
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
                    : `Salvar selecionados (${selecionados.length})`}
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
              <Reprodutor
                key={visualizar.id}
                uri={visualizar.uri}
              />

              <Pressable
                style={styles.salvarModal}
                disabled={salvando}
                onPress={() =>
                  void salvarVideos([visualizar])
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
                  {salvando ? "Salvando..." : "Salvar vídeo"}
                </Text>
              </Pressable>
            </>
          )}
          {visualizar !== null && (
          <Alerta
            visivel={alerta !== null}
            mensagem={alerta?.mensagem ?? ""}
            tipo={alerta?.tipo ?? "sucesso"}
            aoFechar={() => setAlerta(null)}
          />
          )}
        </View>
      </Modal>
      {visualizar === null && (
        <Alerta
            visivel={alerta !== null}
            mensagem={alerta?.mensagem ?? ""}
            tipo={alerta?.tipo ?? "sucesso"}
            aoFechar={() => setAlerta(null)}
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

  pressionado: {
    transform: [{ scale: 0.98 }, { translateY: 2 }],
    elevation: 1,
    borderBottomColor: "rgba(0,100,40,0.25)",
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

  selecionarTodos: {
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

  linhaVideos: {
    gap: 9,
    marginBottom: 9,
  },

  cardVideo: {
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

  cardSelecionado: {
    borderWidth: 2,
    borderColor: "#008C32",
    borderTopColor: "#008C32",
    borderLeftColor: "#008C32",
    borderRightColor: "#008C32",
    borderBottomColor: "#008C32",
  },

  areaVideo: {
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

  salvarSelecionados: {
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

  videoAmpliado: {
    flex: 1,
    width: "100%",
    marginVertical: 12,
    backgroundColor: "#000000",
    borderRadius: 18,
    overflow: "hidden",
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