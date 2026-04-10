// ============================================================
//  Ben Music — screens/FavorisScreen.tsx
//  Thème CORAL & SLATE
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Image, SafeAreaView,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { imageUrl } from '../services/api';
import type { ProductItem } from '../services/api';
import ProductCard from '../components/ProductCard';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';

const FavorisScreen: React.FC<any> = ({ navigation }) => {
  const [items,   setItems]   = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) { setItems([]); setLoading(false); return; }
      const res  = await fetch(`${BASE_URL}/wsm/mes-favoris/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.codeStatut === 'OK') {
        const arr: ProductItem[] = Object.values(data.data?.article ?? {});
        setItems(arr);
      }
    } catch (e: any) { setError(e?.message ?? 'Erreur'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const removeFavori = async (id: number) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch(`${BASE_URL}/wsm/deleteFavoris/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `idArticle=${id}`,
      });
      load();
    } catch {}
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.accent} />
          <Text style={s.headerTitle}>Mes Favoris</Text>
        </View>
        {items.length > 0 && (
          <Text style={s.headerCount}>{items.length} produit{items.length > 1 ? 's' : ''}</Text>
        )}
      </View>

      {loading ? (
        <View style={s.centered}><ActivityIndicator size="large" color={COLORS.gold} /></View>
      ) : error ? (
        <View style={s.centered}>
          <Text style={s.errorTxt}>{error}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={load}>
            <Text style={s.retryTxt}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? (
        <View style={s.emptyWrap}>
          <View style={s.emptyIcon}>
            <MaterialCommunityIcons name="heart-outline" size={48} color={COLORS.textMuted} />
          </View>
          <Text style={s.emptyTitle}>Aucun favori</Text>
          <Text style={s.emptySub}>Appuyez sur le cœur pour sauvegarder un produit</Text>
          <TouchableOpacity style={s.shopBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={s.shopBtnTxt}>Explorer le catalogue</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          numColumns={2}
          keyExtractor={(item, i) => `fav-${item?.obj?.id ?? i}`}
          contentContainerStyle={s.grid}
          columnWrapperStyle={{ gap: SPACING.md }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={s.favItem}>
              <ProductCard
                item={item}
                style={{ width: '100%', marginRight: 0 }}
                onPress={p => navigation.navigate('ProductDetail' as any, {
                  id: p.obj.id, name: p.obj.titre ?? 'produit',
                })}
              />
              {/* Bouton suppression favori */}
              <TouchableOpacity
                style={s.removeFavBtn}
                onPress={() => removeFavori(item.obj.id)}>
                <MaterialCommunityIcons name="heart" size={16} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, ...SHADOW.sm,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accent: { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerCount: { fontSize: 12, color: COLORS.gold, fontWeight: '700' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  emptyIcon: {
    width: 96, height: 96, borderRadius: RADIUS.full,
    backgroundColor: COLORS.goldPale, alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  shopBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.full,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  shopBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },
  errorTxt: { color: COLORS.textSecondary, fontSize: 14 },
  retryBtn: { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },
  grid: { padding: SPACING.lg, gap: SPACING.md },
  favItem: { flex: 1, position: 'relative' },
  removeFavBtn: {
    position: 'absolute', top: 8, right: 8,
    width: 28, height: 28, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center', justifyContent: 'center',
    ...SHADOW.sm,
  },
});

export { FavorisScreen };


// ============================================================
//  Ben Music — screens/ProfileScreen.tsx
//  Thème CORAL & SLATE
// ============================================================

import { Alert as RNAlert } from 'react-native';

const MENU_ITEMS = [
  { icon: 'package-variant-closed', label: 'Mes commandes',   sub: 'Suivez vos achats',         bg: '#FFF0EC', route: 'MesCommandes' },
  { icon: 'map-marker-outline',     label: 'Adresses',         sub: 'Gérez vos adresses',        bg: '#E8EAF6', route: 'Adresses'     },
  { icon: 'credit-card-outline',    label: 'Paiement',         sub: 'Modes de paiement',         bg: '#EAFBF1', route: 'Paiement'     },
  { icon: 'bell-outline',           label: 'Notifications',    sub: 'Alertes & offres',           bg: '#FFF0E6', route: 'Notifs'       },
  { icon: 'cog-outline',            label: 'Paramètres',       sub: 'Compte & confidentialité',  bg: '#F2EDE8', route: 'Settings'     },
  { icon: 'help-circle-outline',    label: 'Aide & support',   sub: 'FAQ & contact',             bg: '#E8EAF6', route: 'Help'         },
];

const ProfileScreen: React.FC<any> = ({ navigation }) => {
  const [user, setUser]   = useState<any>(null);
  const [stats, setStats] = useState({ commandes: 0, favoris: 0 });

  useEffect(() => {
    AsyncStorage.getItem('user').then(u => { if (u) setUser(JSON.parse(u)); });
  }, []);

    const handleLogout = () => {
    RNAlert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
        { text: 'Annuler', style: 'cancel' },
        {
        text: 'Déconnecter',
        style: 'destructive',
        onPress: async () => {
            try {
            await Promise.all([
                AsyncStorage.removeItem('token'),
                AsyncStorage.removeItem('user'),
            ]);
            navigation.replace('Login');
            } catch (error) {
            console.log('Erreur lors de la déconnexion:', error);
            }
        },
        },
    ]);
    };
  const initials = user
    ? `${(user.nom ?? 'U')[0]}${(user.prenom ?? '')[0] ?? ''}`.toUpperCase()
    : '?';

  return (
    <SafeAreaView style={sp.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.slate} />

      {/* Hero slate */}
      <View style={sp.hero}>
        <View style={sp.heroCircle} />
        <View style={sp.heroCircle2} />
        <View style={sp.avatarWrap}>
          <Text style={sp.avatarInitials}>{initials}</Text>
        </View>
        <Text style={sp.heroName}>{user ? `${user.nom} ${user.prenom ?? ''}`.trim() : 'Mon compte'}</Text>
        {user?.email && <Text style={sp.heroEmail}>{user.email}</Text>}
        <TouchableOpacity
          style={sp.editBtn}
          onPress={() => navigation.navigate('EditProfile')}>
          <MaterialCommunityIcons name="pencil-outline" size={13} color={COLORS.gold} />
          <Text style={sp.editBtnTxt}>Modifier le profil</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={sp.statsRow}>
        <View style={sp.stat}>
          <Text style={sp.statVal}>{stats.commandes}</Text>
          <Text style={sp.statLbl}>Commandes</Text>
        </View>
        <View style={sp.statDiv} />
        <View style={sp.stat}>
          <Text style={sp.statVal}>{stats.favoris}</Text>
          <Text style={sp.statLbl}>Favoris</Text>
        </View>
        <View style={sp.statDiv} />
        <View style={sp.stat}>
          <Text style={sp.statVal}>0</Text>
          <Text style={sp.statLbl}>Avis</Text>
        </View>
      </View>

      {/* Menu */}
      <FlatList
        data={MENU_ITEMS}
        keyExtractor={item => item.route}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={sp.menuItem}
            onPress={() => navigation.navigate(item.route as any)}
            activeOpacity={0.75}>
            <View style={[sp.menuIconWrap, { backgroundColor: item.bg }]}>
              <MaterialCommunityIcons name={item.icon} size={20} color={COLORS.slateMid} />
            </View>
            <View style={sp.menuInfo}>
              <Text style={sp.menuTitle}>{item.label}</Text>
              <Text style={sp.menuSub}>{item.sub}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.border} />
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity style={sp.logoutBtn} onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={16} color={COLORS.danger} />
            <Text style={sp.logoutTxt}>Se déconnecter</Text>
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
};

const sp = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },
  hero: {
    backgroundColor: COLORS.slate, paddingTop: SPACING.xl, paddingBottom: SPACING.xxl,
    alignItems: 'center', position: 'relative', overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.05)', top: -40, right: -30,
  },
  heroCircle2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,107,107,0.10)', bottom: -20, left: 20,
  },
  avatarWrap: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.25)', marginBottom: 10,
  },
  avatarInitials: { fontSize: 24, fontWeight: '900', color: '#fff' },
  heroName:  { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 3 },
  heroEmail: { fontSize: 11, color: 'rgba(255,255,255,0.60)', marginBottom: 10 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  editBtnTxt: { color: COLORS.goldLight, fontSize: 11, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, ...SHADOW.sm,
  },
  stat: { flex: 1, alignItems: 'center', paddingVertical: SPACING.md },
  statDiv: { width: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm },
  statVal: { fontSize: 20, fontWeight: '900', color: COLORS.gold, marginBottom: 2 },
  statLbl: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  menuIconWrap: {
    width: 40, height: 40, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  menuInfo: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  menuSub:   { fontSize: 11, color: COLORS.textMuted },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    margin: SPACING.lg, backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.md, paddingVertical: 14,
  },
  logoutTxt: { fontSize: 13, fontWeight: '800', color: COLORS.danger },
});

export { ProfileScreen };