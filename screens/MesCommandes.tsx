// ============================================================
//  Ben Music — screens/MesCommandes.tsx
//  API : GET /wsm/mes-commandes/ (Bearer token requis)
//  Retourne : { commandes[] } — validationUser=1
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, SafeAreaView, RefreshControl,
  Animated,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';

// ---- Types ------------------------------------------------
export interface Commande {
  id: number;
  dateCommande?: string;
  total?: number;
  mtLivraison?: number;
  livraison?: string;
  modePaiement?: string;
  validation?: number;      // 0=en attente, 1=confirmé, 2=en cours, 3=expédié
  etatPaiement?: number;    // 0=non payé, 1=payé
  validationUser?: number;
  numSuivi?: string;
  note?: string;
}

// ---- Statuts commande ------------------------------------
const getStatutInfo = (cmd: Commande) => {
  if (cmd.validation === 3)
    return { label: 'Expédiée',    color: COLORS.success,  bg: COLORS.successBg, icon: 'truck-delivery' };
  if (cmd.validation === 2)
    return { label: 'En préparation', color: COLORS.info,  bg: COLORS.infoBg,    icon: 'package-variant' };
  if (cmd.validation === 1)
    return { label: 'Confirmée',   color: COLORS.gold,     bg: COLORS.goldPale,  icon: 'check-circle' };
  if (cmd.etatPaiement === 1)
    return { label: 'Payée',       color: COLORS.success,  bg: COLORS.successBg, icon: 'credit-card-check' };
  return   { label: 'En attente', color: COLORS.warning,  bg: COLORS.warningBg, icon: 'clock-outline' };
};

const getPaiementInfo = (cmd: Commande) => {
  if (cmd.etatPaiement === 1)
    return { label: 'Payé',        color: COLORS.success };
  if (cmd.modePaiement === 'Carte bancaire')
    return { label: 'Carte · En attente', color: COLORS.warning };
  if (cmd.modePaiement === 'Paiement livraison')
    return { label: 'À la livraison', color: COLORS.info };
  return { label: 'Non défini',  color: COLORS.textMuted };
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-MA', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
};

// ============================================================
const MesCommandesScreen: React.FC<any> = ({ navigation }) => {
  const [commandes,  setCommandes]  = useState<Commande[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        navigation.replace('Login');
        return;
      }
      const res  = await fetch(`${BASE_URL}/wsm/mes-commandes/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.codeStatut === 'OK') {
        setCommandes(json.data?.commandes ?? []);
      } else {
        setCommandes([]);
      }
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigation]);

  useEffect(() => { load(); }, [load]);

  // ---- Rendu carte commande --------------------------------
  const renderItem = ({ item, index }: { item: Commande; index: number }) => {
    const statut   = getStatutInfo(item);
    const paiement = getPaiementInfo(item);
    const total    = (item.total ?? 0) + (item.mtLivraison ?? 0);

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => navigation.navigate('DetailCommande' as any, { id: item.id })}
        activeOpacity={0.85}>

        {/* En-tête carte */}
        <View style={s.cardHeader}>
          <View style={s.orderNumWrap}>
            <MaterialCommunityIcons name="receipt" size={16} color={COLORS.gold} />
            <Text style={s.orderNum}>Commande #{item.id}</Text>
          </View>
          <View style={[s.statutBadge, { backgroundColor: statut.bg }]}>
            <MaterialCommunityIcons name={statut.icon} size={11} color={statut.color} />
            <Text style={[s.statutTxt, { color: statut.color }]}>{statut.label}</Text>
          </View>
        </View>

        <View style={s.cardDivider} />

        {/* Infos */}
        <View style={s.cardBody}>
          {/* Date */}
          <View style={s.infoRow}>
            <MaterialCommunityIcons name="calendar-outline" size={15} color={COLORS.textMuted} />
            <Text style={s.infoLabel}>Date</Text>
            <Text style={s.infoValue}>{formatDate(item.dateCommande)}</Text>
          </View>

          {/* Livraison */}
          <View style={s.infoRow}>
            <MaterialCommunityIcons name="truck-outline" size={15} color={COLORS.textMuted} />
            <Text style={s.infoLabel}>Livraison</Text>
            <Text style={s.infoValue}>
              {item.livraison === 'domicile' ? 'À domicile' : item.livraison || '—'}
            </Text>
          </View>

          {/* Mode paiement */}
          <View style={s.infoRow}>
            <MaterialCommunityIcons name="credit-card-outline" size={15} color={COLORS.textMuted} />
            <Text style={s.infoLabel}>Paiement</Text>
            <Text style={[s.infoValue, { color: paiement.color }]}>{paiement.label}</Text>
          </View>

          {/* Numéro suivi */}
          {!!item.numSuivi && (
            <View style={s.infoRow}>
              <MaterialCommunityIcons name="barcode" size={15} color={COLORS.textMuted} />
              <Text style={s.infoLabel}>Suivi</Text>
              <Text style={s.infoValue}>{item.numSuivi}</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={s.cardFooter}>
          <View>
            <Text style={s.totalLabel}>Total commande</Text>
            <Text style={s.totalValue}>{total.toLocaleString('fr-MA')} MAD</Text>
          </View>
          <View style={s.detailBtn}>
            <Text style={s.detailBtnTxt}>Voir le détail</Text>
            <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.gold} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ---- Empty state ----------------------------------------
  const EmptyState = () => (
    <View style={s.emptyWrap}>
      <View style={s.emptyIconWrap}>
        <MaterialCommunityIcons name="package-variant-closed" size={52} color={COLORS.textMuted} />
      </View>
      <Text style={s.emptyTitle}>Aucune commande</Text>
      <Text style={s.emptySub}>Vos commandes confirmées apparaîtront ici</Text>
      <TouchableOpacity
        style={s.shopBtn}
        onPress={() => navigation.navigate('Home' as any)}>
        <Text style={s.shopBtnTxt}>Découvrir le catalogue →</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />

      {/* ── HEADER ─────────────────────────────────────── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Mes commandes</Text>
          {commandes.length > 0 && (
            <Text style={s.headerCount}>{commandes.length} commande{commandes.length > 1 ? 's' : ''}</Text>
          )}
        </View>
      </View>

      {/* ── CONTENU ─────────────────────────────────────── */}
      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={s.loadingTxt}>Chargement de vos commandes…</Text>
        </View>
      ) : error ? (
        <View style={s.centered}>
          <MaterialCommunityIcons name="alert-circle-outline" size={40} color={COLORS.danger} />
          <Text style={s.errorTxt}>{error}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={() => load()}>
            <Text style={s.retryTxt}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={commandes}
          keyExtractor={(item) => `cmd-${item.id}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={commandes.length === 0 ? { flex: 1 } : s.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={COLORS.gold}
              colors={[COLORS.gold]}
            />
          }
          ListEmptyComponent={<EmptyState />}
          renderItem={renderItem}
        />
      )}
    </SafeAreaView>
  );
};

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
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerCount: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },

  listContent: { padding: SPACING.lg, gap: SPACING.md },

  // Card commande
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden', ...SHADOW.sm,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  orderNumWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  orderNum:     { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  statutBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4,
  },
  statutTxt: { fontSize: 10, fontWeight: '800' },

  cardDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: SPACING.lg },

  cardBody: { padding: SPACING.lg, gap: 10 },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
  },
  infoLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500', flex: 1 },
  infoValue: { fontSize: 12, color: COLORS.textPrimary, fontWeight: '700', textAlign: 'right' },

  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgSurface,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  totalLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', marginBottom: 2 },
  totalValue: { fontSize: 16, fontWeight: '900', color: COLORS.gold },
  detailBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.goldPale,
    borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: COLORS.gold,
  },
  detailBtnTxt: { fontSize: 12, color: COLORS.goldDark, fontWeight: '700' },

  // Empty
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  emptyIconWrap: {
    width: 96, height: 96, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgSurface, alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySub:   { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  shopBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.full,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  shopBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },

  // Loading / Error
  loadingTxt: { color: COLORS.textMuted, fontSize: 13, marginTop: 8 },
  errorTxt:   { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn:   { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt:   { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default MesCommandesScreen;