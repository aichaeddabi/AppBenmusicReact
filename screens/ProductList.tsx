import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import ProductCard from '../components/ProductCard';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const BASE_URL = 'https://ws.benmusic.ma';

interface Props { navigation: any; route: any }

type Filters = {
  tri: string;
  marque: any;
  disp: number[];
  priceRange: [number, number];
};

const DEFAULT_FILTERS: Filters = {
  tri: 'dateDESC',
  marque: null,
  disp: [],
  priceRange: [0, 10000],
};

const ProductListScreen: React.FC<Props> = ({ navigation, route }) => {
  const { categorie = 'ALL', marqueId = 'ALL' } = route.params ?? {};
  const [products, setProducts] = useState<any[]>([]);
  const [marques, setMarques] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [minPriceApi, setMinPriceApi] = useState(0);
  const [maxPriceApi, setMaxPriceApi] = useState(10000);
  const [showFilters, setShowFilters] = useState(false);

  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS);
  const [temp, setTemp] = useState<Filters>(DEFAULT_FILTERS);
  const isMount = useRef(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let url = `${BASE_URL}/wsm/produit/${categorie}/?tri=${applied.tri}`
        + `&minMaxPrice=${applied.priceRange[0]},${applied.priceRange[1]}`;

      if (marqueId !== 'ALL') url += `&mrk[]=${marqueId}`;
      if (applied.disp.length > 0) url += applied.disp.map(d => `&disp[]=${d}`).join('');

      const res = await fetch(url);
      const data = await res.json();

      if (data.codeStatut === 'OK') {
        setProducts(Object.values(data.data.articles ?? []));
        setMarques(data.data.listMarque ? Object.values(data.data.listMarque) : []);

        if (isMount.current) {
          setMinPriceApi(data.data.minPrice ?? 0);
          setMaxPriceApi(data.data.maxPrice ?? 10000);
          isMount.current = false;
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [applied, categorie, marqueId]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const applyFilters = () => { setApplied({ ...temp }); setShowFilters(false); };
  const resetFilters = () => {
    const reset: Filters = { ...DEFAULT_FILTERS, priceRange: [minPriceApi, maxPriceApi] };
    setTemp(reset);
    setApplied(reset);
    setShowFilters(false);
  };
  const openFilters = () => setShowFilters(true);

  return (
    <View style={s.page}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerRow}>
          <TouchableOpacity style={s.filterBtn} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="chevron-left" size={22} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={s.title}>Produits</Text>
            <Text style={s.subtitle}>{products.length} articles</Text>
          </View>
          <TouchableOpacity style={s.filterBtn} onPress={openFilters}>
            <MaterialCommunityIcons name="tune" size={22}  />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters panel */}
      {showFilters && (
        <View style={s.filterPanel}>
          <Text style={s.filterSectionLabel}>Prix (DH)</Text>
          <Text style={s.priceText}>
            {Math.round(temp.priceRange[0])} — {Math.round(temp.priceRange[1])} DH
          </Text>
          <Slider
            minimumValue={minPriceApi}
            maximumValue={maxPriceApi}
            value={temp.priceRange[1]}
            step={100}
            minimumTrackTintColor={COLORS.gold}
            maximumTrackTintColor={COLORS.border}
            thumbTintColor={COLORS.gold}
            onValueChange={v => setTemp(prev => ({ ...prev, priceRange: [prev.priceRange[0], Math.floor(v)] }))}
          />

          <Text style={s.filterSectionLabel}>Marque</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {marques.map((m, i) => {
              const active = temp.marque === m.id;
              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => setTemp(prev => ({ ...prev, marque: active ? null : m.id }))}
                  style={[s.chip, active && s.chipActive]}
                >
                  <Text style={{ color: active ? '#fff' : COLORS.textMuted, fontSize: 12 }}>
                    {m.titre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={s.filterSectionLabel}>Disponibilité</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[{ label: 'Disponible', val: 1 }, { label: 'Commande', val: 0 }, { label: 'Rupture', val: 3 }, { label: 'Fin série', val: 4 }].map(d => {
              const active = temp.disp.includes(d.val);
              return (
                <TouchableOpacity
                  key={d.val}
                  onPress={() => setTemp(prev => ({
                    ...prev,
                    disp: active ? prev.disp.filter(x => x !== d.val) : [...prev.disp, d.val]
                  }))}
                  style={[s.chip, active && s.chipActive]}
                >
                  <Text style={{ color: active ? '#fff' : COLORS.textMuted, fontSize: 12 }}>{d.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={s.filterSectionLabel}>Trier par</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[{ label: 'Récent', val: 'dateDESC' }, { label: 'Ancien', val: 'dateASC' }, { label: 'Prix ↑', val: 'prixASC' }, { label: 'Prix ↓', val: 'prixDESC' }].map(t => {
              const active = temp.tri === t.val;
              return (
                <TouchableOpacity
                  key={t.val}
                  onPress={() => setTemp(prev => ({ ...prev, tri: t.val }))}
                  style={[s.chip, active && s.chipActive]}
                >
                  <Text style={{ color: active ? '#fff' : COLORS.textMuted, fontSize: 12 }}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={s.filterActions}>
            <TouchableOpacity style={s.btnReset} onPress={resetFilters}>
              <Text style={{ color: COLORS.textMuted, fontWeight: '600' }}>Réinitialiser</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnApply} onPress={applyFilters}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Appliquer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Product list */}
      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ padding: SPACING.md, paddingBottom: 90 }}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={({ item }) => (
          <View style={{ width: '48%', marginBottom: 18 }}>
            <ProductCard
              item={item}
              style={{ width: '100%' }}
              onPress={p => navigation.navigate('ProductDetail', { id: p.obj.id, name: p.obj.titre })}
            />
          </View>
        )}
        ListFooterComponent={() =>
          loading ? <ActivityIndicator size="large" color={COLORS.gold} style={{ marginVertical: 20 }} /> : null
        }
      />
    </View>
  );
};

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bgPage },
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },

    title:    { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  subtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  filterBtn: {
    width: 36, height: 36, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  banner: {
    margin: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.gold,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTag:   { fontSize: 10, fontWeight: '700', color: COLORS.goldLight, letterSpacing: 1, marginBottom: 4 },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  bannerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  filterPanel: {
    backgroundColor: '#fff',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
    padding: SPACING.md,
  },
  filterSectionLabel: {
    fontSize: 11, fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  priceText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  chipActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  filterActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  btnReset: {
    flex: 1, padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  btnApply: {
    flex: 1, padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
  },
});

export default ProductListScreen;
