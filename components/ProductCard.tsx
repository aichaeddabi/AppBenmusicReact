import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { imageUrl, discountPercent } from '../services/api';
import type { ProductItem } from '../services/api';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.44;

interface Props {
  item: ProductItem;
  onPress?: (item: ProductItem) => void;
  style?: object;
}

const ProductCard: React.FC<Props> = ({ item, onPress, style }) => {
  const [imgError, setImgError] = useState(false);

  const title = item?.obj?.titre || item?.obj?.nom || 'Produit';
  const prix = item?.prix ?? item?.obj?.prix ?? 0;
  const oldPrix =
    item?.obj?.newPrix && item?.obj?.newPrix > 0 && item?.obj?.newPrix < item?.obj?.prix
      ? item?.obj?.prix
      : null;
  const discount = oldPrix ? discountPercent(oldPrix, prix) : null;
  const imgSrc = imgError
    ? { uri: 'https://ws.benmusic.ma/bundles/ST/backoffice/images/noimage.jpg' }
    : { uri: imageUrl(item?.img ?? '') };

  const disp = item?.obj?.disp ?? 1;
  const dispInfo =
    disp === 1 ? { label: 'En stock', color: COLORS.dispDispo, bg: COLORS.successBg }
      : disp === 0 ? { label: 'Sur commande', color: COLORS.dispCmd, bg: COLORS.warningBg }
      : disp === 3 ? { label: 'Rupture', color: COLORS.dispRupture, bg: COLORS.dangerBg }
      : disp === 4 ? { label: 'Fin de série', color: COLORS.dispFin, bg: COLORS.bgSurface }
      : null;

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={() => onPress?.(item)}
      activeOpacity={0.88}
    >
      {discount !== null && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>-{discount}%</Text>
        </View>
      )}

      <View style={styles.imgContainer}>
        <Image
          source={imgSrc}
          style={styles.img}
          resizeMode="contain"
          onError={() => setImgError(true)}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        {dispInfo && disp !== 1 && (
          <View style={[styles.dispBadge, { backgroundColor: dispInfo.bg }]}>
            <Text style={[styles.dispText, { color: dispInfo.color }]}>
              {dispInfo.label}
            </Text>
          </View>
        )}

        <View style={styles.priceRow}>
          <Text style={styles.price}>
            {prix.toLocaleString('fr-MA')}
            <Text style={styles.priceCurrency}> MAD</Text>
          </Text>
          {oldPrix && (
            <Text style={styles.oldPrice}>
              {oldPrix.toLocaleString('fr-MA')}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginRight: SPACING.md,
    ...SHADOW.sm,
  },
  badge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  imgContainer: {
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    backgroundColor: '#FAFAF8',
  },
  img: { width: '90%', height: '90%' },
  divider: { height: 1, backgroundColor: COLORS.border },
  info: { padding: SPACING.md, gap: 5, backgroundColor: COLORS.bgCard },
  title: { fontSize: 12, color: COLORS.textPrimary, lineHeight: 17, fontWeight: '700', minHeight: 20},
  dispBadge: { alignSelf: 'flex-start', borderRadius: RADIUS.sm, paddingHorizontal: 7, paddingVertical: 2 },
  dispText: { fontSize: 10, fontWeight: '600' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5, flexWrap: 'wrap', marginTop: 2 },
  price: { fontSize: 14, fontWeight: '800', color: COLORS.gold },
  priceCurrency: { fontSize: 10, fontWeight: '600', color: COLORS.goldDark },
  oldPrice: { fontSize: 10, color: COLORS.danger, textDecorationLine: 'line-through' },
});

export default ProductCard;