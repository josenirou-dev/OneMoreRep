import { Tabs } from 'expo-router';
import TabIcon from '../../components/tab-icon';
import { colors } from '../../constants/theme';

/**
 * Layout de las pestañas: la carpeta (tabs) es un grupo de rutas (no aparece en la URL).
 * Cada <Tabs.Screen name="..."> corresponde a un archivo de esta carpeta (rutinas.tsx, progreso.tsx, perfil.tsx).
 * Los colores salen de constants/theme.ts y los íconos son los del Figma.
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.placeholder,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder
        },
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600'
        }
      }}
    >
      <Tabs.Screen
        name="rutinas"
        options={{ title: 'Rutinas', tabBarIcon: ({ color }) => <TabIcon name="rutinas" color={color} /> }}
      />
      <Tabs.Screen
        name="progreso"
        options={{ title: 'Progreso', tabBarIcon: ({ color }) => <TabIcon name="progreso" color={color} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ color }) => <TabIcon name="perfil" color={color} /> }}
      />
    </Tabs>
  );
}
