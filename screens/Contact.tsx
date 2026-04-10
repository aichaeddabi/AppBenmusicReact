// ============================================================
//  Ben Music — screens/Contact.tsx
//  Thème Blue Slate Premium
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, SafeAreaView, Alert,
  KeyboardAvoidingView, Platform, ActivityIndicator, Linking,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';

const INFO_CARDS = [
  {
    icon: 'map-marker-outline',
    label: 'Adresse',
    value: 'Casablanca, Maroc',
    bg: COLORS.goldPale,
    color: COLORS.gold,
    action: () => Linking.openURL('https://maps.google.com/?q=Casablanca+Maroc'),
  },
  {
    icon: 'phone-outline',
    label: 'Téléphone',
    value: '+212 5XX-XXXXXX',
    bg: COLORS.successBg,
    color: COLORS.success,
    action: () => Linking.openURL('tel:+2125XXXXXXXX'),
  },
  {
    icon: 'email-outline',
    label: 'Email',
    value: 'contact@benmusic.ma',
    bg: COLORS.dangerBg,
    color: COLORS.danger,
    action: () => Linking.openURL('mailto:contact@benmusic.ma'),
  },
  {
    icon: 'clock-outline',
    label: 'Horaires',
    value: 'Lun–Sam : 9h–18h',
    bg: COLORS.slateLight,
    color: COLORS.slateMid,
    action: undefined,
  },
];

const ContactScreen: React.FC<any> = ({ navigation }) => {
  const [nom,     setNom]     = useState('');
  const [email,   setEmail]   = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const handleSend = async () => {
    if (!nom.trim() || !email.trim() || !message.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Email invalide', 'Veuillez entrer une adresse email valide.');
      return;
    }
    setLoading(true);
    try {
      const body = new URLSearchParams({ nom, email, text: message }).toString();
      const res  = await fetch(`${BASE_URL}/wsm/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = await res.json();
      if (data.codeStatut === 'OK' || data.message === 'succes') {
        Alert.alert(
          '✅ Message envoyé',
          'Merci ! Nous vous répondrons sous 24h ouvrées.',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
        setNom(''); setEmail(''); setMessage('');
      } else {
        Alert.alert('Erreur', data.message ?? 'Une erreur est survenue.');
      }
    } catch {
      Alert.alert('Erreur réseau', 'Impossible d\'envoyer le message.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field: string) => [
    s.input,
    focused === field && s.inputFocused,
  ];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgCard} />

      {/* ── HEADER ─────────────────────────────────────── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Contactez-nous</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* ── HERO ─────────────────────────────────── */}
          <View style={s.hero}>
            <View style={s.heroCircle} />
            <View style={s.heroCircle2} />
            <View style={s.heroIconWrap}>
              <MaterialCommunityIcons name="chat-outline" size={26} color="#fff" />
            </View>
            <Text style={s.heroTitle}>On est là pour vous</Text>
            <Text style={s.heroSub}>Réponse garantie sous 24h ouvrées</Text>
          </View>

          {/* ── INFOS CARTES ─────────────────────────── */}
          <View style={s.section}>
            {INFO_CARDS.map((card, i) => (
              <TouchableOpacity
                key={i}
                style={s.infoCard}
                onPress={card.action}
                activeOpacity={card.action ? 0.75 : 1}
                disabled={!card.action}>
                <View style={[s.infoIconWrap, { backgroundColor: card.bg }]}>
                  <MaterialCommunityIcons name={card.icon} size={18} color={card.color} />
                </View>
                <View style={s.infoText}>
                  <Text style={s.infoLabel}>{card.label}</Text>
                  <Text style={s.infoValue}>{card.value}</Text>
                </View>
                {card.action && (
                  <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.textMuted} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* ── FORMULAIRE ───────────────────────────── */}
          <View style={s.formCard}>
            <View style={s.formHeader}>
              <View style={s.formAccent} />
              <Text style={s.formTitle}>Envoyer un message</Text>
            </View>

            {/* Nom */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Votre nom *</Text>
              <View style={inputStyle('nom')}>
                <MaterialCommunityIcons
                  name="account-outline"
                  size={18}
                  color={focused === 'nom' ? COLORS.gold : COLORS.textMuted}
                />
                <TextInput
                  style={s.textInput}
                  placeholder="Ahmed Benjelloun"
                  placeholderTextColor={COLORS.textMuted}
                  value={nom}
                  onChangeText={setNom}
                  onFocus={() => setFocused('nom')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* Email */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Email *</Text>
              <View style={inputStyle('email')}>
                <MaterialCommunityIcons
                  name="email-outline"
                  size={18}
                  color={focused === 'email' ? COLORS.gold : COLORS.textMuted}
                />
                <TextInput
                  style={s.textInput}
                  placeholder="votre@email.com"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* Message */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Message *</Text>
              <View style={[
                inputStyle('message'),
                s.textareaWrap,
                focused === 'message' && s.inputFocused,
              ]}>
                <MaterialCommunityIcons
                  name="message-text-outline"
                  size={18}
                  color={focused === 'message' ? COLORS.gold : COLORS.textMuted}
                  style={{ marginTop: 2 }}
                />
                <TextInput
                  style={[s.textInput, s.textarea]}
                  placeholder="Bonjour, je souhaite…"
                  placeholderTextColor={COLORS.textMuted}
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  onFocus={() => setFocused('message')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[s.submitBtn, loading && { opacity: 0.75 }]}
              onPress={handleSend}
              disabled={loading}
              activeOpacity={0.85}>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <MaterialCommunityIcons name="send" size={18} color="#fff" />
                  <Text style={s.submitBtnTxt}>Envoyer le message</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: COLORS.bgPage },
  scroll:{ flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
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

  hero: {
    backgroundColor: COLORS.slate, padding: SPACING.xl, paddingBottom: SPACING.xxl,
    position: 'relative', overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute', width: 130, height: 130, borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.04)', right: -25, top: -25,
  },
  heroCircle2: {
    position: 'absolute', width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(23,74,115,0.35)', bottom: -20, left: 20,
  },
  heroIconWrap: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: 'rgba(23,74,115,0.55)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    position: 'relative',
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: 20, color: '#fff', marginBottom: 4,
  },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)' },

  section: { padding: SPACING.lg, gap: SPACING.sm },

  infoCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  infoIconWrap: {
    width: 40, height: 40, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  infoText:  { flex: 1 },
  infoLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 2 },
  infoValue: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },

  formCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.lg, ...SHADOW.md,
  },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.lg },
  formAccent: { width: 4, height: 18, backgroundColor: COLORS.gold, borderRadius: RADIUS.full },
  formTitle:  { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },

  fieldGroup: { marginBottom: SPACING.md },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },

  input: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgInput, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 48,
  },
  inputFocused: { borderColor: COLORS.gold, backgroundColor: COLORS.bgCard },
  textInput:    { flex: 1, color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },

  textareaWrap: { height: 'auto', alignItems: 'flex-start', paddingVertical: SPACING.md },
  textarea:     { height: 90, textAlignVertical: 'top' },

  submitBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.md, height: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm,
    marginTop: SPACING.sm, ...SHADOW.md,
  },
  submitBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },
});

export default ContactScreen;