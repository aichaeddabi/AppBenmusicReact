// ============================================================
//  Ben Music — screens/CartScreen.tsx
//  Thème CORAL & SLATE
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator, Image,
  SafeAreaView, Platform, Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ParamListBase } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { imageUrl } from '../services/api';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

// BASE_URL
const BASE_URL = 'https://ws.benmusic.ma';

type Props = BottomTabScreenProps<ParamListBase, 'Panier'>;

interface CartItem {
  id: number;
  titre: string;
  quantite: number;
  prix: number;
  img: string;
  color?: string;
  code?: string;
  idColor?: number;
}

const CartScreen: React.FC<Props> = ({ navigation }) => {
  const [items,    setItems]    = useState<CartItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [total,    setTotal]    = useState(0);
  const LIVRAISON_GRATUITE = 2000;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) { setItems([]); setLoading(false); return; }

      const res = await fetch(`${BASE_URL}/wsm/panier/`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.codeStatut === 'OK') {
        setItems(data.data.article ?? []);
        setTotal(data.data.total ?? 0);
      }
    } catch (e: any) {
      setError(e?.message ?? 'Erreur réseau');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: number, idColor: number) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch(`${BASE_URL}/wsm/deleteFromPanier/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `id=${id}&idColor=${idColor}`,
      });
      load();
    } catch {}
  };

  const handleQty = async (id: number, idColor: number, qty: number) => {
    if (qty < 1) { handleDelete(id, idColor); return; }
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch(`${BASE_URL}/wsm/addquantite/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `idArticle=${id}&idColor=${idColor}&quantite=${qty}`,
      });
      load();
    } catch {}
  };

  const livraison = total >= LIVRAISON_GRATUITE ? 0 : 80;
  const totalFinal = total + livraison;

  /* ── RENDER ─────────────────────────────────────────── */
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.headerAccent} />
          <Text style={s.headerTitle}>Mon Panier</Text>
        </View>
        {items.length > 0 && (
          <Text style={s.headerCount}>{items.length} article{items.length > 1 ? 's' : ''}</Text>
        )}
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      ) : items.length === 0 ? (
        <View style={s.emptyWrap}>
          <View style={s.emptyIconWrap}>
            <MaterialCommunityIcons name="cart-outline" size={56} color={COLORS.textMuted} />
          </View>
          <Text style={s.emptyTitle}>Votre panier est vide</Text>
          <Text style={s.emptySub}>Découvrez nos instruments et accessoires</Text>
          <TouchableOpacity
            style={s.shopBtn}
            onPress={() => navigation.navigate('Home' as any)}>
            <Text style={s.shopBtnTxt}>Découvrir le catalogue →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item, i) => `cart-${item.id}-${i}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={s.item}>
                {/* Image */}
                <View style={s.itemImgWrap}>
                  <Image
                    source={{ uri: imageUrl(item.img) }}
                    style={s.itemImg}
                    resizeMode="contain"
                  />
                </View>

                {/* Info */}
                <View style={s.itemInfo}>
                  <Text style={s.itemName} numberOfLines={2}>{item.titre}</Text>
                  {item.color && (
                    <Text style={s.itemColor}>{item.color}</Text>
                  )}
                  <Text style={s.itemPrice}>
                    {(item.prix * item.quantite).toLocaleString('fr-MA')} MAD
                  </Text>
                  <Text style={s.itemUnit}>
                    {item.prix.toLocaleString('fr-MA')} MAD / unité
                  </Text>
                </View>

                {/* Actions */}
                <View style={s.itemActions}>
                  <TouchableOpacity
                    style={s.deleteBtn}
                    onPress={() => Alert.alert('Supprimer', 'Retirer cet article ?', [
                      { text: 'Annuler', style: 'cancel' },
                      { text: 'Supprimer', style: 'destructive', onPress: () => handleDelete(item.id, item.idColor ?? 0) },
                    ])}>
                    <MaterialCommunityIcons name="trash-can-outline" size={16} color={COLORS.danger} />
                  </TouchableOpacity>
                  <View style={s.qtyRow}>
                    <TouchableOpacity
                      style={s.qtyBtn}
                      onPress={() => handleQty(item.id, item.idColor ?? 0, item.quantite - 1)}>
                      <MaterialCommunityIcons name="minus" size={13} color={COLORS.gold} />
                    </TouchableOpacity>
                    <Text style={s.qtyVal}>{item.quantite}</Text>
                    <TouchableOpacity
                      style={s.qtyBtn}
                      onPress={() => handleQty(item.id, item.idColor ?? 0, item.quantite + 1)}>
                      <MaterialCommunityIcons name="plus" size={13} color={COLORS.gold} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
            ListFooterComponent={
              <View style={s.summary}>
                <View style={s.summaryRow}>
                  <Text style={s.summaryLbl}>Sous-total</Text>
                  <Text style={s.summaryVal}>{total.toLocaleString('fr-MA')} MAD</Text>
                </View>
                <View style={s.summaryRow}>
                  <Text style={s.summaryLbl}>Livraison</Text>
                  <Text style={[s.summaryVal, livraison === 0 && { color: COLORS.success }]}>
                    {livraison === 0 ? 'Gratuite' : `${livraison} MAD`}
                  </Text>
                </View>
                {livraison === 0 && (
                  <View style={s.freeDelivBadge}>
                    <MaterialCommunityIcons name="truck-check" size={14} color={COLORS.success} />
                    <Text style={s.freeDelivTxt}>Livraison offerte pour commandes ≥ {LIVRAISON_GRATUITE} MAD</Text>
                  </View>
                )}
                <View style={s.divider} />
                <View style={s.summaryRow}>
                  <Text style={s.summaryTotal}>Total</Text>
                  <Text style={s.summaryTotalVal}>{totalFinal.toLocaleString('fr-MA')} MAD</Text>
                </View>
              </View>
            }
          />

          {/* CTA */}
          <View style={s.footer}>
            <TouchableOpacity
              style={s.checkoutBtn}
              onPress={() => navigation.navigate('Checkout' as any)}
              activeOpacity={0.88}>
              <MaterialCommunityIcons name="cart-check" size={18} color="#fff" />
              <Text style={s.checkoutTxt}>Passer la commande</Text>
              <Text style={s.checkoutPrice}>{totalFinal.toLocaleString('fr-MA')} MAD</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.bgPage },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    ...SHADOW.sm,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerAccent: { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerCount: { fontSize: 12, color: COLORS.gold, fontWeight: '700' },

  /* Empty */
  emptyWrap:   { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  emptyIconWrap: {
    width: 96, height: 96, borderRadius: RADIUS.full,
    backgroundColor: COLORS.goldPale, alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySub:   { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  shopBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.full,
    paddingHorizontal: 24, paddingVertical: 12, marginTop: 4,
  },
  shopBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },

  /* Item */
  item: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  itemImgWrap: {
    width: 64, height: 64, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgSurface,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemImg: { width: 56, height: 56 },
  itemInfo: { flex: 1, gap: 2 },
  itemName: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, lineHeight: 17 },
  itemColor:{ fontSize: 10, color: COLORS.textMuted, fontWeight: '500' },
  itemPrice:{ fontSize: 14, fontWeight: '900', color: COLORS.gold },
  itemUnit: { fontSize: 10, color: COLORS.textMuted },
  itemActions: { alignItems: 'center', gap: 6 },
  deleteBtn: {
    width: 30, height: 30, borderRadius: RADIUS.full,
    backgroundColor: COLORS.dangerBg, alignItems: 'center', justifyContent: 'center',
  },
  qtyRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.sm,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  qtyBtn: { width: 26, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyVal: { width: 24, textAlign: 'center', fontSize: 12, fontWeight: '800', color: COLORS.textPrimary },

  /* Summary */
  summary: {
    margin: SPACING.lg, backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.lg,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLbl: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  summaryVal: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '700' },
  freeDelivBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.successBg, borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: 8,
  },
  freeDelivTxt: { fontSize: 11, color: COLORS.success, fontWeight: '600', flex: 1 },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: 10 },
  summaryTotal:    { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  summaryTotalVal: { fontSize: 17, fontWeight: '900', color: COLORS.gold },

  /* Footer */
  footer: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? 24 : SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1, borderTopColor: COLORS.border, ...SHADOW.sm,
  },
  checkoutBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.md, height: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    ...SHADOW.md,
  },
  checkoutTxt:   { color: '#fff', fontSize: 15, fontWeight: '800', flex: 1, textAlign: 'center' },
  checkoutPrice: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700' },
});

export { CartScreen };
export default CartScreen;