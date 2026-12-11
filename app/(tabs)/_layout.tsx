import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const telas = [
  {
    name: "fotos",
    title: "Fotos",
    icon: "images",
    outline: "images-outline",
  },
  {
    name: "videos",
    title: "Vídeos",
    icon: "play-circle",
    outline: "play-circle-outline",
  },
  {
    name: "index",
    title: "Início",
    icon: "grid",
    outline: "grid-outline",
  },
  {
    name: "salvos",
    title: "Salvos",
    icon: "folder-open",
    outline: "folder-open-outline",
  },
  {
    name: "ajustes",
    title: "Ajustes",
    icon: "settings",
    outline: "settings-outline",
  },
] as const;

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#008C32",
        tabBarInactiveTintColor: "#405B50",
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          position: "absolute",
          bottom: insets.bottom + 5,
          left: 0,
          right: 0,
          marginHorizontal: 14,
          height: 66,
          paddingTop: 7,
          paddingBottom: 7,
          borderRadius: 22,
          backgroundColor: "rgba(255,255,255,0.85)",
          borderTopWidth: 0,
          elevation: 5,
        },

        tabBarLabelStyle: {
          fontFamily: "Poppins_500Medium",
          fontSize: 10,
        },

        sceneStyle: {
          backgroundColor: "transparent",
        },
      }}
    >
      {telas.map((tela) => (
        <Tabs.Screen
          key={tela.name}
          name={tela.name}
          options={{
            title: tela.title,
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? tela.icon : tela.outline}
                size={tela.name === "index" ? 28 : 24}
                color={focused ? "#008C32" : "#405B50"}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
