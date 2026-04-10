// ============================================================
//  Ben Music — screens/ProductDetailScreen.tsx
//  Thème CORAL & SLATE
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, FlatList, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator, Image,
  Platform, SafeAreaView, Dimensions,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getProductDetail, imageUrl, effectivePrice, discountPercent } from '../services/api';
import ProductCard from '../components/ProductCard';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import RenderHTML from 'react-native-render-html';
import { useWindowDimensions } from 'react-native';

type RootStack = {
  ProductDetail: { id: number; name: string };
  ProductList:   { catId: number; catName: string };
};
type Props = NativeStackScreenProps<RootStack, 'ProductDetail'>;

const { width } = Dimensions.get('window');

const ProductDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id } = route.params;
  const [data,       setData]       = useState<any>(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [activeImg,  setActiveImg]  = useState(0);
  const [qty,        setQty]        = useState(1);
  const [isFav,      setIsFav]      = useState(false);
  const [activeColor,setActiveColor]= useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getProductDetail(id);
      if (res.codeStatut === 'OK') {
        setData(res.data);
        if (res.data?.article?.colors?.length > 0)
          setActiveColor(res.data.article.colors[0].id);
      } else setError('Produit introuvable.');
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <SafeAreaView style={s.safe}>
      <View style={s.centered}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    </SafeAreaView>
  );

  if (error || !data) return (
    <SafeAreaView style={s.safe}>
      <View style={s.centered}>
        <Text style={s.errorTxt}>{error ?? 'Erreur'}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={load}>
          <Text style={s.retryTxt}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const { article, promotion = [] } = data;
  const { obj, img = [], prix, prixPromo, colors = [], cat, marque } = article;
  const images: any[] = Array.isArray(img) ? img : [];
  const effectivePrix = prixPromo && prixPromo > 0 && prixPromo < prix ? prixPromo : prix;
  const discount      = prixPromo && prixPromo < prix
    ? discountPercent(prix, prixPromo) : null;

  const dispInfo = (() => {
    switch (obj?.disp) {
      case 1:  return { label: 'En stock',      color: COLORS.success,   bg: COLORS.successBg };
      case 0:  return { label: 'Sur commande',  color: COLORS.warning,   bg: COLORS.warningBg };
      case 3:  return { label: 'Rupture',       color: COLORS.danger,    bg: COLORS.dangerBg  };
      case 4:  return { label: 'Fin de série',  color: COLORS.textMuted, bg: COLORS.bgSurface };
      default: return { label: 'En stock',      color: COLORS.success,   bg: COLORS.successBg };
    }
  })();

  const COLOR_PALETTE = ['#C1440E','#2C2C2C','#F5F0E8','#1A3A5C','#2A7A3B','#8B4513'];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPage} />

      {/* ── HEADER ACTIONS ─────────────────────────────── */}
      <View style={s.topBar}>
        <TouchableOpacity style={s.topBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="chevron-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={s.topTitle} numberOfLines={1}>
          {obj?.titre ?? 'Détail produit'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={s.topBtn} onPress={() => setIsFav(!isFav)}>
            <MaterialCommunityIcons
              name={isFav ? 'heart' : 'heart-outline'}
              size={20}
              color={isFav ? COLORS.danger : COLORS.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.topBtn}
            onPress={() => navigation.navigate('Panier' as any)}>
            <MaterialCommunityIcons name="cart-outline" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── GALERIE ─────────────────────────────────── */}
        <View style={s.gallery}>
          <Image
            source={{
              uri: images[activeImg]
                ? imageUrl(images[activeImg].urlImg ?? images[activeImg].urlImgMin ?? '')
                : 'https://ws.benmusic.ma/bundles/ST/backoffice/images/noimage.jpg',
            }}
            style={s.mainImg}
            resizeMode="contain"
          />
          {discount !== null && (
            <View style={s.discountBadge}>
              <Text style={s.discountBadgeTxt}>-{discount}%</Text>
            </View>
          )}
        </View>

        {/* Thumbnails */}
        {images.length > 1 && (
          <FlatList
            data={images}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => `th-${i}`}
            contentContainerStyle={s.thumbList}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[s.thumb, activeImg === index && s.thumbActive]}
                onPress={() => setActiveImg(index)}>
                <Image
                  source={{ uri: imageUrl(item.urlImgMin ?? item.urlImg ?? '') }}
                  style={s.thumbImg}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            )}
          />
        )}

        {/* ── INFO PRODUIT ─────────────────────────────── */}
        <View style={s.infoBlock}>
          {/* Marque */}
          {marque?.titre && (
            <Text style={s.brandName}>{marque.titre}</Text>
          )}

          {/* Titre */}
          <Text style={s.productTitle}>{obj?.titre ?? 'Produit'}</Text>

          {/* Prix */}
          <View style={s.priceRow}>
            <Text style={s.price}>{effectivePrix?.toLocaleString('fr-MA')} MAD</Text>
            {prixPromo && prixPromo < prix && (
              <Text style={s.oldPrice}>{prix?.toLocaleString('fr-MA')}</Text>
            )}
            {discount !== null && (
              <View style={s.saveBadge}>
                <Text style={s.saveBadgeTxt}>-{discount}%</Text>
              </View>
            )}
          </View>

          {/* Disponibilité */}
          <View style={s.dispRow}>
            <View style={[s.dispDot, { backgroundColor: dispInfo.color }]} />
            <Text style={[s.dispTxt, { color: dispInfo.color }]}>{dispInfo.label}</Text>
          </View>

          {/* Catégorie */}
          {cat?.nom && (
            <View style={s.catPill}>
              <MaterialCommunityIcons name="tag-outline" size={12} color={COLORS.slateMid} />
              <Text style={s.catPillTxt}>{cat.nom}</Text>
            </View>
          )}

          {/* Couleurs */}
          {colors.length > 0 && (
            <>
              <Text style={s.subTitle}>Couleur</Text>
              <View style={s.colorsRow}>
                {colors.map((c: any, i: number) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      s.colorDot,
                      { backgroundColor: COLOR_PALETTE[i % COLOR_PALETTE.length] },
                      activeColor === c.id && s.colorDotActive,
                    ]}
                    onPress={() => setActiveColor(c.id)}
                  />
                ))}
              </View>
            </>
          )}

          {/* Description */}

          {obj?.description && (
            <>
              <Text style={s.subTitle}>Description</Text>
              <RenderHTML
                source={{ html: obj.description }}
              />
            </>
          )}
        </View>

        {/* ── PRODUITS SIMILAIRES ─────────────────────── */}
        {promotion.length > 0 && (
          <View style={{ marginTop: SPACING.xxl }}>
            <View style={s.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={s.accent} />
                <Text style={s.sectionTitle}>Produits similaires</Text>
              </View>
            </View>
            <FlatList
              data={promotion}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => `sim-${i}`}
              contentContainerStyle={{ paddingHorizontal: SPACING.lg }}
              renderItem={({ item }) => (
                <ProductCard
                  item={item}
                  onPress={p => navigation.push('ProductDetail', {
                    id: p.obj.id, name: p.obj.titre ?? 'produit',
                  })}
                />
              )}
            />
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── FOOTER ─────────────────────────────────────── */}
      <View style={s.footer}>
        {/* Quantité */}
        <View style={s.qtyRow}>
          <TouchableOpacity
            style={s.qtyBtn}
            onPress={() => setQty(q => Math.max(1, q - 1))}>
            <MaterialCommunityIcons name="minus" size={16} color={COLORS.gold} />
          </TouchableOpacity>
          <Text style={s.qtyVal}>{qty}</Text>
          <TouchableOpacity
            style={s.qtyBtn}
            onPress={() => setQty(q => q + 1)}>
            <MaterialCommunityIcons name="plus" size={16} color={COLORS.gold} />
          </TouchableOpacity>
        </View>

        {/* Ajouter */}
        <TouchableOpacity style={s.addBtn} activeOpacity={0.85}>
          <MaterialCommunityIcons name="cart-plus" size={18} color="#fff" />
          <Text style={s.addBtnTxt}>Ajouter au panier</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: COLORS.bgPage },
  scroll:{ flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorTxt: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt: { color: '#fff', fontWeight: '800', fontSize: 14 },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    ...SHADOW.sm,
  },
  topBtn: {
    width: 36, height: 36, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  topTitle: {
    flex: 1, marginHorizontal: 12,
    fontSize: 14, fontWeight: '700', color: COLORS.textPrimary,
  },

  gallery: {
    height: 240, backgroundColor: COLORS.bgSurface,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  mainImg: { width: '80%', height: '80%' },
  discountBadge: {
    position: 'absolute', top: 12, left: 12,
    backgroundColor: COLORS.danger, borderRadius: RADIUS.md,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  discountBadgeTxt: { color: '#fff', fontSize: 11, fontWeight: '800' },

  thumbList: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: 8 },
  thumb: {
    width: 56, height: 56, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  thumbActive: { borderColor: COLORS.gold },
  thumbImg: { width: 48, height: 48 },

  infoBlock: { padding: SPACING.lg },
  brandName: {
    fontSize: 11, fontWeight: '700', color: COLORS.gold,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4,
  },
  productTitle: {
    fontSize: 18, fontWeight: '800', color: COLORS.textPrimary,
    lineHeight: 24, marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row', alignItems: 'baseline', gap: 10,
    marginBottom: 10, flexWrap: 'wrap',
  },
  price: { fontSize: 22, fontWeight: '900', color: COLORS.gold },
  oldPrice: {
    fontSize: 13, color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    backgroundColor: COLORS.goldPale, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  saveBadgeTxt: { color: COLORS.goldDark, fontSize: 11, fontWeight: '700' },

  dispRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  dispDot: { width: 8, height: 8, borderRadius: 4 },
  dispTxt: { fontSize: 12, fontWeight: '700' },

  catPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.slateLight, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 4,
    alignSelf: 'flex-start', marginBottom: 14,
  },
  catPillTxt: { fontSize: 11, color: COLORS.slateMid, fontWeight: '600' },

  subTitle: {
    fontSize: 13, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8,
  },
  colorsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  colorDot: {
    width: 26, height: 26, borderRadius: 13,
    borderWidth: 2, borderColor: 'transparent',
  },
  colorDotActive: { borderColor: COLORS.gold },

  desc: {
    fontSize: 13, color: COLORS.textSecondary,
    lineHeight: 20, marginBottom: 8,
  },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: SPACING.md, paddingHorizontal: SPACING.lg,
  },
  accent: { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },

  footer: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? 24 : SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    ...SHADOW.sm,
  },
  qtyRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
  },
  qtyBtn: {
    width: 36, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  qtyVal: {
    width: 30, textAlign: 'center',
    fontSize: 15, fontWeight: '800', color: COLORS.textPrimary,
  },
  addBtn: {
    flex: 1, height: 44,
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    ...SHADOW.sm,
  },
  addBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },
});


export default ProductDetailScreen;