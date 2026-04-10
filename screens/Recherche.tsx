import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  Platform,
  Modal,
  Image,
} from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Slider from '@react-native-community/slider';
import { imageUrl } from '../services/api';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import { COLORS, SPACING, RADIUS, SHADOW } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';
const LIMIT = 10;

const CATEGORY_IMAGES: Record<string, any> = {
  autre: require('../assets/categories/autre.png'),
  batteur: require('../assets/categories/batteur.png'),
  clavier: require('../assets/categories/clavier.png'),
  dj: require('../assets/categories/djLight.png'),
  audio: require('../assets/categories/ecouteurs.png'),
  guitariste: require('../assets/categories/guitariste.png'),
  vent: require('../assets/categories/vent.png'),
};

const getCategoryImage = (name: string) => {
  const lower = (name ?? '').toLowerCase();
  for (const key in CATEGORY_IMAGES) {
    if (lower.includes(key)) return CATEGORY_IMAGES[key];
  }
  return CATEGORY_IMAGES.autre;
};

const Recherche = ({ navigation }: any) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [categories, setCategories] = useState<any[]>([]);
  const [marques, setMarques] = useState<any[]>([]);

  const [minPriceApi, setMinPriceApi] = useState(0);
  const [maxPriceApi, setMaxPriceApi] = useState(1000);
  const [priceRange, setPriceRange] = useState([0, 1000]);

  const [selectedCat, setSelectedCat] = useState<any>(null);
  const [selectedMarque, setSelectedMarque] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['60%', '90%'], []);

  const searchProducts = async (newSearch = false) => {
    if (!query) return;

    if (newSearch) {
      setPage(1);
      setResults([]);
    }

    setLoading(true);

    try {
      const url =
        `${BASE_URL}/wsm/search?key=${query}` +
        `&page=${newSearch ? 1 : page}` +
        `&limit=${LIMIT}` +
        `&min=${priceRange[0]}` +
        `&max=${priceRange[1]}` +
        (selectedCat ? `&cat=${selectedCat}` : '') +
        (selectedMarque ? `&marque=${selectedMarque}` : '');

      const res = await fetch(url);
      const data = await res.json();

      if (data.codeStatut === 'OK') {
        const newData = Object.values(data.data.article ?? []);

        setResults(prev => (newSearch ? newData : [...prev, ...newData]));
        setHasMore(newData.length === LIMIT);

        setCategories(data.data.catAff ?? []);
        setMarques(data.data.marque ?? []);

        setMinPriceApi(data.data.minPrice ?? 0);
        setMaxPriceApi(data.data.maxPrice ?? 1000);

        if (newSearch) {
          setPriceRange([
            data.data.minPrice ?? 0,
            data.data.maxPrice ?? 1000,
          ]);
        }
      }
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (query) searchProducts(true);
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (page > 1) searchProducts();
  }, [page]);

  const loadMore = () => {
    if (!loading && hasMore) setPage(p => p + 1);
  };

  const openFilters = () => {
    Platform.OS === 'web'
      ? setShowFilters(true)
      : bottomSheetRef.current?.expand();
  };

  const closeFilters = () => {
    Platform.OS === 'web'
      ? setShowFilters(false)
      : bottomSheetRef.current?.close();
  };

  const resetFilters = () => {
    setSelectedCat(null);
    setSelectedMarque(null);
    setPriceRange([
      minPriceApi !== 0 ? minPriceApi : 0,
      maxPriceApi !== 0 ? maxPriceApi : 1000,
    ]);
  };


  const FiltersContent = () => (
    <ScrollView style={s.sheet}>
      <View style={s.filterHeader}>
        <Text style={s.sheetTitle}>Filtres</Text>
        <TouchableOpacity onPress={resetFilters}>
          <Text style={{ color: COLORS.gold }}>Reset</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.section}>Prix</Text>
      <Text>{priceRange[0]} - {priceRange[1]} DH</Text>
      <Slider
        minimumValue={minPriceApi}
        maximumValue={maxPriceApi}
        value={priceRange[1]}
        minimumTrackTintColor={COLORS.gold} 
        maximumTrackTintColor="#ccc"
        thumbTintColor={COLORS.gold} 
        onValueChange={v => setPriceRange([priceRange[0], Math.floor(v)])}
      />


      <Text style={s.section}>Catégories</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map((c, i) => {
          const active = selectedCat === c.cat.id;
          return (
            <TouchableOpacity
              key={i}
              onPress={() => setSelectedCat(c.cat.id)}
              style={s.catItem}
            >
              <View style={[s.iconBox, active && s.iconBoxActive]}>
                <Image source={getCategoryImage(c.cat.nom)} style={s.iconImg} />
              </View>
              <Text style={[s.label, active && s.labelActive]}>{c.cat.nom}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={s.section}>Marques</Text>
      <View style={s.marquesContainer}>
        {marques.map((m, i) => {
          const active = selectedMarque === m.id;
          return (
            <TouchableOpacity
              key={m.id}
              style={[s.marqueChip, active && s.chipActive]}
              onPress={() => setSelectedMarque(m.id)}
            >
              {m.logo ? (
                <Image source={{ uri: imageUrl(m.logo) }} style={s.marqueImg} />
              ) : (
                <Text style={s.marqueText} numberOfLines={2}>
                  {m.nom || m.titre}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={s.apply} onPress={() => {
        closeFilters();
        searchProducts(true);
      }}>
        <Text style={{ color: '#fff' }}>Appliquer</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.searchRow}>
        <View style={{ flex: 1 }}>
          <SearchBar
            onSearch={q => { setQuery(q); searchProducts(true); }}
            onClear={() => { setQuery(''); setResults([]); }}
          />
        </View>
        <TouchableOpacity style={s.filterBtn} onPress={openFilters}>
          <MaterialCommunityIcons name="tune" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* LIST OR EMPTY */}
      <View style={{ flex: 15 }}>
        {results.length === 0 && !loading ? (
          <View style={[s.emptyWrap, { flex: 1 }]}>
            <View style={s.emptyIcon}>
              <MaterialCommunityIcons name="magnify" size={48} color={COLORS.textMuted} />
            </View>
            <Text style={s.emptyTitle}>
              {query.length === 0 ? 'Commencez votre recherche' : 'Aucun résultat'}
            </Text>
            <Text style={s.emptySub}>
              {query.length === 0 ? "Tapez le nom d'un produit pour le trouver" : 'Essayez un autre mot-clé'}
            </Text>
            <TouchableOpacity style={s.shopBtn} onPress={() => navigation.navigate('Home')}>
              <Text style={s.shopBtnTxt}>Explorer le catalogue</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={results}
            numColumns={2}
            keyExtractor={(_, i) => i.toString()}
            contentContainerStyle={{ padding: 10, flexGrow: results.length > 0 ? 1 : 0 }}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            renderItem={({ item }) => (
              <View style={{ width: '48%',    marginBottom: 18 }}>
                <ProductCard
                  item={item}
                  style={{ width: '100%' }}
                  onPress={p =>
                    navigation.navigate('ProductDetail', {
                      id: p.obj.id,
                      name: p.obj.titre ?? 'Produit',
                    })
                  }
                />
              </View>
            )}
            onEndReached={loadMore}
            ListFooterComponent={() => {
              if (loading) return <ActivityIndicator />;
              if (hasMore) return (
                <TouchableOpacity onPress={loadMore} style={{ padding: 15 }}>
                  <Text style={{ textAlign: 'center' }}>Voir plus</Text>
                </TouchableOpacity>
              );
              return null;
            }}
          />
        )}
      </View>

      {/* FILTER */}
      {Platform.OS !== 'web' ? (
        <BottomSheet ref={bottomSheetRef} index={-1} snapPoints={snapPoints}>
          <FiltersContent />
        </BottomSheet>
      ) : (
        <Modal visible={showFilters}>
          <FiltersContent />
        </Modal>
      )}
    </SafeAreaView>
  );
};

// Styles (inchangés sauf marquesContainer et marqueChip)
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgPage },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: '#fff',
    ...SHADOW.sm,
  },
  filterBtn: {
    marginLeft: 8,
    marginTop: 8,
    backgroundColor: COLORS.gold,
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.md,
  },

  filterChip: {
    backgroundColor: '#eee',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },

  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.goldPale,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 4 },
  shopBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.full,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 12,
  },
  shopBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },

  marquesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxHeight: 550,
    overflow: 'scroll',
  },
  marqueChip: {
    width: '19%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 8,
    marginRight: '1%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: COLORS.gold,
    borderWidth: 2,
  },
  marqueImg: { width: '80%', height: '80%', resizeMode: 'contain' },
  marqueText: { fontSize: 10, color: COLORS.textSecondary, textAlign: 'center', fontWeight: '700' },

  /************** */


  sheet: {
    padding: SPACING.lg,
    backgroundColor: '#fff',
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },

  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },

  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },

  section: {
    marginTop: SPACING.md,
    fontWeight: '700',
    fontSize: 16,
    color: COLORS.textPrimary,
  },

  catItem: { alignItems: 'center', marginRight: SPACING.md },
  iconBox: {
    width: 70,
    height: 70,
    backgroundColor: '#f2f2f2',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  iconBoxActive: { borderWidth: 2, borderColor: COLORS.gold },
  iconImg: { width: 60, height: 60, resizeMode: 'contain' },
  label: { fontSize: 12, marginTop: 5, color: COLORS.textMuted },
  labelActive: { color: COLORS.gold, fontWeight: '700' },

  
  apply: {
    backgroundColor: COLORS.gold,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },

  resetSearch: { marginTop: SPACING.sm },
  resetText: { color: COLORS.gold, fontWeight: '600' },

  floating: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: COLORS.gold,
    width: 55,
    height: 55,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.md,
  },

  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },

  chip: {
    width: 80, // largeur fixe pour que l'image ait de la place
    height: 80, // hauteur fixe
    backgroundColor: '#eee',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    padding: 8,
  },

  
});


export default Recherche;
