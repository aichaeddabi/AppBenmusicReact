// ============================================================
//  Ben Music — screens/Marques.tsx
//  API : GET /wsm/marques/?key=xxx
//  Retourne : { marque[], resultat[{cles, marque[]}] }
// ============================================================

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Image, SafeAreaView,
  SectionList, TextInput, Platform, Animated,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { imageUrl } from '../services/api';

const BASE_URL = 'https://ws.benmusic.ma';

// ---- Types ------------------------------------------------
interface Marque {
  id: number;
  titre: string;
  image?: string;
  logo?: string;
  description?: string;
}

interface ResultatLettre {
  cles: string;
  marque: Marque[];
}

interface MarquesData {
  marque: Marque[];
  resultat: ResultatLettre[];
}

// ---- Helpers ----------------------------------------------
const getLogoUrl = (m: Marque): string | null => {
  if (m.logo)  return imageUrl(m.logo);
  if (m.image) return imageUrl(m.image);
  return null;
};

const getInitials = (titre: string): string =>
  (titre ?? '?')[0].toUpperCase();

const BG_COLORS = [
  '#d4e5ff','#ECFDF5','#FEF3C7','#FEE2E2',
  '#E0E7FF','#FCE7F3','#D1FAE5','#EDE9FE',
];

const getColorForLetter = (char: string): string => {
  const idx = char.charCodeAt(0) % BG_COLORS.length;
  return BG_COLORS[idx];
};

// ============================================================
const MarquesScreen: React.FC<any> = ({ navigation }) => {
  const [data,      setData]      = useState<MarquesData | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);
  const [search,    setSearch]    = useState('');
  const [searching, setSearching] = useState(false);
  const [viewMode,  setViewMode]  = useState<'grid' | 'alpha'>('grid');
  const debounce    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionRef  = useRef<SectionList>(null);
  const fadeAnim    = useRef(new Animated.Value(0)).current;

  // ---- Fetch -----------------------------------------------
  const load = useCallback(async (key = '') => {
    try {
      key ? setSearching(true) : setLoading(true);
      setError(null);
      const url = `${BASE_URL}/wsm/marques/${key ? `?key=${encodeURIComponent(key)}` : ''}`;
      const res  = await fetch(url);
      const json = await res.json();
      if (json.codeStatut === 'OK') {
        setData(json.data);
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      } else setError('Impossible de charger les marques.');
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, [fadeAnim]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (text: string) => {
    setSearch(text);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => load(text), 350);
  };

  // ---- Sections pour SectionList ---------------------------
  const sections = (data?.resultat ?? [])
    .filter(r => r.marque.length > 0)
    .map(r => ({ title: r.cles, data: r.marque }));

  const goToProduct = (marque: Marque) =>
    navigation.navigate('ProductList' as any, {
      marqueId: marque.id,
      marqueName: marque.titre,
    });

  // ---- Render item (grid) ----------------------------------
  const renderGridItem = ({ item }: { item: Marque }) => {
    const logoUrl = getLogoUrl(item);
    const bgColor = getColorForLetter(item.titre?.[0] ?? 'A');
    return (
      <TouchableOpacity style={s.gridCard} onPress={() => goToProduct(item)} activeOpacity={0.8}>
        <View style={[s.gridImgWrap, { backgroundColor: bgColor }]}>
          {logoUrl ? (
            <Image source={{ uri: logoUrl }} style={s.gridImg} resizeMode="contain" />
          ) : (
            <Text style={s.gridInitial}>{getInitials(item.titre)}</Text>
          )}
        </View>
        <Text style={s.gridName} numberOfLines={2}>{item.titre}</Text>
        <MaterialCommunityIcons name="chevron-right" size={14} color={COLORS.textMuted} style={{ alignSelf: 'center' }} />
      </TouchableOpacity>
    );
  };

  // ---- Render item (alpha) ---------------------------------
  const renderAlphaItem = ({ item }: { item: Marque }) => {
    const logoUrl = getLogoUrl(item);
    const bgColor = getColorForLetter(item.titre?.[0] ?? 'A');
    return (
      <TouchableOpacity style={s.alphaItem} onPress={() => goToProduct(item)} activeOpacity={0.8}>
        <View style={[s.alphaImgWrap, { backgroundColor: bgColor }]}>
          {logoUrl ? (
            <Image source={{ uri: logoUrl }} style={s.alphaImg} resizeMode="contain" />
          ) : (
            <Text style={s.alphaInitial}>{getInitials(item.titre)}</Text>
          )}
        </View>
        <Text style={s.alphaName} numberOfLines={1}>{item.titre}</Text>
        <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.textMuted} />
      </TouchableOpacity>
    );
  };

  // ---- States ----------------------------------------------
  if (loading) return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <View style={s.header}><Text style={s.headerTitle}>Nos marques</Text></View>
      <View style={s.centered}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={s.loadingTxt}>Chargement des marques…</Text>
      </View>
    </SafeAreaView>
  );

  if (error) return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}><Text style={s.headerTitle}>Nos marques</Text></View>
      <View style={s.centered}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={COLORS.warning} />
        <Text style={s.errorTxt}>{error}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => load()}>
          <Text style={s.retryTxt}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const totalMarques = data?.marque.length ?? 0;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />

      {/* ── HEADER ─────────────────────────────────────── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>Nos marques</Text>
          <Text style={s.headerCount}>{totalMarques} marque{totalMarques > 1 ? 's' : ''}</Text>
        </View>
        {/* Toggle vue */}
        <TouchableOpacity
          style={s.viewToggle}
          onPress={() => setViewMode(v => v === 'grid' ? 'alpha' : 'grid')}>
          <MaterialCommunityIcons
            name={viewMode === 'grid' ? 'format-list-text' : 'view-grid'}
            size={20} color={COLORS.gold}
          />
        </TouchableOpacity>
      </View>

      {/* ── SEARCH BAR ─────────────────────────────────── */}
      <View style={s.searchWrap}>
        <View style={s.searchBox}>
          <MaterialCommunityIcons name="magnify" size={18} color={COLORS.textMuted} />
          <TextInput
            style={s.searchInput}
            placeholder="Rechercher une marque…"
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={handleSearch}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          {searching && <ActivityIndicator size="small" color={COLORS.gold} />}
          {search.length > 0 && !searching && (
            <TouchableOpacity onPress={() => { setSearch(''); load(); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── CONTENU ─────────────────────────────────────── */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>

        {/* VUE GRILLE */}
        {viewMode === 'grid' && (
          <FlatList
            data={search ? data?.marque ?? [] : data?.marque ?? []}
            numColumns={3}
            keyExtractor={(item, i) => `mg-${item.id ?? i}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.gridList}
            columnWrapperStyle={{ gap: SPACING.sm }}
            ListEmptyComponent={
              <View style={s.emptyWrap}>
                <MaterialCommunityIcons name="music-note-off" size={44} color={COLORS.textMuted} />
                <Text style={s.emptyTxt}>Aucune marque trouvée</Text>
              </View>
            }
            renderItem={renderGridItem}
          />
        )}

        {/* VUE ALPHABÉTIQUE */}
        {viewMode === 'alpha' && (
          <SectionList
            ref={sectionRef}
            sections={sections}
            keyExtractor={(item, i) => `ma-${item.id ?? i}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 32 }}
            stickySectionHeadersEnabled
            renderSectionHeader={({ section: { title } }) => (
              <View style={s.alphaHeader}>
                <Text style={s.alphaHeaderTxt}>{title}</Text>
              </View>
            )}
            renderItem={renderAlphaItem}
            ListEmptyComponent={
              <View style={s.emptyWrap}>
                <MaterialCommunityIcons name="music-note-off" size={44} color={COLORS.textMuted} />
                <Text style={s.emptyTxt}>Aucune marque trouvée</Text>
              </View>
            }
          />
        )}
      </Animated.View>
    </SafeAreaView>
  );
};

// ---- Styles -----------------------------------------------
const s = StyleSheet.create({
  safe:    { flex: 1, alignItems: 'center', backgroundColor: COLORS.bgPage },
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
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.3 },
  headerCount: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500', marginTop: 1 },
  viewToggle: {
    width: 36, height: 36, borderRadius: RADIUS.full,
    backgroundColor: COLORS.goldPale, borderWidth: 1, borderColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
  },

  searchWrap: { padding: SPACING.lg, paddingBottom: SPACING.md, backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgInput, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 46,
  },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },

  // Grid
  gridList: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  gridCard: {
    flex: 1, backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.sm, alignItems: 'center', gap: 6,
    ...SHADOW.sm,
  },
  gridImgWrap: {
    width: '100%', height: 64, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  gridImg:     { width: '80%', height: '80%' },
  gridInitial: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  gridName:    { fontSize: 10, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', lineHeight: 14 },

  // Alpha
  alphaHeader: {
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: SPACING.lg, paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  alphaHeaderTxt: { fontSize: 13, fontWeight: '800', color: COLORS.gold },
  alphaItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  alphaImgWrap: {
    width: 46, height: 46, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  alphaImg:     { width: 38, height: 38 },
  alphaInitial: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  alphaName:    { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },

  // Empty / Error
  emptyWrap: { alignItems: 'center', padding: SPACING.xxxl, gap: 12 },
  emptyTxt:  { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
  loadingTxt:{ color: COLORS.textMuted, fontSize: 13, marginTop: 8 },
  errorTxt:  { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn:  { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt:  { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default MarquesScreen;