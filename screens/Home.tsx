// ============================================================
//  Ben Music — screens/Home.tsx  (thème CLAIR moderne)
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Image,
  Platform,
  SafeAreaView,
  RefreshControl,
  Dimensions,
  ImageBackground
} from 'react-native';

import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ParamListBase } from '@react-navigation/native';

import { getHome, searchProducts, imageUrl } from '../services/api';
import type { HomeData, ProductItem } from '../services/api';

import BannerCarousel from '../components/BannerCarousel';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryRow from '../components/CategoryRow';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

type Props = BottomTabScreenProps<ParamListBase, 'Home'>;

type TabKey = 'promos' | 'nouveautes' | 'populaires';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'promos',     label: 'Promotions', icon: 'tag-outline' },
  { key: 'nouveautes', label: 'Nouveautés', icon: 'sparkles' },
  { key: 'populaires', label: 'Populaires', icon: 'fire' },
];

// ---- Composant principal ----------------------------------
const Home: React.FC<Props> = ({ navigation }) => {
  const [homeData, setHomeData]   = useState<HomeData | null>(null);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('promos');
  const [searchResults, setSearchResults] = useState<ProductItem[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchActive, setSearchActive]   = useState(false);
  const [activeCatId, setActiveCatId]     = useState<number | null>(null);

  // ---- Chargement ------------------------------------------
  const loadHome = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const res = await getHome();
      console.log(res);
      if (res.codeStatut === 'OK') setHomeData(res.data);
      else setError('Impossible de charger les données.');
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadHome(); }, [loadHome]);

  // ---- Recherche -------------------------------------------
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;
    setSearchActive(true);
    setSearchLoading(true);
    try {
      const res = await searchProducts(query);
      if (res.codeStatut === 'OK') setSearchResults(res.data?.article ?? []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const handleClearSearch = () => {
    setSearchActive(false);
    setSearchResults(null);
  };

  const goToProduct = (item: ProductItem) => {
    navigation.navigate('ProductDetail' as any, {
      id: item.obj.id,
      name: item.obj.titre ?? item.obj.nom ?? 'produit',
    });
  };

  const tabProducts = (): ProductItem[] => {
    if (!homeData) return [];
    switch (activeTab) {
      case 'promos':     return homeData.promotion ?? [];
      case 'nouveautes': return homeData.article ?? [];
      case 'populaires': return [...(homeData.article ?? [])].reverse().slice(0, 8);
      default:           return [];
    }
  };

  // ---- Feature Card (b7al li f image) ----------------------
  const FeatureCard = ({
    icon,
    title,
    subtitle,
  }: {
    icon: string;
    title: string;
    subtitle: string;
  }) => (
    <View style={styles.featureCard}>
      <MaterialCommunityIcons name={icon} size={26} color={COLORS.gold} />
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureSub}>{subtitle}</Text>
    </View>
  );

  // ---- Store Card ------------------------------------------
  const StoreCard = () => (
    <ImageBackground
      source={require('../assets/magasin.jpg')} 
      style={styles.storeCardBg}
      imageStyle={styles.storeBgImg}
    >
      {/* Overlay dark */}
      <View style={styles.storeOverlay} />

      <View style={styles.storeContent}>
        <MaterialCommunityIcons name="map-marker-outline" size={28} color="#fff" />
        
        <Text style={styles.storeCity}>Hassan, Rabat - Maroc</Text>

        <Text style={styles.storeTitle}>BEN MUSIC — Rabat</Text>

        <View style={styles.storeRow}>
          <MaterialCommunityIcons name="map-marker" size={16} color="#d4a817" />
          <Text style={styles.storeText}>
            13 Rue Al Mouahidine, Hassan
          </Text>
        </View>

        <View style={styles.storeRow}>
          <MaterialCommunityIcons name="clock-outline" size={16} color="#ccc" />
          <Text style={styles.storeText}>
            Lun–Ven : 10h30–19h00
          </Text>
        </View>

        <View style={styles.storeActions}>
          <TouchableOpacity style={styles.callBtn}>
            <MaterialCommunityIcons name="phone" size={16} color="#fff" />
            <Text style={styles.callText}>Appeler</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.mailBtn}>
            <MaterialCommunityIcons name="email-outline" size={16} color="#fff" />
            <TouchableOpacity onPress={() => navigation.navigate('Contact')}>
              <Text style={styles.mailText}>Contacter</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
  // ---- Chargement ------------------------------------------
  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPage} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ---- Erreur ----------------------------------------------
  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPage} />
        <View style={styles.centered}>
          <View style={styles.errorIcon}><Text style={{ fontSize: 32 }}>⚠️</Text></View>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => loadHome()}>
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---- Rendu principal ------------------------------------
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPage} />

      {/* ══════════ HEADER ══════════════════════════════════ */}
      <View style={styles.header}>
        <View style={styles.headerTop}>

          {/* Logo Ben Music */}
          <View style={styles.logoWrap}>
            <Image
              source={require('../assets/Ben-Music-Logo.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>

          {/* Actions droite */}
          {/* <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.cartBtn]}
              onPress={() => navigation.navigate('Panier' as any)}>
              <Text style={styles.actionIcon}>🛒</Text>
              {(homeData?.npanier ?? 0) > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{homeData?.npanier}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View> */}
        </View>


        {/* Barre de recherche */}
        {/* <SearchBar onSearch={handleSearch} onClear={handleClearSearch} /> */}
      </View>

      {/* ══════════ CONTENU SCROLLABLE ═══════════════════════ */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadHome(true)}
            tintColor={COLORS.gold}
            colors={[COLORS.gold]}
          />
        }>

        {/* ═══ MODE RECHERCHE ════════════════════════════════ */}
        {searchActive ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Résultats</Text>
              <TouchableOpacity style={styles.backBtn} onPress={handleClearSearch}>
                <Text style={styles.backBtnText}>← Retour</Text>
              </TouchableOpacity>
            </View>
            {searchLoading ? (
              <View style={styles.loadingInline}>
                <ActivityIndicator color={COLORS.gold} />
                <Text style={styles.loadingInlineText}>Recherche en cours…</Text>
              </View>
            ) : searchResults && searchResults.length > 0 ? (
              <FlatList
                data={searchResults}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, i) => `sr-${i}`}
                contentContainerStyle={styles.productList}
                renderItem={({ item }) => (
                  <ProductCard item={item} onPress={goToProduct} />
                )}
              />
            ) : (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons 
                  name="magnify" 
                  size={24} 
                  color={COLORS.textSecondary} 
                />
                <Text style={styles.emptyText}>Aucun produit trouvé.</Text>
              </View>
            )}
          </View>

        ) : (
          <>
            {/* ═══ BANNIÈRE / CARROUSEL ═══════════════════════ */}
            {(homeData?.slider?.length ?? 0) > 0 && (
              <BannerCarousel
                sliders={homeData!.slider}
                onSlidePress={slider => {
                  if (slider.idSousCat) {
                    navigation.navigate('CategoryProducts' as any, {
                      catId: slider.idSousCat,
                      catName: slider.title ?? 'Catégorie',
                    });
                  }
                }}
              />
            )}

            {/* ═══ STATS / HIGHLIGHTS ══════════════════════════ */}
            {/* <View style={styles.highlightsRow}>
              <HighlightCard
                icon="truck"
                label="Livraison"
                value="Partout au Maroc"
                color={COLORS.warning}
              />
              <HighlightCard
                icon="lock"
                label="Paiement"
                value="100% sécurisé"
                color={COLORS.danger}
              />
              <HighlightCard
                icon="rotate-left"
                label="Retour"
                value="Sous 30 jours"
                color={COLORS.goldDark}
              />
            </View> */}

            {/* ═══ CATÉGORIES ══════════════════════════════════ */}
            {(homeData?.categories?.length ?? 0) > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleWrap}>
                    <View style={styles.sectionAccent} />
                    <Text style={styles.sectionTitle}>Catégories</Text>
                  </View>
                </View>
                <CategoryRow
                  categories={homeData!.categories}
                  activeId={activeCatId}
                  onPress={cat => {
                    setActiveCatId(cat.id);
                    navigation.navigate('CategoryProducts' as any, {
                      catId: cat.id,
                      catName: cat.nom,
                    });
                  }}
                />
              </View>
            )}

            {/* ═══ TABS PRODUITS ═══════════════════════════════ */}
            <View style={styles.section}>
              {/* Tabs */}
              <View style={styles.tabsWrap}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
                  {TABS.map(tab => (
                    <TouchableOpacity
                      key={tab.key}
                      style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                      onPress={() => setActiveTab(tab.key)}
                      activeOpacity={0.75}>
                      <MaterialCommunityIcons name={tab.icon} size={24} color={COLORS.gold} />
                      <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Header section */}
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleWrap}>
                  <View style={styles.sectionAccent} />
                  <Text style={styles.sectionTitle}>
                    {activeTab === 'promos' ? 'Offres du moment'
                      : activeTab === 'nouveautes' ? 'Dernières arrivées'
                      : 'Les plus populaires'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (activeTab === 'promos') {
                      navigation.navigate('PromotionList');
                    } else if (activeTab === 'nouveautes') {
                      navigation.navigate('ProductList', { query: 'nouveautes' });
                    } else if (activeTab === 'populaires') {
                      navigation.navigate('ProductList', { query: 'populaires' });
                    }
                  }}
                >
                  <Text>Tout voir →</Text>
                </TouchableOpacity>

              </View>

              {/* Liste produits */}
              {tabProducts().length > 0 ? (
                <FlatList
                  data={tabProducts()}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, i) => `tp-${activeTab}-${i}`}
                  contentContainerStyle={styles.productList}
                  renderItem={({ item }) => (
                    <ProductCard item={item} onPress={goToProduct} />
                  )}
                />
              ) : (
                <View style={styles.emptyWrap}>
                  <Text style={styles.emptyText}>Aucun produit disponible.</Text>
                </View>
              )}
            </View>

            {/* ═══ MARQUES ══════════════════════════════════ */}
            {(homeData?.marque?.length ?? 0) > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleWrap}>
                    <View style={styles.sectionAccent} />
                    <Text style={styles.sectionTitle}>Nos marques</Text>
                  </View>
                  <TouchableOpacity onPress={() => navigation.navigate('Marques' as any)}>
                    <Text style={styles.seeAll}>Voir tout →</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={homeData!.marque.slice(0, 12)}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, i) => `mrk-${item.id ?? i}`}
                  contentContainerStyle={styles.productList}
                  renderItem={({ item }) => (
                    <TouchableOpacity style={styles.brandCard} activeOpacity={0.8}>
                      {item.logo ? (
                        <Image
                          source={{ uri: imageUrl(item.logo ) }}
                          style={styles.brandImg}
                        />
                      ) : (
                        <Text style={styles.brandText} numberOfLines={2}>
                          {item.titre}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}

            {/* ═══ SERVICES / AVANTAGES ═══════════════════ */}
            <StoreCard />

            <View style={styles.featuresGrid}>
              <FeatureCard
                icon="check-decagram-outline"
                title="Produits de qualité"
                subtitle="Sélection premium garantie"
              />
              <FeatureCard
                icon="truck-delivery-outline"
                title="Livraison à domicile"
                subtitle="Rapide partout au Maroc"
              />
              <FeatureCard
                icon="view-grid-outline"
                title="Large gamme de produits"
                subtitle="Choix varié pour tous les musiciens"
              />
              <FeatureCard
                icon="credit-card-outline"
                title="Paiement sécurisé"
                subtitle="Carte bancaire ou versement"
              />
            </View>

            {/* ═══ BANNIÈRE PROMO BAS DE PAGE ════════════════ */}
            <View style={styles.promoBanner}>
              <View style={styles.promoBannerContent}>
                <Text style={styles.promoBannerTitle}>
                  Newsletter Ben Music
                </Text>
                <Text style={styles.promoBannerSub}>
                  Recevez les meilleures offres en avant-première
                </Text>
              </View>
              <TouchableOpacity style={styles.promoBannerBtn}>
                <Text style={styles.promoBannerBtnText}>S'inscrire</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 100 }} />


          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// ---- Mini-composant HighlightCard -------------------------
const HighlightCard = ({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
}) => (
  <View style={styles.hlCard}>
    <View style={[styles.hlIconWrapper, { backgroundColor: color + '20' }]}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
    </View>

    <Text style={styles.hlLabel}>{label}</Text>
    <Text style={styles.hlValue}>{value}</Text>
  </View>
);

// ---- Styles -----------------------------------------------
const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },

  // ── Header ──────────────────────────────────────────────
  header: {
    backgroundColor: COLORS.bgCard,
    paddingTop: Platform.OS === 'android' ? SPACING.lg : 4,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOW.sm,
    zIndex: 50,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: 6,
  },
  logoWrap: {
    height: 48,
    justifyContent: 'center',
  },
  logoImg: {
    width: 140,
    height: 48,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  actionBtn: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBtn: {
    backgroundColor: COLORS.goldPale,
    borderColor: COLORS.gold,
  },
  actionIcon: {
    fontSize: 16,
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  welcomeRow: {
    paddingHorizontal: SPACING.lg,
    marginBottom: 6,
  },
  welcomeText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  // ── Scroll ──────────────────────────────────────────────
  scroll: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },

  // ── Highlights row ──────────────────────────────────────
  highlightsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  hlCard: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',

    // 🔥 depth
    shadowColor: COLORS.gold,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  hlIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },

  hlLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    textAlign: 'center',
  },

  hlValue: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  // ── Section ─────────────────────────────────────────────
  section: {
    marginTop: SPACING.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sectionAccent: {
    width: 4,
    height: 18,
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.full,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 12,
    color: COLORS.gold,
    fontWeight: '700',
  },
  productList: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 4,
  },

  // ── Tabs ────────────────────────────────────────────────
  tabsWrap: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  tabs: {
    gap: SPACING.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.goldPale,
    borderColor: COLORS.gold,
  },
  tabIcon: { fontSize: 13 },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.goldDark,
    fontWeight: '700',
  },

  // ── Marques ─────────────────────────────────────────────
  brandCard: {
    width: 100,
    height: 120,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    paddingHorizontal: SPACING.sm
  },
  brandImg: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  brandText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '700',
  },

  // ── Promo banner bas ────────────────────────────────────
  promoBanner: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  promoBannerContent: { flex: 1 },
  promoBannerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 3,
  },
  promoBannerSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.80)',
    lineHeight: 15,
  },
  promoBannerBtn: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
  },
  promoBannerBtnText: {
    color: COLORS.goldDark,
    fontSize: 12,
    fontWeight: '800',
  },

  // ── Navigation retour ───────────────────────────────────
  backBtn: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
  },
  backBtnText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  // ── Empty / Loading states ──────────────────────────────
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyEmoji: { fontSize: 28, marginBottom: SPACING.sm },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  loadingInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  loadingInlineText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },

  // ── Chargement / Erreur full screen ─────────────────────
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.bgPage,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  errorIcon: {
    width: 72,
    height: 72,
    backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  errorText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: SPACING.xxl,
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  retryText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },

  /************ */
  // ── Features grid ───────────────────────────
featuresGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: SPACING.md,
  paddingHorizontal: SPACING.lg,
  marginTop: SPACING.xl,
},

featureCard: {
  width: (width - SPACING.lg * 2 - SPACING.md) / 2,
  backgroundColor: COLORS.bgCard,
  borderRadius: RADIUS.lg,
  padding: SPACING.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  gap: 6,
},

featureTitle: {
  fontSize: 12,
  fontWeight: '800',
  color: COLORS.textPrimary,
},

featureSub: {
  fontSize: 11,
  color: COLORS.textMuted,
  lineHeight: 14,
},

// ── Store Card ──────────────────────────────
storeCard: {
  marginHorizontal: SPACING.lg,
  marginTop: SPACING.xl,
  backgroundColor: COLORS.bgCard,
  borderRadius: RADIUS.xl,
  padding: SPACING.lg,
  borderWidth: 1,
  borderColor: COLORS.border,
  alignItems: 'center',
  gap: 8,
},

storeRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
},


storeActions: {
  flexDirection: 'row',
  gap: SPACING.md,
  marginTop: SPACING.md,
},

callBtn: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  backgroundColor: '#d4a817',
  paddingHorizontal: SPACING.lg,
  paddingVertical: 8,
  borderRadius: RADIUS.full,
},

callText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 12,
},


storeCardBg: {
  marginHorizontal: SPACING.lg,
  marginTop: SPACING.xl,
  borderRadius: RADIUS.xl,
  overflow: 'hidden',
  height: 240,
  width: 400,
},

storeBgImg: {
  borderRadius: RADIUS.xl,
},

storeOverlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: 'rgba(0,0,0,0.6)',
},

storeContent: {
  padding: SPACING.xl,
  alignItems: 'center',
  gap: 8,
},

storeCity: {
  fontSize: 11,
  color: '#ccc',
},

storeTitle: {
  fontSize: 20,
  fontWeight: '800',
  color: '#fff',
  marginVertical: 6,
},

storeText: {
  fontSize: 12,
  color: '#eee',
},

mailBtn: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  borderWidth: 1,
  borderColor: '#fff',
  paddingHorizontal: SPACING.lg,
  paddingVertical: 8,
  borderRadius: RADIUS.full,
},

mailText: {
  fontSize: 12,
  fontWeight: '600',
  color: '#fff',
},

});

export default Home;