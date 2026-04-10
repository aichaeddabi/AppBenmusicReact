// ============================================================
//  Ben Music — screens/SousCategories.tsx
//  API : GET /wsm/sCategorie/{id}/
//  Retourne : { scat[], cat, sscat[] }
//  Navigation depuis HomeScreen → onPress(categorie)
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Image, SafeAreaView,
  Animated, ScrollView,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { imageUrl } from '../services/api';

const BASE_URL = 'https://ws.benmusic.ma';

// ---- Types ------------------------------------------------
interface SousCategorie {
  id: number;
  nom?: string;
  titre?: string;
  idCategorie: number;
  image?: string;
}

interface SousSousCategorie {
  id: number;
  nom?: string;
  titre?: string;
  idSousCategorie: number;
}

interface Categorie {
  id: number;
  nom?: string;
  titre?: string;
  image?: string;
}

type RootStack = {
  SousCategories: { catId: number; catName: string };
  ProductList:    { sousCatId?: number; sousCatName?: string; catId?: number; catName?: string };
};

type Props = NativeStackScreenProps<RootStack, 'SousCategories'>;

// ---- Emojis de fallback ----------------------------------
const CATEGORY_EMOJIS: Record<string, string> = {
  guitare:'🎸', clavier:'🎹', piano:'🎹', batter:'🥁', percus:'🥁',
  vent:'🎺', trompette:'🎺', saxophone:'🎷', corde:'🎻', violon:'🎻',
  basse:'🎸', studio:'🎙️', micro:'🎙️', sono:'🔊', ampli:'🔊',
  accessoire:'🎵', ukulele:'🪕', dj:'🎧', audio:'🔊',
};

const getCatEmoji = (name: string): string => {
  const l = (name ?? '').toLowerCase();
  for (const [k, e] of Object.entries(CATEGORY_EMOJIS)) {
    if (l.includes(k)) return e;
  }
  return '🎵';
};

const BG_PALETTE = [
  COLORS.goldPale, COLORS.successBg, COLORS.infoBg,
  COLORS.slateLight, '#FEF3C7', '#FCE7F3', '#D1FAE5',
];

// ============================================================
const SousCategoriesScreen: React.FC<Props> = ({ route, navigation }) => {
  const { catId, catName } = route.params;

  const [sousCats,  setSousCats]  = useState<SousCategorie[]>([]);
  const [ssocats,   setSsocats]   = useState<SousSousCategorie[]>([]);
  const [categorie, setCategorie] = useState<Categorie | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);
  const [activeSC,  setActiveSC]  = useState<number | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const res  = await fetch(`${BASE_URL}/wsm/sCategorie/${catId}/`);
      const json = await res.json();
      if (json.codeStatut === 'OK') {
        setSousCats(json.data?.scat ?? []);
        setCategorie(json.data?.cat ?? null);
        setSsocats(json.data?.sscat ?? []);
        Animated.timing(fadeAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
      } else setError('Impossible de charger les sous-catégories.');
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  }, [catId, fadeAnim]);

  useEffect(() => { load(); }, [load]);

  // Sous-sous-catégories de la sous-cat active
  const ssocatsForActive = activeSC
    ? ssocats.filter(ss => ss.idSousCategorie === activeSC)
    : [];

  const goToProducts = (params: object) =>
    navigation.navigate('ProductList' as any, params);

  // ---- Loading / Error -------------------------------------
  if (loading) return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <Header title={catName} onBack={() => navigation.goBack()} />
      <View style={s.centered}><ActivityIndicator size="large" color={COLORS.gold} /></View>
    </SafeAreaView>
  );

  if (error) return (
    <SafeAreaView style={s.safe}>
      <Header title={catName} onBack={() => navigation.goBack()} />
      <View style={s.centered}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={COLORS.warning} />
        <Text style={s.errorTxt}>{error}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={load}>
          <Text style={s.retryTxt}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <Header title={catName} onBack={() => navigation.goBack()} count={sousCats.length} />

      <Animated.ScrollView style={{ opacity: fadeAnim }} showsVerticalScrollIndicator={false}>

        {/* ── HERO CATÉGORIE ─────────────────────────── */}
        <View style={s.hero}>
          <View style={s.heroCircle} />
          <View style={s.heroCircle2} />
          <View style={s.heroIconWrap}>
            <Text style={s.heroEmoji}>{getCatEmoji(catName)}</Text>
          </View>
          <Text style={s.heroTitle}>{catName}</Text>
          <Text style={s.heroSub}>{sousCats.length} sous-catégorie{sousCats.length > 1 ? 's' : ''}</Text>
        </View>

        {/* ── BOUTON VOIR TOUT ──────────────────────── */}
        <View style={s.sectionHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={s.accent} />
            <Text style={s.sectionTitle}>Sous-catégories</Text>
          </View>
          <TouchableOpacity
            onPress={() => goToProducts({ catId, catName })}>
            <Text style={s.seeAll}>Tout voir →</Text>
          </TouchableOpacity>
        </View>

        {/* ── GRILLE SOUS-CATÉGORIES ─────────────────── */}
        <View style={s.grid}>
          {sousCats.map((sc, i) => {
            const name = sc.nom ?? sc.titre ?? 'Catégorie';
            const emoji = getCatEmoji(name);
            const bg    = BG_PALETTE[i % BG_PALETTE.length];
            const isActive = activeSC === sc.id;
            return (
              <TouchableOpacity
                key={sc.id}
                style={[s.scCard, isActive && s.scCardActive]}
                onPress={() => {
                  // Si pas de sous-sous-cat → aller directement aux produits
                  const hasSsc = ssocats.some(ss => ss.idSousCategorie === sc.id);
                  if (hasSsc) {
                    setActiveSC(isActive ? null : sc.id);
                  } else {
                    goToProducts({ sousCatId: sc.id, sousCatName: name });
                  }
                }}
                activeOpacity={0.82}>
                <View style={[s.scImgWrap, { backgroundColor: bg }]}>
                  {sc.image ? (
                    <Image source={{ uri: imageUrl(sc.image) }} style={s.scImg} resizeMode="contain" />
                  ) : (
                    <Text style={s.scEmoji}>{emoji}</Text>
                  )}
                </View>
                <Text style={[s.scName, isActive && s.scNameActive]} numberOfLines={2}>
                  {name}
                </Text>
                {isActive && ssocats.some(ss => ss.idSousCategorie === sc.id) && (
                  <MaterialCommunityIcons name="chevron-down" size={14} color={COLORS.gold} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── SOUS-SOUS-CATÉGORIES (si actif) ─────────── */}
        {activeSC && ssocatsForActive.length > 0 && (
          <View style={s.sscSection}>
            <View style={s.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[s.accent, { backgroundColor: COLORS.slateMid }]} />
                <Text style={[s.sectionTitle, { fontSize: 14 }]}>
                  {sousCats.find(sc => sc.id === activeSC)?.nom ?? 'Sous-catégorie'}
                </Text>
              </View>
            </View>
            {ssocatsForActive.map(ss => {
              const ssName = ss.nom ?? ss.titre ?? 'Sous-catégorie';
              return (
                <TouchableOpacity
                  key={ss.id}
                  style={s.sscItem}
                  onPress={() => goToProducts({
                    sousCatId: ss.id,
                    sousCatName: ssName,
                  })}
                  activeOpacity={0.8}>
                  <View style={s.sscIconWrap}>
                    <MaterialCommunityIcons name="subdirectory-arrow-right" size={16} color={COLORS.slateMid} />
                  </View>
                  <Text style={s.sscName}>{ssName}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.textMuted} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── ALLER AUX PRODUITS ─────────────────────── */}
        <TouchableOpacity
          style={s.viewAllBtn}
          onPress={() => goToProducts({ catId, catName })}
          activeOpacity={0.85}>
          <MaterialCommunityIcons name="view-grid" size={18} color="#fff" />
          <Text style={s.viewAllBtnTxt}>Voir tous les produits {catName}</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

// ---- Header helper ----------------------------------------
const Header = ({ title, onBack, count }: { title: string; onBack: () => void; count?: number }) => (
  <View style={s.header}>
    <TouchableOpacity style={s.backBtn} onPress={onBack}>
      <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textPrimary} />
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <Text style={s.headerTitle}>{title}</Text>
      {count !== undefined && (
        <Text style={s.headerCount}>{count} sous-catégorie{count > 1 ? 's' : ''}</Text>
      )}
    </View>
  </View>
);

// ---- Styles -----------------------------------------------
const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: COLORS.bgPage },
  centered:{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, ...SHADOW.sm,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  headerCount: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },

  // Hero
  hero: {
    backgroundColor: COLORS.slate, paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg, alignItems: 'center',
    position: 'relative', overflow: 'hidden',
  },
  heroCircle:  { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.04)', right: -25, top: -25 },
  heroCircle2: { position: 'absolute', width: 90,  height: 90,  borderRadius: 45, backgroundColor: 'rgba(23,74,115,0.35)',   left: 20,  bottom: -20 },
  heroIconWrap: {
    width: 64, height: 64, borderRadius: 18,
    backgroundColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)',
  },
  heroEmoji:  { fontSize: 30 },
  heroTitle:  { fontFamily: 'PlayfairDisplay-Bold', fontSize: 20, color: '#fff', marginBottom: 4 },
  heroSub:    { fontSize: 12, color: 'rgba(255,255,255,0.55)' },

  // Section header
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    marginTop: SPACING.xl,
  },
  accent:       { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  seeAll:       { fontSize: 12, color: COLORS.gold, fontWeight: '700' },

  // Grid SC
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg, gap: SPACING.md,
  },
  scCard: {
    width: '30%',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: SPACING.sm, alignItems: 'center', gap: 7,
    ...SHADOW.sm,
  },
  scCardActive: { borderColor: COLORS.gold, backgroundColor: COLORS.goldPale },
  scImgWrap: {
    width: '100%', height: 64, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  scImg:       { width: '80%', height: '80%' },
  scEmoji:     { fontSize: 28 },
  scName:      { fontSize: 10, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', lineHeight: 14 },
  scNameActive:{ color: COLORS.goldDark },

  // SSC Section
  sscSection: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  sscItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  sscIconWrap: {
    width: 30, height: 30, borderRadius: RADIUS.sm,
    backgroundColor: COLORS.slateLight, alignItems: 'center', justifyContent: 'center',
  },
  sscName: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },

  // CTA button
  viewAllBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.gold,
    marginHorizontal: SPACING.lg, marginTop: SPACING.xl,
    borderRadius: RADIUS.md, paddingVertical: 14,
    ...SHADOW.md,
  },
  viewAllBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },

  // States
  errorTxt:  { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn:  { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt:  { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default SousCategoriesScreen;