// ============================================================
//  Ben Music — screens/DetailCommande.tsx
//  API : GET /wsm/mon-detail-commande/{id}/ (Bearer token requis)
//  Retourne : { user, article[], total, cmd }
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Image, SafeAreaView,
  ScrollView, Platform,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { imageUrl } from '../services/api';

const BASE_URL = 'https://ws.benmusic.ma';

// ---- Types ------------------------------------------------
interface ArticleDetail {
  obj?: {
    id: number;
    titre?: string;
    nom?: string;
  };
  titre?: string;
  qte: number;
  img: string;
  prix: number;
  color?: string;
}

interface CmdDetail {
  id: number;
  dateCommande?: string;
  total?: number;
  mtLivraison?: number;
  livraison?: string;
  modePaiement?: string;
  validation?: number;
  etatPaiement?: number;
  numSuivi?: string;
  note?: string;
}

interface User {
  nom?: string;
  prenom?: string;
  email?: string;
  mobile?: string;
  adresse?: string;
  ville?: string;
}

type RootStack = {
  DetailCommande: { id: number };
};
type Props = NativeStackScreenProps<RootStack, 'DetailCommande'>;

// ---- Helpers ----------------------------------------------
const formatDate = (d?: string) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('fr-MA', {
      day: '2-digit', month: 'long', year: 'numeric',
    });
  } catch { return d; }
};

const STATUT_STEPS = [
  { key: 0, label: 'Commandé',    icon: 'cart-check'            },
  { key: 1, label: 'Confirmé',    icon: 'check-circle'          },
  { key: 2, label: 'En prépa.',   icon: 'package-variant'       },
  { key: 3, label: 'Expédié',     icon: 'truck-delivery'        },
];

// ============================================================
const DetailCommandeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id } = route.params;

  const [articles, setArticles] = useState<ArticleDetail[]>([]);
  const [cmd,      setCmd]      = useState<CmdDetail | null>(null);
  const [user,     setUser]     = useState<User | null>(null);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const token = await AsyncStorage.getItem('token');
      if (!token) { navigation.replace('Login' as any); return; }

      const res  = await fetch(`${BASE_URL}/wsm/mon-detail-commande/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();

      if (json.codeStatut === 'OK') {
        setArticles(json.data?.article ?? []);
        setCmd(json.data?.cmd ?? null);
        setUser(json.data?.user ?? null);
        setTotal(json.data?.total ?? 0);
      } else {
        setError('Commande introuvable.');
      }
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  }, [id, navigation]);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <Header id={id} onBack={() => navigation.goBack()} />
      <View style={s.centered}><ActivityIndicator size="large" color={COLORS.gold} /></View>
    </SafeAreaView>
  );

  if (error || !cmd) return (
    <SafeAreaView style={s.safe}>
      <Header id={id} onBack={() => navigation.goBack()} />
      <View style={s.centered}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={COLORS.danger} />
        <Text style={s.errorTxt}>{error ?? 'Commande introuvable'}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={load}>
          <Text style={s.retryTxt}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const currentStep = cmd.validation ?? 0;
  const livraison   = cmd.mtLivraison ?? 0;
  const totalFinal  = total + livraison;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />
      <Header id={id} onBack={() => navigation.goBack()} />

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── TIMELINE STATUT ────────────────────────── */}
        <View style={s.statusCard}>
          <View style={s.statusHeader}>
            <MaterialCommunityIcons name="map-marker-path" size={18} color={COLORS.gold} />
            <Text style={s.statusTitle}>Suivi de commande</Text>
          </View>
          <View style={s.steps}>
            {STATUT_STEPS.map((step, i) => {
              const isDone   = step.key <= currentStep;
              const isActive = step.key === currentStep;
              return (
                <View key={step.key} style={s.stepWrap}>
                  <View style={[
                    s.stepCircle,
                    isDone   && s.stepCircleDone,
                    isActive && s.stepCircleActive,
                  ]}>
                    <MaterialCommunityIcons
                      name={isDone ? 'check' : step.icon}
                      size={13}
                      color={isDone ? '#fff' : COLORS.textMuted}
                    />
                  </View>
                  <Text style={[s.stepLabel, isDone && s.stepLabelDone]}>
                    {step.label}
                  </Text>
                  {i < STATUT_STEPS.length - 1 && (
                    <View style={[s.stepLine, isDone && step.key < currentStep && s.stepLineDone]} />
                  )}
                </View>
              );
            })}
          </View>
          {cmd.numSuivi ? (
            <View style={s.suivi}>
              <MaterialCommunityIcons name="barcode" size={14} color={COLORS.slateMid} />
              <Text style={s.suiviTxt}>N° de suivi : <Text style={s.suiviVal}>{cmd.numSuivi}</Text></Text>
            </View>
          ) : null}
        </View>

        {/* ── ARTICLES ───────────────────────────────── */}
        <View style={s.sectionHeader}>
          <View style={s.accent} />
          <Text style={s.sectionTitle}>Articles commandés</Text>
          <Text style={s.articleCount}>({articles.length})</Text>
        </View>

        <View style={s.articlesList}>
          {articles.map((item, idx) => {
            const titre = item.titre ?? item.obj?.titre ?? item.obj?.nom ?? 'Produit';
            const imgUri = item.img
              ? imageUrl(item.img)
              : `${BASE_URL}/bundles/ST/backoffice/images/noimage.jpg`;

            return (
              <View key={idx} style={[s.articleItem, idx < articles.length - 1 && s.articleItemBorder]}>
                <View style={s.articleImgWrap}>
                  <Image
                    source={{ uri: imgUri }}
                    style={s.articleImg}
                    resizeMode="contain"
                  />
                </View>
                <View style={s.articleInfo}>
                  <Text style={s.articleName} numberOfLines={2}>{titre}</Text>
                  {!!item.color && (
                    <Text style={s.articleColor}>Couleur : {item.color}</Text>
                  )}
                  <View style={s.articlePriceRow}>
                    <Text style={s.articleQte}>× {item.qte}</Text>
                    <Text style={s.articlePrice}>{item.prix.toLocaleString('fr-MA')} MAD</Text>
                  </View>
                </View>
                <Text style={s.articleTotal}>
                  {(item.prix * item.qte).toLocaleString('fr-MA')} MAD
                </Text>
              </View>
            );
          })}
        </View>

        {/* ── RÉCAPITULATIF ──────────────────────────── */}
        <View style={s.sectionHeader}>
          <View style={s.accent} /><Text style={s.sectionTitle}>Récapitulatif</Text>
        </View>

        <View style={s.recapCard}>
          <RecapRow label="Sous-total" value={`${total.toLocaleString('fr-MA')} MAD`} />
          <RecapRow
            label="Frais de livraison"
            value={livraison === 0 ? 'Gratuits' : `${livraison.toLocaleString('fr-MA')} MAD`}
            valueColor={livraison === 0 ? COLORS.success : undefined}
          />
          <View style={s.recapDivider} />
          <RecapRow
            label="Total TTC"
            value={`${totalFinal.toLocaleString('fr-MA')} MAD`}
            bold
          />
          <View style={s.paiementBadge}>
            <MaterialCommunityIcons
              name={cmd.etatPaiement === 1 ? 'credit-card-check' : 'credit-card-clock'}
              size={14}
              color={cmd.etatPaiement === 1 ? COLORS.success : COLORS.warning}
            />
            <Text style={[
              s.paiementBadgeTxt,
              { color: cmd.etatPaiement === 1 ? COLORS.success : COLORS.warning },
            ]}>
              {cmd.etatPaiement === 1
                ? 'Paiement effectué'
                : `Paiement : ${cmd.modePaiement ?? 'non défini'}`}
            </Text>
          </View>
        </View>

        {/* ── INFOS LIVRAISON ────────────────────────── */}
        <View style={s.sectionHeader}>
          <View style={s.accent} /><Text style={s.sectionTitle}>Informations</Text>
        </View>

        <View style={s.infoCard}>
          <InfoRow icon="calendar-outline" label="Date de commande" value={formatDate(cmd.dateCommande)} />
          <InfoRow
            icon="truck-outline"
            label="Mode de livraison"
            value={cmd.livraison === 'domicile' ? '🏠 À domicile' : cmd.livraison || '—'}
          />
          {user && (
            <>
              <InfoRow icon="account-outline"   label="Client"    value={`${user.nom ?? ''} ${user.prenom ?? ''}`.trim()} />
              <InfoRow icon="phone-outline"      label="Mobile"   value={user.mobile ?? '—'} />
              <InfoRow icon="map-marker-outline" label="Adresse"  value={`${user.adresse ?? '—'}, ${user.ville ?? ''}`} />
            </>
          )}
          {cmd.note ? (
            <InfoRow icon="note-text-outline" label="Note" value={cmd.note} />
          ) : null}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ---- Sub-composants ----------------------------------------
const Header = ({ id, onBack }: { id: number; onBack: () => void }) => (
  <View style={s.header}>
    <TouchableOpacity style={s.backBtn} onPress={onBack}>
      <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textPrimary} />
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <Text style={s.headerTitle}>Détail commande</Text>
      <Text style={s.headerSub}>N° {id}</Text>
    </View>
  </View>
);

const RecapRow = ({
  label, value, bold, valueColor,
}: { label: string; value: string; bold?: boolean; valueColor?: string }) => (
  <View style={s.recapRow}>
    <Text style={s.recapLabel}>{label}</Text>
    <Text style={[s.recapValue, bold && s.recapValueBold, valueColor ? { color: valueColor } : {}]}>
      {value}
    </Text>
  </View>
);

const InfoRow = ({
  icon, label, value,
}: { icon: string; label: string; value: string }) => (
  <View style={s.infoRow}>
    <MaterialCommunityIcons name={icon} size={16} color={COLORS.textMuted} />
    <Text style={s.infoLabel}>{label}</Text>
    <Text style={s.infoValue} numberOfLines={2}>{value}</Text>
  </View>
);

// ---- Styles ------------------------------------------------
const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.bgPage },
  scroll: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },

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
  headerSub:   { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },

  // Section header
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    marginTop: SPACING.xl,
  },
  accent:        { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  sectionTitle:  { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  articleCount:  { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },

  // Status timeline card
  statusCard: {
    marginHorizontal: SPACING.lg, marginTop: SPACING.xl,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.lg, ...SHADOW.sm,
  },
  statusHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.lg },
  statusTitle:  { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  steps: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepWrap: { flex: 1, alignItems: 'center', position: 'relative' },
  stepCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.bgSurface, borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center', zIndex: 1,
  },
  stepCircleDone:   { backgroundColor: COLORS.success, borderColor: COLORS.success },
  stepCircleActive: { backgroundColor: COLORS.gold,    borderColor: COLORS.gold, ...SHADOW.sm },
  stepLabel:        { fontSize: 9, color: COLORS.textMuted, fontWeight: '600', marginTop: 5, textAlign: 'center' },
  stepLabelDone:    { color: COLORS.textPrimary, fontWeight: '700' },
  stepLine: {
    position: 'absolute', top: 15, left: '60%', right: '-40%',
    height: 2, backgroundColor: COLORS.border, zIndex: 0,
  },
  stepLineDone: { backgroundColor: COLORS.success },
  suivi: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: SPACING.md, backgroundColor: COLORS.slateLight,
    borderRadius: RADIUS.md, padding: SPACING.sm,
  },
  suiviTxt: { fontSize: 11, color: COLORS.slateMid },
  suiviVal: { fontWeight: '800' },

  // Articles
  articlesList: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
    ...SHADOW.sm,
  },
  articleItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    padding: SPACING.md,
  },
  articleItemBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  articleImgWrap: {
    width: 64, height: 64, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgSurface,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, flexShrink: 0,
  },
  articleImg:      { width: 54, height: 54 },
  articleInfo:     { flex: 1 },
  articleName:     { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, lineHeight: 17, marginBottom: 3 },
  articleColor:    { fontSize: 10, color: COLORS.textMuted, marginBottom: 4 },
  articlePriceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  articleQte:      { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  articlePrice:    { fontSize: 12, color: COLORS.textSecondary },
  articleTotal:    { fontSize: 13, fontWeight: '900', color: COLORS.gold, flexShrink: 0 },

  // Recap
  recapCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.lg, gap: 10, ...SHADOW.sm,
  },
  recapRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recapLabel:     { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  recapValue:     { fontSize: 13, color: COLORS.textPrimary, fontWeight: '700' },
  recapValueBold: { fontSize: 16, color: COLORS.gold, fontWeight: '900' },
  recapDivider:   { height: 1, backgroundColor: COLORS.border },
  paiementBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.md, padding: SPACING.sm,
    marginTop: 4,
  },
  paiementBadgeTxt: { fontSize: 11, fontWeight: '700' },

  // Info card
  infoCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden', ...SHADOW.sm,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500', width: 110 },
  infoValue: { flex: 1, fontSize: 12, color: COLORS.textPrimary, fontWeight: '700', lineHeight: 18 },

  // States
  errorTxt:  { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn:  { backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt:  { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default DetailCommandeScreen;