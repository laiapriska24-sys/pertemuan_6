// components/ProductCard.js
// Komponen card produk — dirender oleh FlatList via renderItem

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { formatPrice } from '../data/products';

// Komponen bintang rating
const StarRating = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Text key={i} style={styles.star}>
          {i <= fullStars ? '★' : hasHalf && i === fullStars + 1 ? '⯨' : '☆'}
        </Text>
      ))}
      <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
    </View>
  );
};

// Komponen badge kategori
const CategoryBadge = ({ category }) => {
  const colors = {
    Smartphone: '#3B82F6',
    Laptop: '#8B5CF6',
    Audio: '#EC4899',
    Tablet: '#06B6D4',
    Wearable: '#10B981',
    Kamera: '#F59E0B',
    Aksesoris: '#6366F1',
  };
  const color = colors[category] || '#64748B';

  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
      <Text style={[styles.badgeText, { color }]}>{category}</Text>
    </View>
  );
};

// ─── ProductCard — komponen utama ───────────────────────────────────────────
const ProductCard = ({ item, isGrid = false, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.card, isGrid ? styles.cardGrid : styles.cardList]}
      onPress={() => onPress && onPress(item)}
      activeOpacity={0.85}
    >
      {/* Emoji gambar produk */}
      <View style={[styles.imageBox, isGrid ? styles.imageBoxGrid : styles.imageBoxList]}>
        <Text style={[styles.imageEmoji, isGrid ? styles.emojiGrid : styles.emojiList]}>
          {item.image}
        </Text>
        {item.stock <= 8 && (
          <View style={styles.lowStockBadge}>
            <Text style={styles.lowStockText}>Stok {item.stock}</Text>
          </View>
        )}
      </View>

      {/* Konten info produk */}
      <View style={[styles.info, isGrid ? styles.infoGrid : styles.infoList]}>
        <CategoryBadge category={item.category} />

        <Text style={styles.name} numberOfLines={isGrid ? 2 : 1}>
          {item.name}
        </Text>

        <StarRating rating={item.rating} />

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
          {!isGrid && (
            <Text style={styles.sold}>{item.sold.toLocaleString()} terjual</Text>
          )}
        </View>

        {isGrid && (
          <Text style={styles.sold}>{item.sold.toLocaleString()} terjual</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // ── Card Container ──────────────────────────────────────────────────────
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    margin: 6,
  },
  cardList: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 14,
  },
  cardGrid: {
    flex: 1,
    flexDirection: 'column',
  },

  // ── Image Box ───────────────────────────────────────────────────────────
  imageBox: {
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageBoxList: {
    width: 90,
    height: 90,
    borderRadius: 12,
    margin: 12,
  },
  imageBoxGrid: {
    height: 110,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  imageEmoji: {
    textAlign: 'center',
  },
  emojiList: {
    fontSize: 42,
  },
  emojiGrid: {
    fontSize: 52,
  },

  // ── Low Stock Badge ─────────────────────────────────────────────────────
  lowStockBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  lowStockText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#EF4444',
  },

  // ── Info Area ───────────────────────────────────────────────────────────
  info: {
    gap: 5,
  },
  infoList: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 4,
    gap: 5,
  },
  infoGrid: {
    padding: 12,
    gap: 5,
  },

  // ── Badge ───────────────────────────────────────────────────────────────
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Product Name ────────────────────────────────────────────────────────
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
  },

  // ── Stars ───────────────────────────────────────────────────────────────
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  star: {
    fontSize: 11,
    color: '#F59E0B',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    marginLeft: 3,
  },

  // ── Price & Sold ────────────────────────────────────────────────────────
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0EA5E9',
    letterSpacing: -0.3,
  },
  sold: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '500',
    marginTop: 1,
  },
});

export default ProductCard;