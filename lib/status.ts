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

  if (/\.(jpg|jpeg|png|webp)$/i.test(extensao)) {
    return {
      id: uri,
      nome,
      uri,
      tipo: "foto",
    };
  }

  if (/\.(mp4|3gp|webm|mov)$/i.test(extensao)) {
    return {
      id: uri,
      nome,
      uri,
      tipo: "video",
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