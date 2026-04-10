// AppNavigator.tsx
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import HomeScreen from '../screens/Home';
import ProductDetail from '../screens/ProductDetail';
import { FavorisScreen } from '../screens/Favoris';
import { ProfileScreen } from '../screens/Profile';
import CardScreen from '../screens/Cart';
import Recherche from '../screens/Recherche';
import ProductList from '../screens/ProductList';
import PromotionList from '../screens/PromotionList';
import PopulairesList from '../screens/PopulairesList';
import Contact from '../screens/Contact';
import Marques from '../screens/Marques';
import MesCommandes from '../screens/MesCommandes';
import DetailCommande from '../screens/DetailCommande';
import { COLORS, SHADOW, SPACING } from '../constants/theme';

//MesCommandes DetailCommande

// ============================================================
// Root Stack Param List
// ============================================================


export type RootStackParamList = {
  MainTabs: undefined;
  ProductDetail: { id: number; name: string };
  Card: undefined;
  ProductList: { query?: string } | undefined; 
  PromotionList: { query?: string } | undefined; 
  PopulairesList: { query?: string } | undefined;  
  Marques: { query?: string } | undefined; 
  MesCommandes: { query?: string } | undefined; 
  DetailCommande: { query?: string } | undefined; 
  Contact: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Recherche: undefined;
  Favoris: undefined;
  Panier: undefined;
  Compte: undefined;
};

// ============================================================
// Tab Icon avec style ancien
// ============================================================
interface TabIconProps {
  name: string;
  label: string;
  focused: boolean;
}
const TabIcon: React.FC<TabIconProps> = ({ name, label, focused }) => (
  <View style={[stylesTab.item, focused && stylesTab.itemActive]}>
    <MaterialCommunityIcons
      name={name}
      size={22}
      color={focused ? COLORS.gold : COLORS.textMuted}
    />
    <Text style={[stylesTab.label, focused && stylesTab.labelActive]}>{label}</Text>
  </View>
);

const stylesTab = StyleSheet.create({
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    paddingTop: 30,
  },
  itemActive: {
    backgroundColor: COLORS.goldPale,
    shadowColor: COLORS.gold,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    transform: [{ scale: 1.05 }],
    paddingVertical: 15,
    paddingHorizontal: 15,
    paddingTop: 12,
  },
  label: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  labelActive: {
    color: COLORS.gold,
    fontWeight: '700',
  },
});

// ============================================================
// Navigators
// ============================================================
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

// Bottom Tabs
const BottomTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarShowLabel: false,
      tabBarStyle: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: Platform.OS === 'ios' ? 70 : 60,
        borderRadius: 0,
        backgroundColor: COLORS.bgCard,
        borderTopWidth: 0,
        ...SHADOW.md,
      },
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon name="home" label="Accueil" focused={focused} /> }}
    />
    <Tab.Screen
      name="Recherche"
      component={Recherche}
      options={{ tabBarIcon: ({ focused }) => <TabIcon name="magnify" label="Recherche" focused={focused} /> }}
    />
    <Tab.Screen
      name="Favoris"
      component={FavorisScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon name="heart" label="Favoris" focused={focused} /> }}
    />
    <Tab.Screen
      name="Panier"
      component={CardScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon name="cart" label="Panier" focused={focused} /> }}
    />
    <Tab.Screen
      name="Compte"
      component={ProfileScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon name="account" label="Compte" focused={focused} /> }}
    />
  </Tab.Navigator>
);

// ============================================================
// App Navigator
// ============================================================
const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={BottomTabs} />
      <Stack.Screen name="ProductDetail" component={ProductDetail} />
      {/* <Stack.Screen name="Card" component={CardScreen} /> */}
      <Stack.Screen name="ProductList" component={ProductList} />
      <Stack.Screen name="PromotionList" component={PromotionList} />
      <Stack.Screen name="PopulairesList" component={PopulairesList} />
      <Stack.Screen name="Marques" component={Marques} />
      <Stack.Screen name="Contact" component={Contact} />
      <Stack.Screen name="MesCommandes" component={MesCommandes} />
      {/* <Stack.Screen name="DetailCommande" component={DetailCommande} /> */}
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;


