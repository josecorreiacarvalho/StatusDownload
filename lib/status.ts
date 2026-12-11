import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";

const SAF = FileSystem.StorageAccessFramework;

const CHAVE_PASTA = "@statusdownload:pasta";
const PASTA_SALVOS = `${FileSystem.documentDirectory}StatusDownload/`;

export type ArquivoStatus = {
  id: string;
  nome: string;
  uri: string;
  tipo: "foto" | "video";
  origem?: "whatsapp" | "tiktok";
};

export async function obterPastaStatus() {
  return AsyncStorage.getItem(CHAVE_PASTA);
}

export async function solicitarAcessoStatus() {
  const permissao =
    await SAF.requestDirectoryPermissionsAsync();

  if (!permissao.granted) {
    return false;
  }

  await AsyncStorage.setItem(
    CHAVE_PASTA,
    permissao.directoryUri
  );

  return true;
}

export async function removerAcessoStatus() {
  await AsyncStorage.removeItem(CHAVE_PASTA);
}

function identificarArquivo(
  uri: string
): ArquivoStatus | null {
  const caminho = decodeURIComponent(uri);

  const nome =
    caminho.split("/").pop()?.split(":").pop() ?? "";

  const extensao = nome.toLowerCase();

  const origem = nome.startsWith("TikTok_")
    ? "tiktok"
    : "whatsapp";

  if (/\.(jpg|jpeg|png|webp)$/i.test(extensao)) {
    return {
      id: uri,
      nome,
      uri,
      tipo: "foto",
      origem,
    };
  }

  if (/\.(mp4|3gp|webm|mov)$/i.test(extensao)) {
    return {
      id: uri,
      nome,
      uri,
      tipo: "video",
      origem,
    };
  }

  return null;
}

export async function listarStatus(): Promise<ArquivoStatus[]> {
  const pasta = await obterPastaStatus();

  if (!pasta) {
    return [];
  }

  const arquivos = await SAF.readDirectoryAsync(pasta);

  return arquivos
    .map(identificarArquivo)
    .filter(
      (arquivo): arquivo is ArquivoStatus =>
        arquivo !== null
    );
}

async function prepararPastaSalvos() {
  const info = await FileSystem.getInfoAsync(PASTA_SALVOS);

  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(PASTA_SALVOS, {
      intermediates: true,
    });
  }
}

export async function salvarStatus(
  arquivo: ArquivoStatus
) {
  await prepararPastaSalvos();

  const destino = PASTA_SALVOS + arquivo.nome;

  const info = await FileSystem.getInfoAsync(destino);

  if (!info.exists) {
    await FileSystem.copyAsync({
      from: arquivo.uri,
      to: destino,
    });
  }

  return destino;
}

export async function baixarVideoTikTok(
  url: string,
  aoProgresso?: (progresso: number) => void
): Promise<ArquivoStatus> {
  const endereco = new URL(url);

  if (endereco.protocol !== "https:") {
    throw new Error("Endereço de download inválido.");
  }

  await prepararPastaSalvos();

  const nome = `TikTok_${Date.now()}.mp4`;
  const destino = PASTA_SALVOS + nome;

  const temporario = destino + ".part";

  try {
    aoProgresso?.(0);

    const download = FileSystem.createDownloadResumable(
      url,
      temporario,
      {},
      (progresso) => {
        if (progresso.totalBytesExpectedToWrite > 0) {
          const percentual =
            (progresso.totalBytesWritten /
              progresso.totalBytesExpectedToWrite) *
            100;

          aoProgresso?.(
            Math.min(99, Math.round(percentual))
          );
        }
      }
    );

    const resultado = await download.downloadAsync();

    if (!resultado || resultado.status !== 200) {
      throw new Error("Falha ao baixar o vídeo.");
    }

    const arquivo = await FileSystem.getInfoAsync(
      resultado.uri
    );

    if (!arquivo.exists || !arquivo.size) {
      throw new Error("O vídeo recebido está vazio.");
    }

    const assinatura =
      await FileSystem.readAsStringAsync(
        resultado.uri,
        {
          encoding: FileSystem.EncodingType.Base64,
          position: 4,
          length: 4,
        }
      );

    if (assinatura !== "ZnR5cA==") {
      throw new Error(
        "O arquivo recebido não é um vídeo MP4 válido."
      );
    }

    await FileSystem.moveAsync({
      from: resultado.uri,
      to: destino,
    });

    aoProgresso?.(100);

    return {
      id: destino,
      nome,
      uri: destino,
      tipo: "video",
      origem: "tiktok",
    };
  } catch (erro) {
    await FileSystem.deleteAsync(temporario, {
      idempotent: true,
    }).catch(() => {});

    throw erro;
  }
}

export async function listarSalvos(): Promise<ArquivoStatus[]> {
  await prepararPastaSalvos();

  const arquivos =
    await FileSystem.readDirectoryAsync(PASTA_SALVOS);

  return arquivos
    .map((nome) =>
      identificarArquivo(PASTA_SALVOS + nome)
    )
    .filter(
      (arquivo): arquivo is ArquivoStatus =>
        arquivo !== null
    );
}

export async function excluirSalvo(uri: string) {
  if (!uri.startsWith(PASTA_SALVOS)) {
    throw new Error("Arquivo fora da pasta de salvos.");
  }

  await FileSystem.deleteAsync(uri, {
    idempotent: true,
  });
}