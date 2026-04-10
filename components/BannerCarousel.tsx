// ============================================================
//  Ben Music — components/BannerCarousel.tsx
// ============================================================

import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import { imageUrl, Slider, SliderImage } from '../services/api';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');
const SLIDE_WIDTH = width - SPACING.lg * 2;
const SLIDE_HEIGHT = 210;

// const SLIDE_COLORS = [
//   '#FF6B6B',
//   '#4ECDC4',
//   '#1A73E8',
//   '#F7B801',
//   '#6A4C93',
//   '#00C853',
// ];

const SLIDE_COLORS = [
  '#174a73da',
  '#D76D77',
  '#8d0c07c9',
  '#4A90E2',
  '#1F2A44',
  '#223A5E',
];

// const SLIDE_COLORS = [
//   ['#0F2027', '#2C5364'], // dark blue
//   ['#1A1A2E', '#16213E'], // deep night
//   ['#3A1C71', '#D76D77'], // purple pink
//   ['#141E30', '#243B55'], // navy
//   ['#000000', '#434343'], // black gradient
//   ['#232526', '#414345'], // dark grey
// ];


const BannerCarousel: React.FC<{
  sliders: Slider[];
  onSlidePress?: (s: Slider) => void;
}> = ({ sliders, onSlidePress }) => {
  const flatRef = useRef<FlatList<Slider>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (sliders.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % sliders.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);

    return () => clearInterval(timer);
  }, [sliders.length]);

  const renderItem = ({ item, index }: { item: Slider; index: number }) => {
    const images: SliderImage[] = item.images || [];

    const bgColor = SLIDE_COLORS[index % SLIDE_COLORS.length];

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onSlidePress?.(item)}
        style={[styles.slide, { backgroundColor: bgColor }]}
      >
        {/* 🔥 Background circles */}
        <View style={styles.circleBg} />
        <View style={styles.circleBg2} />

        <View style={styles.container}>
          {/* Main Image */}
          {images[0] && (
            <View style={styles.mainBox}>
              <Image
                source={{ uri: imageUrl(images[0].image) }}
                style={styles.imgFull}
              />
            </View>
          )}

          {/* Side Images */}
          {images.length > 1 && (
            <View style={styles.sideBox}>
              {images.slice(1, 3).map((img, idx) => (
                <Image
                  key={img.id}
                  source={{ uri: imageUrl(img.image) }}
                  style={[
                    styles.sideImg,
                    idx === 0 && { marginBottom: 4 },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Title badge */}
        {item.title && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.title}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatRef}
        data={sliders}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={SLIDE_WIDTH}
        decelerationRate="fast"
        keyExtractor={(item) => item.id.toString()}
        getItemLayout={(_, index) => ({
          length: SLIDE_WIDTH,
          offset: SLIDE_WIDTH * index,
          index,
        })}
        onMomentumScrollEnd={(e) => {
          const newIndex = Math.round(
            e.nativeEvent.contentOffset.x / SLIDE_WIDTH
          );
          setActiveIndex(newIndex);
        }}
        renderItem={renderItem}
      />

      {/* Pagination */}
      <View style={styles.dots}>
        {sliders.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
  },

  slide: {
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },

  circleBg: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    top: -40,
    right: -40,
  },

  circleBg2: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 180,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    bottom: -100,
    left: -50,
  },

  container: {
    flexDirection: 'row',
    flex: 1,
    zIndex: 2,
  },

  mainBox: {
    flex: 2,
  },

  sideBox: {
    flex: 1,
    paddingLeft: 4,
  },

  imgFull: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    borderRadius: RADIUS.xl,
  },

  sideImg: {
    flex: 1,
    width: '100%',
    resizeMode: 'contain',
    borderRadius: 8,
  },

  badge: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.gold,
    zIndex: 3,
  },

  badgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 6,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
  },

  dotActive: {
    width: 20,
    backgroundColor: COLORS.gold,
  },
});

export default BannerCarousel;
