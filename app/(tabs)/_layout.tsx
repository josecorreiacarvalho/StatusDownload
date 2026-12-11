import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const telas = [
  {
    name: "whatsapp",
    title: "WhatsApp",
    icon: "logo-whatsapp",
    outline: "logo-whatsapp",
  },
  {
    name: "tiktok",
    title: "TikTok",
    icon: "logo-tiktok",
    outline: "logo-tiktok",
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
          shadowOpacity: 0.20,
          shadowRadius: 6,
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

 <Tabs.Screen
  name="fotos"
  options={{
    title: "Fotos",
    tabBarButton: () => null,
    tabBarItemStyle: {
      display: "none",
    },
  }}
/>

<Tabs.Screen
  name="videos"
  options={{
    title: "Vídeos",
    tabBarButton: () => null,
    tabBarItemStyle: {
      display: "none",
    },
  }}
/>
    </Tabs>
  );
}