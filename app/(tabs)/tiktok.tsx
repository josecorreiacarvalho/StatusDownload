import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";

import {
  View,
  Text,
  TextInput,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Keyboard,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import Alerta from "../../components/Alerta";
import { baixarVideoTikTok } from "../../lib/status";

type DadosAlerta = {
  mensagem: string;
  tipo: "sucesso" | "erro" | "aviso";
};

export default function TikTokScreen() {
  const insets = useSafeAreaInsets();

  const recebido = useRef(false);

  const [link, setLink] = useState("");
  const [endereco, setEndereco] = useState("");
  const [processando, setProcessando] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [mostrarSite, setMostrarSite] = useState(false);
  const [alerta, setAlerta] =
    useState<DadosAlerta | null>(null);

  const { linkCompartilhado, compartilhamentoId } =
    useLocalSearchParams<{
      linkCompartilhado?: string;
      compartilhamentoId?: string;
    }>();

  const ultimoCompartilhamento = useRef<string | null>(null);

  useEffect(() => {
    if (!linkCompartilhado || processando || baixando) return;

    const id = compartilhamentoId || linkCompartilhado;
    if (ultimoCompartilhamento.current === id) return;

    ultimoCompartilhamento.current = id;
    setLink(linkCompartilhado);
  }, [linkCompartilhado, compartilhamentoId, processando, baixando]);

  function iniciarDownload() {
    if (processando || baixando) return;

    const valor = link.trim().match(/https:\/\/[^\s]+/)?.[0];

    try {
      if (!valor) throw new Error();

      const url = new URL(valor);

      if (
        url.protocol !== "https:" ||
        !(
          url.hostname === "tiktok.com" ||
          url.hostname.endsWith(".tiktok.com")
        )
      ) {
        throw new Error();
      }

      Keyboard.dismiss();

      recebido.current = false;

      setProgresso(0);
      setEndereco(valor);
      setMostrarSite(false);
      setProcessando(true);
    } catch {
      setAlerta({
        mensagem: "Insira um link válido do TikTok.",
        tipo: "aviso",
      });
    }
  }

  function cancelar() {
    if (baixando) return;

    recebido.current = true;
    setProcessando(false);
    setMostrarSite(false);
    setEndereco("");
  }

  const scriptTikTok = `
    (function() {
      if (window.location.origin !== "https://ssstik.io") {
        return;
      }

      if (window.tikDownloadIniciado) {
        return;
      }

      window.tikDownloadIniciado = true;

      let tentativas = 0;
      let enviado = false;

      const timer = setInterval(function() {
        tentativas++;

        if (!enviado) {
          const campo = document.querySelector(
            '#main_page_text, input[name="id"], input[type="url"], input[type="text"]'
          );

          if (campo) {
            campo.value = ${JSON.stringify(endereco)};

            campo.dispatchEvent(
              new Event('input', { bubbles: true })
            );

            campo.dispatchEvent(
              new Event('change', { bubbles: true })
            );

            const formulario = campo.closest('form');

            if (formulario) {
              const botao = formulario.querySelector(
                'button[type="submit"], input[type="submit"]'
              );

              if (botao && !botao.disabled) {
                enviado = true;

                setTimeout(function() {
                  botao.click();
                }, 1000);
              }
            }
          }
        }

        const botoes = document.querySelectorAll('a[href]');

        for (const botao of botoes) {
          const texto = botao.textContent
            .trim()
            .toLowerCase();

          if (
            texto.includes('without watermark') &&
            !texto.includes('mp3')
          ) {
            const url = botao.href;

            if (url.startsWith('https://')) {
              clearInterval(timer);

              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  tipo: 'video',
                  url: url
                })
              );

              return;
            }
          }
        }

        if (tentativas === 40) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({
              tipo: 'verificacao'
            })
          );
        }

        if (tentativas >= 120) {
          clearInterval(timer);

          window.ReactNativeWebView.postMessage(
            JSON.stringify({
              tipo: 'verificacao'
            })
          );
        }
      }, 500);
    })();

    true;
  `;

  async function receberMensagem(mensagem: string) {
    if (recebido.current) return;

    try {
      const dados = JSON.parse(mensagem);

      if (dados.tipo === "verificacao") {
        setMostrarSite(true);
        return;
      }

      if (
        dados.tipo !== "video" ||
        typeof dados.url !== "string" ||
        !dados.url.startsWith("https://")
      ) {
        return;
      }

      recebido.current = true;

      setProcessando(false);
      setMostrarSite(false);
      setBaixando(true);
      setProgresso(0);

      await baixarVideoTikTok(
        dados.url,
        setProgresso
      );

      setLink("");

      setAlerta({
        mensagem: "Vídeo salvo com sucesso!",
        tipo: "sucesso",
      });
    } catch (erro) {
      setProcessando(false);
      setMostrarSite(false);

      setAlerta({
        mensagem:
          erro instanceof Error
            ? erro.message
            : "Não foi possível baixar o vídeo.",
        tipo: "erro",
      });
    } finally {
      if (recebido.current) {
        setBaixando(false);
        setEndereco("");
      }
    }
  }

  return (
    <ImageBackground
      source={require("../../assets/images/status-fundo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView
        style={{ flex: 1, marginBottom: insets.bottom + 70 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + 20,
            paddingBottom: 10,
          },
        ]}
      >
        <View style={styles.header}>
          <Ionicons
            name="logo-tiktok"
            size={85}
            color="#171717"
          />

          <Text style={styles.titulo}>
            TikTok
          </Text>

          <Text style={styles.subtitulo}>
            Baixe seus vídeos favoritos.
          </Text>
        </View>

        <View style={[styles.card, styles.card3D]}>
          <Text style={styles.cardTitulo}>
            Link do vídeo
          </Text>

          <View style={styles.campo}>
            <Ionicons
              name="link-outline"
              size={24}
              color="#008C32"
            />

            <TextInput
              style={styles.input}
              value={link}
              onChangeText={setLink}
              placeholder="Cole o link do TikTok"
              placeholderTextColor="#81958A"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              editable={!processando && !baixando}
            />

            {link.length > 0 &&
              !processando &&
              !baixando && (
                <Pressable
                  onPress={() => setLink("")}
                >
                  <Ionicons
                    name="close-circle"
                    size={23}
                    color="#607D6B"
                  />
                </Pressable>
              )}
          </View>

          <Pressable
            style={[
              styles.botao,
              (processando || baixando) &&
                styles.desativado,
            ]}
            disabled={processando || baixando}
            onPress={iniciarDownload}
          >
            {processando || baixando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons
                name="download-outline"
                size={24}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.botaoTexto}>
              {baixando
                ? "Baixando..."
                : processando
                  ? "Localizando vídeo..."
                  : "Baixar vídeo"}
            </Text>
          </Pressable>
        </View>

        {baixando && (
          <View style={[styles.card, styles.card3D]}>
            <Text style={styles.cardTitulo}>
              Baixando vídeo
            </Text>

            <Text style={styles.percentual}>
              {progresso}%
            </Text>

            <View style={styles.barra}>
              <View
                style={[
                  styles.barraProgresso,
                  {
                    width: `${progresso}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.descricao}>
              Aguarde a conclusão do download.
            </Text>
          </View>
        )}

        <View style={[styles.card, styles.card3D]}>
          <Text style={styles.cardTitulo}>
            Como baixar
          </Text>

          <Text style={styles.instrucao}>
            1. Abra o TikTok.
          </Text>

          <Text style={styles.instrucao}>
            2. Toque em Compartilhar.
          </Text>

          <Text style={styles.instrucao}>
            3. Selecione StatusDownload ou copie o link.
          </Text>

          <Text style={styles.instrucao}>
            4. Confira o link e toque em Baixar vídeo.
          </Text>

          <Text style={styles.descricao}>
            Baixe apenas vídeos que você tem
            autorização para salvar.
          </Text>
        </View>

        
      </ScrollView>

      <Modal
        visible={processando}
        transparent
        animationType="fade"
        onRequestClose={cancelar}
      >
        <View style={styles.modalFundo}>
          <View
            style={[
              styles.modalCard,
              mostrarSite && {
                height: "85%",
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>
                {mostrarSite
                  ? "Verificação"
                  : "Localizando vídeo"}
              </Text>

              <Pressable onPress={cancelar}>
                <Ionicons
                  name="close-circle-outline"
                  size={28}
                  color="#405B50"
                />
              </Pressable>
            </View>

            {!mostrarSite && (
              <View style={styles.processando}>
                <ActivityIndicator
                  size="large"
                  color="#008C32"
                />

                <Text style={styles.descricao}>
                  Aguarde enquanto localizamos
                  seu vídeo.
                </Text>
              </View>
            )}

            {processando && (
              <View
                style={
                  mostrarSite
                    ? styles.navegador
                    : styles.navegadorOculto
                }
              >
                <WebView
                  source={{
                    uri: "https://ssstik.io/",
                  }}
                  style={{ flex: 1 }}
                  javaScriptEnabled
                  domStorageEnabled
                  sharedCookiesEnabled
                  thirdPartyCookiesEnabled
                  injectedJavaScript={scriptTikTok}
                  originWhitelist={["https://*"]}
                  onShouldStartLoadWithRequest={(
                    request
                  ) => {
                    try {
                      const url = new URL(request.url);

                      return (
                        url.protocol === "https:" &&
                        (
                          url.hostname === "ssstik.io" ||
                          url.hostname.endsWith(".ssstik.io") ||
                          url.hostname === "challenges.cloudflare.com"
                        )
                      );
                    } catch {
                      return false;
                    }
                  }}
                  onMessage={(event) => {
                    void receberMensagem(
                      event.nativeEvent.data
                    );
                  }}
                  onError={() => {
                    cancelar();

                    setAlerta({
                      mensagem:
                        "Não foi possível acessar o serviço de download.",
                      tipo: "erro",
                    });
                  }}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Alerta
        visivel={alerta !== null}
        mensagem={alerta?.mensagem ?? ""}
        tipo={alerta?.tipo ?? "aviso"}
        aoFechar={() => setAlerta(null)}
      />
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
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 28,
    color: "#142B23",
    marginTop: 12,
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#405B50",
    textAlign: "center",
    marginTop: 5,
  },

  card: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 20,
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
    shadowOffset: { width: 2, height: 5 },
    shadowOpacity: 0.20,
    shadowRadius: 6,
    elevation: 4,
  },

  pressionado: {
    transform: [{ scale: 0.98 }, { translateY: 2 }],
    elevation: 1,
    borderBottomColor: "rgba(0,100,40,0.25)",
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
    marginBottom: 14,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.45)",
    paddingHorizontal: 12,
    gap: 10,
  },

  input: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#142B23",
    paddingVertical: 10,
  },

  botao: {
    minHeight: 54,
    backgroundColor: "#008C32",
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 16,
  },

  botaoTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  desativado: {
    opacity: 0.65,
  },

  percentual: {
    fontFamily: "Poppins_700Bold",
    fontSize: 28,
    color: "#008C32",
    textAlign: "center",
    marginBottom: 12,
  },

  barra: {
    height: 12,
    backgroundColor: "#D6EBDD",
    borderRadius: 10,
    overflow: "hidden",
  },

  barraProgresso: {
    height: "100%",
    backgroundColor: "#008C32",
    borderRadius: 10,
  },

  descricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#405B50",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 12,
  },

  instrucao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#405B50",
    lineHeight: 24,
  },

  cardSalvos: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 85,
    borderRadius: 22,
    paddingHorizontal: 18,
    marginBottom: 20,
    gap: 14,
  },

  textoSalvos: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#142B23",
  },

  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },

  modalCard: {
    width: "100%",
    backgroundColor: "rgba(245,255,248,0.98)",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(0,100,40,0.60)",
    padding: 18,
    overflow: "hidden",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  modalTitulo: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: "#142B23",
  },

  processando: {
    alignItems: "center",
    paddingVertical: 30,
  },

  navegador: {
    flex: 1,
    marginTop: 15,
    borderRadius: 15,
    overflow: "hidden",
  },

  navegadorOculto: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    overflow: "hidden",
  },
});