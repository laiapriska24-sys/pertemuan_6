// screens/HomeScreen.js
// Layar utama ShopList — FlatList + Search + Filter + Sort + Toggle View

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  SectionList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { PRODUCTS, CATEGORIES } from '../data/products';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';

// ─── Konstanta ────────────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { key: 'default', label: 'Relevansi' },
  { key: 'price_asc', label: 'Harga ↑' },
  { key: 'price_desc', label: 'Harga ↓' },
  { key: 'rating', label: 'Rating ↑' },
];

// ─── Empty State Component ────────────────────────────────────────────────────
const EmptyState = ({ query, category }) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyEmoji}>🔦</Text>
    <Text style={styles.emptyTitle}>Produk Tidak Ditemukan</Text>
    <Text style={styles.emptyMessage}>
      {query
        ? `Hasil untuk "${query}" ${category !== 'Semua' ? `di kategori "${category}"` : ''} tidak ada.`
        : `Belum ada produk di kategori "${category}".`}
    </Text>
    <Text style={styles.emptyHint}>
      💡 Coba ubah kata kunci atau pilih kategori lain
    </Text>
  </View>
);

// ─── HomeScreen ───────────────────────────────────────────────────────────────
const HomeScreen = () => {
  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [activeSort, setActiveSort] = useState('default');
  const [isGridView, setIsGridView] = useState(false);
  const [isSectionMode, setIsSectionMode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // ── Pull-to-Refresh handler ──────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulasi fetch data (misal dari API)
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('✅ Diperbarui', 'Data produk telah diperbarui!');
    }, 1500);
  }, []);

  // ── Fungsi sort produk ───────────────────────────────────────────────────
  const sortProducts = useCallback((products, sortKey) => {
    const sorted = [...products];
    switch (sortKey) {
      case 'price_asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      default:
        return sorted; // urutan asli (id)
    }
  }, []);

  // ── Filter + Search + Sort — computed dari useMemo ───────────────────────
  const filteredProducts = useMemo(() => {
    let result = PRODUCTS;

    // Filter kategori
    if (activeCategory !== 'Semua') {
      result = result.filter((p) => p.category === activeCategory);
    }

    // Filter search (case-insensitive)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }

    // Sort
    return sortProducts(result, activeSort);
  }, [searchQuery, activeCategory, activeSort, sortProducts]);

  // ── Data untuk SectionList (produk dikelompokkan per kategori) ───────────
  const sectionData = useMemo(() => {
    const grouped = {};
    filteredProducts.forEach((product) => {
      if (!grouped[product.category]) grouped[product.category] = [];
      grouped[product.category].push(product);
    });
    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [filteredProducts]);

  // ── Handler card press ───────────────────────────────────────────────────
  const handleCardPress = useCallback((item) => {
    Alert.alert(
      item.image + ' ' + item.name,
      `Kategori: ${item.category}\nHarga: Rp ${item.price.toLocaleString('id-ID')}\nRating: ${item.rating} ⭐\nTerjual: ${item.sold}x`,
      [{ text: 'Tutup' }]
    );
  }, []);

  // ── keyExtractor — menggunakan id unik, bukan index ──────────────────────
  const keyExtractor = useCallback((item) => item.id.toString(), []);

  // ── renderItem untuk FlatList ────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item }) => (
      <ProductCard
        item={item}
        isGrid={isGridView}
        onPress={handleCardPress}
      />
    ),
    [isGridView, handleCardPress]
  );

  // ── renderItem untuk SectionList ─────────────────────────────────────────
  const renderSectionItem = useCallback(
    ({ item }) => (
      <ProductCard item={item} isGrid={false} onPress={handleCardPress} />
    ),
    [handleCardPress]
  );

  // ── Section header ───────────────────────────────────────────────────────
  const renderSectionHeader = useCallback(
    ({ section }) => (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{section.title}</Text>
        <Text style={styles.sectionCount}>{section.data.length} produk</Text>
      </View>
    ),
    []
  );

  // ── ListEmptyComponent ───────────────────────────────────────────────────
  const ListEmpty = useCallback(
    () => <EmptyState query={searchQuery} category={activeCategory} />,
    [searchQuery, activeCategory]
  );

  // ── Column wrapper untuk grid view ───────────────────────────────────────
  const renderColumnWrapper = useCallback(
    (props) => <View style={styles.columnWrapper} {...props} />,
    []
  );

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0F9FF" />

      {/* ── HEADER ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>ShopList 🛒</Text>
          <Text style={styles.productCount}>
            {filteredProducts.length} dari {PRODUCTS.length} produk
          </Text>
        </View>

        {/* Toggle view: list ↔ grid */}
        <View style={styles.headerActions}>
          {/* Toggle SectionList mode */}
          <TouchableOpacity
            style={[styles.iconBtn, isSectionMode && styles.iconBtnActive]}
            onPress={() => setIsSectionMode(!isSectionMode)}
          >
            <Text style={styles.iconBtnText}>{isSectionMode ? '📋' : '📂'}</Text>
          </TouchableOpacity>

          {/* Toggle list / grid — disabled saat section mode */}
          {!isSectionMode && (
            <TouchableOpacity
              style={[styles.iconBtn, isGridView && styles.iconBtnActive]}
              onPress={() => setIsGridView(!isGridView)}
            >
              <Text style={styles.iconBtnText}>{isGridView ? '▦' : '☰'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── SEARCH BAR ──────────────────────────────────────────────────── */}
      <View style={styles.searchWrapper}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari gadget, laptop, audio..."
        />
      </View>

      {/* ── FILTER KATEGORI (chip) ───────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── SORT OPTIONS ────────────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortRow}
        contentContainerStyle={styles.sortContent}
      >
        <Text style={styles.sortLabel}>Urut: </Text>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortChip, activeSort === opt.key && styles.sortChipActive]}
            onPress={() => setActiveSort(opt.key)}
          >
            <Text style={[styles.sortChipText, activeSort === opt.key && styles.sortChipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── PRODUCT LIST ────────────────────────────────────────────────── */}
      {isSectionMode ? (
        // ── E3: SectionList mode — produk dikelompokkan per kategori ──
        <SectionList
          sections={sectionData}
          keyExtractor={keyExtractor}
          renderItem={renderSectionItem}
          renderSectionHeader={renderSectionHeader}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={[
            styles.listContent,
            sectionData.length === 0 && styles.listContentEmpty,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#0EA5E9']}
              tintColor="#0EA5E9"
            />
          }
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        // ── FlatList mode (list atau grid) ────────────────────────────
        <FlatList
          data={filteredProducts}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListEmptyComponent={ListEmpty}
          // E2: Toggle grid/list menggunakan numColumns
          key={isGridView ? 'grid' : 'list'} // key wajib diubah saat numColumns berubah
          numColumns={isGridView ? 2 : 1}
          columnWrapperStyle={isGridView ? styles.columnWrapper : undefined}
          contentContainerStyle={[
            styles.listContent,
            filteredProducts.length === 0 && styles.listContentEmpty,
          ]}
          // R6: Pull-to-Refresh
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#0EA5E9']}
              tintColor="#0EA5E9"
            />
          }
          showsVerticalScrollIndicator={false}
          // Performa
          removeClippedSubviews
          maxToRenderPerBatch={10}
          initialNumToRender={8}
          windowSize={5}
        />
      )}
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F0F9FF',
  },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#F0F9FF',
  },
  appName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0C4A6E',
    letterSpacing: -0.5,
  },
  productCount: {
    fontSize: 12,
    color: '#0EA5E9',
    fontWeight: '600',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E0F2FE',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconBtnActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0284C7',
  },
  iconBtnText: {
    fontSize: 16,
  },

  // ── Search ───────────────────────────────────────────────────────────────
  searchWrapper: {
    paddingHorizontal: 18,
    paddingBottom: 10,
  },

  // ── Filter Chips ──────────────────────────────────────────────────────────
  filterRow: {
    maxHeight: 44,
    marginBottom: 6,
  },
  filterContent: {
    paddingHorizontal: 18,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
  },
  chipActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0284C7',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369A1',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },

  // ── Sort Chips ───────────────────────────────────────────────────────────
  sortRow: {
    maxHeight: 38,
    marginBottom: 10,
  },
  sortContent: {
    paddingHorizontal: 18,
    gap: 6,
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginRight: 4,
    alignSelf: 'center',
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sortChipActive: {
    backgroundColor: '#0C4A6E',
    borderColor: '#0C4A6E',
  },
  sortChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
  },

  // ── List ─────────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  columnWrapper: {
    justifyContent: 'flex-start',
  },

  // ── Section Header ────────────────────────────────────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0C4A6E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0EA5E9',
  },

  // ── Empty State ──────────────────────────────────────────────────────────
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 10,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0C4A6E',
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: '#0EA5E9',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 6,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
});

export default HomeScreen;