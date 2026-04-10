// ============================================================
//  Ben Music — components/SearchBar.tsx  (thème CLAIR)
// ============================================================

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getAutoComplete, imageUrl } from '../services/api';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface Suggestion {
  titre: string;
  img: string;
}

interface Props {
  onSearch: (query: string) => void;
  onClear?: () => void;
  placeholder?: string;
}

const SearchBar: React.FC<Props> = ({
  onSearch,
  onClear,
  placeholder = 'Guitares, pianos, batteries...',
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSuggestions = useCallback(async (text: string) => {
    if (text.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getAutoComplete(text);
      if (res.codeStatut === 'OK') {
        setSuggestions(res.data?.response ?? []);
        setShowSuggestions(true);
      }
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (text: string) => {
    setQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchSuggestions(text), 350);
  };

  const handleSubmit = () => {
    setShowSuggestions(false);
    if (query.trim().length > 0) onSearch(query.trim());
  };

  const handleSuggestion = (titre: string) => {
    setQuery(titre);
    setShowSuggestions(false);
    onSearch(titre);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    onClear?.();
  };

  return (
    <View style={styles.container}>
      <View style={[styles.inputRow, showSuggestions && styles.inputRowOpen]}>

        <MaterialCommunityIcons 
          name="magnify" 
          size={24} 
          color={COLORS.textSecondary} 
        />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={handleChange}
          onSubmitEditing={handleSubmit}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {loading && (
          <ActivityIndicator size="small" color={COLORS.gold} style={styles.loader} />
        )}
        {query.length > 0 && !loading && (
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <View style={styles.clearCircle}>
              <Text style={styles.clearText}>✕</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={suggestions.slice(0, 6)}
            keyExtractor={(_, i) => `sug-${i}`}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[
                  styles.suggItem,
                  index < suggestions.slice(0, 6).length - 1 && styles.suggItemBorder,
                ]}
                onPress={() => handleSuggestion(item.titre)}>
                <View style={styles.suggImgWrap}>
                  <Image
                    source={{ uri: imageUrl(item.img) }}
                    style={styles.suggImg}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.suggText} numberOfLines={1}>
                  {item.titre}
                </Text>
                <Text style={styles.suggArrow}>›</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    zIndex: 100,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgInput,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 48,
    gap: SPACING.sm,
  },
  inputRowOpen: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.bgCard,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    height: '100%',
  },
  loader: {
    marginLeft: SPACING.sm,
  },
  clearBtn: {
    padding: 2,
  },
  clearCircle: {
    width: 20,
    height: 20,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '700',
  },
  dropdown: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: COLORS.gold,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
    maxHeight: 280,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  suggItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    gap: SPACING.md,
  },
  suggItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  suggImgWrap: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggImg: {
    width: 36,
    height: 36,
  },
  suggText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  suggArrow: {
    color: COLORS.textMuted,
    fontSize: 18,
    fontWeight: '300',
  },
});

export default SearchBar;