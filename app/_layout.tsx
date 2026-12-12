import { useEffect } from "react";
import { Stack, useRouter, useRootNavigationState } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ShareIntentProvider,
  useShareIntentContext,
} from "expo-share-intent";

import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

function ReceberCompartilhamento() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  const {
    hasShareIntent,
    shareIntent,
    resetShareIntent,
  } = useShareIntentContext();

  useEffect(() => {
    if (!navigationState?.key || !hasShareIntent) {
      return;
    }

    const texto =
      shareIntent.webUrl || shareIntent.text || "";

    const links = texto.match(/https:\/\/[^\s]+/g) || [];

    const link = links.find((endereco) => {
      try {
        const host = new URL(endereco).hostname;

        return (
          host === "tiktok.com" ||
          host.endsWith(".tiktok.com")
        );
      } catch {
        return false;
      }
    });

    if (link) {
      router.navigate({
        pathname: "/(tabs)/tiktok",
        params: {
          linkCompartilhado: link,
          compartilhamentoId: String(Date.now()),
        },
      });
    }

    resetShareIntent();
  }, [
    navigationState?.key,
    hasShareIntent,
    shareIntent,
    resetShareIntent,
    router,
  ]);

  return null;
}

function LayoutPrincipal() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: "#FFFFFF",
          },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>

      <ReceberCompartilhamento />
    </>
  );
}

export default function RootLayout() {
  return (
    <ShareIntentProvider>
      <LayoutPrincipal />
    </ShareIntentProvider>
  );
}