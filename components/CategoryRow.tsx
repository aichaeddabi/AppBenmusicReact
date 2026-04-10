// ============================================================
//  Ben Music — components/CategoryRow.tsx
// ============================================================

import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';

export interface Category {
  id: number;
  nom: string;
  image?: string;
}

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
    if (lower.includes(key)) {
      return CATEGORY_IMAGES[key];
    }
  }

  return CATEGORY_IMAGES.autre;
};

interface Props {
  categories: Category[];
  onPress?: (category: Category) => void;
  activeId?: number | null;
}

const CategoryRow: React.FC<Props> = ({ categories, onPress, activeId }) => {
  return (
    <View style={styles.wrapper}>
      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => `cat-${item.id}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isActive = activeId === item.id;

          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() => onPress?.(item)}
              activeOpacity={0.8}
            >
              <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                <Image
                  source={getCategoryImage(item.nom ?? '')}
                  style={styles.iconImg}
                  resizeMode="contain"
                />
                <View style={styles.shadowCircle} />
              </View>

              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
              >
                {item.nom ?? 'Catégorie'}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 20,
  },

  list: {
    paddingHorizontal: 16,
  },

  item: {
    alignItems: 'center',
    marginRight: 14,
  },

  iconBox: {
    width: 70,
    height: 70,
    backgroundColor: '#F3F3F3',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconBoxActive: {
    borderWidth: 2,
    borderColor: '#E8B84B',
  },

  iconImg: {
    width: 85,
    height: 85,
  },

  label: {
    marginTop: 6,
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 70,
  },

  labelActive: {
    color: '#E8B84B',
  },

  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  shadowCircle: {
    position: 'absolute',
    bottom: -1,
    width: 30,
    height: 25,
    backgroundColor: 'rgba(9, 85, 172, 0.11)',
    borderRadius: 20,
    transform: [
      { scaleX: 2.2 },
      { rotate: '60deg' },
    ],
  },


});

export default CategoryRow;
