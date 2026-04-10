import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, ScrollView,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import ProductCard from '../components/ProductCard';

const BASE_URL = 'https://ws.benmusic.ma';

interface Props { navigation: any }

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

const PopulairesList: React.FC<Props> = ({ navigation }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [marques, setMarques] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [minPriceApi, setMinPriceApi] = useState(0);
  const [maxPriceApi, setMaxPriceApi] = useState(10000);
  const [showFilters, setShowFilters] = useState(false);

  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS);
  const [temp, setTemp] = useState<Filters>(DEFAULT_FILTERS);

  const isMount = useRef(true);

  // ----------- Fetch produits populaires -----------
  const fetchPopulaires = useCallback(async () => {
    setLoading(true);
    try {
      // Ici on peut filtrer par tri spécifique "populaires"
      let url = `${BASE_URL}/wsm/produit/?tri=populaires`
        + `&minMaxPrice=${applied.priceRange[0]},${applied.priceRange[1]}`;
      if (applied.marque) url += `&mrk[]=${applied.marque}`;
      if (applied.disp.length > 0)
        url += applied.disp.map(d => `&disp[]=${d}`).join('');

      const res  = await fetch(url);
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
  }, [applied]);

  useEffect(() => {
    fetchPopulaires();
  }, [fetchPopulaires]);

  const applyFilters = () => {
    setApplied({ ...temp });
    setShowFilters(false);
  };

  const resetFilters = () => {
    const reset: Filters = { ...DEFAULT_FILTERS, priceRange: [minPriceApi, maxPriceApi] };
    setTemp(reset);
    setApplied(reset);
    setShowFilters(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgPage }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.md, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: COLORS.border }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: SPACING.md }}>
          <Text style={{ fontSize: 22, color: COLORS.gold }}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: COLORS.textPrimary }}>Populaires</Text>
          <Text style={{ fontSize: 12, color: COLORS.textMuted }}>{products.length} articles</Text>
        </View>
      </View>

      {/* FlatList produits */}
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
              onPress={p =>
                navigation.navigate('ProductDetail', {
                  id: p.obj.id,
                  name: p.obj.titre ?? 'Produit',
                })
              }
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

export default PopulairesList;
