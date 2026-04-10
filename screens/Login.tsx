// ============================================================
//  Ben Music — screens/Login.tsx
//  Thème Blue Slate Premium — Connexion avec JWT
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, SafeAreaView, Alert,
  KeyboardAvoidingView, Platform, ActivityIndicator, Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';

const LoginScreen: React.FC<any> = ({ navigation }) => {
  const [email,        setEmail]       = useState('');
  const [password,     setPassword]    = useState('');
  const [showPass,     setShowPass]    = useState(false);
  const [loading,      setLoading]     = useState(false);
  const [loadingReset, setLoadingReset]= useState(false);
  const [focused,      setFocused]     = useState<string | null>(null);
  const [emailError,   setEmailError]  = useState('');
  const [passError,    setPassError]   = useState('');

  const validate = () => {
    let valid = true;
    setEmailError(''); setPassError('');
    if (!email.trim()) { setEmailError('Email requis'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailError('Email invalide'); valid = false; }
    if (!password) { setPassError('Mot de passe requis'); valid = false; }
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const body = new URLSearchParams({
        formName: 'connect',
        email,
        password,
      }).toString();

      const res  = await fetch(`${BASE_URL}/wsm/connexion/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = await res.json();

      if (data.codeStatut === 'OK') {
        // Sauvegarder token + user
        await AsyncStorage.setItem('token', data.data?.token ?? '');
        await AsyncStorage.setItem('user',  JSON.stringify(data.data?.membre ?? {}));
        await AsyncStorage.setItem('commandeId', String(data.data?.IdCommande ?? ''));

        navigation.replace('MainTabs');
      } else {
        Alert.alert('Connexion échouée', data.message ?? 'Email ou mot de passe incorrect.');
      }
    } catch {
      Alert.alert('Erreur réseau', 'Impossible de se connecter.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Email requis', 'Entrez votre adresse email pour réinitialiser le mot de passe.');
      setFocused('email');
      return;
    }
    setLoadingReset(true);
    try {
      const body = new URLSearchParams({ formName: 'forget', email }).toString();
      const res  = await fetch(`${BASE_URL}/wsm/connexion/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = await res.json();
      Alert.alert(
        data.codeStatut === 'OK' ? '📧 Email envoyé' : 'Erreur',
        data.message,
      );
    } catch {
      Alert.alert('Erreur réseau');
    } finally {
      setLoadingReset(false);
    }
  };

  const inputWrap = (field: string, hasError?: boolean) => [
    s.inputWrap,
    focused === field && s.inputWrapFocused,
    hasError && s.inputWrapError,
  ];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.slate} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}>

          {/* ── HERO SLATE ───────────────────────────── */}
          <View style={s.hero}>
            <View style={s.heroDecoC1} />
            <View style={s.heroDecoC2} />
            <View style={s.logoWrap}>
              <Image
                source={require('../assets/Ben-Music-Logo.png')}
                style={s.logoImg}
                resizeMode="contain"
              />
            </View>
            <Text style={s.heroTitle}>Bon retour !</Text>
            <Text style={s.heroSub}>Connectez-vous à votre compte Ben Music</Text>
          </View>

          {/* ── BODY ─────────────────────────────────── */}
          <View style={s.body}>

            {/* Tabs Connexion / Inscription */}
            <View style={s.tabsRow}>
              <View style={[s.tabItem, s.tabItemActive]}>
                <Text style={[s.tabText, s.tabTextActive]}>Connexion</Text>
              </View>
              <TouchableOpacity
                style={s.tabItem}
                onPress={() => navigation.navigate('Register')}>
                <Text style={s.tabText}>Inscription</Text>
              </TouchableOpacity>
            </View>

            {/* Email */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Adresse email</Text>
              <View style={inputWrap('email', !!emailError)}>
                <MaterialCommunityIcons
                  name="email-outline" size={18}
                  color={focused === 'email' ? COLORS.gold : COLORS.textMuted}
                />
                <TextInput
                  style={s.textInput}
                  placeholder="votre@email.com"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={t => { setEmail(t); setEmailError(''); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                />
              </View>
              {!!emailError && <Text style={s.fieldError}>{emailError}</Text>}
            </View>

            {/* Mot de passe */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Mot de passe</Text>
              <View style={inputWrap('password', !!passError)}>
                <MaterialCommunityIcons
                  name="lock-outline" size={18}
                  color={focused === 'password' ? COLORS.gold : COLORS.textMuted}
                />
                <TextInput
                  style={s.textInput}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textMuted}
                  value={password}
                  onChangeText={t => { setPassword(t); setPassError(''); }}
                  secureTextEntry={!showPass}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <MaterialCommunityIcons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={18} color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {!!passError && <Text style={s.fieldError}>{passError}</Text>}
            </View>

            {/* Mot de passe oublié */}
            <TouchableOpacity
              style={s.forgotRow}
              onPress={handleForgotPassword}
              disabled={loadingReset}>
              {loadingReset
                ? <ActivityIndicator size="small" color={COLORS.gold} />
                : <Text style={s.forgotTxt}>Mot de passe oublié ?</Text>
              }
            </TouchableOpacity>

            {/* CTA Connexion */}
            <TouchableOpacity
              style={[s.primaryBtn, loading && { opacity: 0.75 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <>
                    <MaterialCommunityIcons name="login" size={18} color="#fff" />
                    <Text style={s.primaryBtnTxt}>Se connecter</Text>
                  </>
              }
            </TouchableOpacity>

            {/* Séparateur */}
            <View style={s.divider}>
              <View style={s.dividerLine} />
              <Text style={s.dividerTxt}>ou continuer avec</Text>
              <View style={s.dividerLine} />
            </View>

            {/* Boutons sociaux */}
            <View style={s.socialRow}>
              <TouchableOpacity style={s.socialBtn}>
                <Text style={s.socialIcon}>G</Text>
                <Text style={s.socialTxt}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.socialBtn}>
                <Text style={[s.socialIcon, { color: '#1877F2' }]}>f</Text>
                <Text style={s.socialTxt}>Facebook</Text>
              </TouchableOpacity>
            </View>

            {/* Lien inscription */}
            <View style={s.bottomRow}>
              <Text style={s.bottomTxt}>Pas encore de compte ? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={s.bottomLink}>S'inscrire →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.slate },
  scroll: { flex: 1 },

  /* Hero */
  hero: {
    backgroundColor: COLORS.slate,
    paddingTop: SPACING.xxl, paddingBottom: SPACING.xxxl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center', position: 'relative', overflow: 'hidden',
  },
  heroDecoC1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(23,74,115,0.40)', right: -30, top: -30,
  },
  heroDecoC2: {
    position: 'absolute', width: 110, height: 110, borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.04)', left: -20, bottom: -15,
  },
  logoWrap: {
    width: 70, height: 70, borderRadius: 20,
    backgroundColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)',
    ...SHADOW.md,
    position: 'relative',
  },
  logoImg: { width: 54, height: 54, tintColor: '#fff' },
  heroTitle: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: 22, color: '#fff', marginBottom: 6, textAlign: 'center',
  },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.55)', textAlign: 'center' },

  /* Body card */
  body: {
    backgroundColor: COLORS.bgPage,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    marginTop: -16,
    padding: SPACING.xl,
    flex: 1,
    minHeight: 480,
  },

  /* Tabs */
  tabsRow: {
    flexDirection: 'row', backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md, padding: 3, marginBottom: SPACING.xl,
  },
  tabItem: {
    flex: 1, paddingVertical: 9,
    alignItems: 'center', borderRadius: RADIUS.sm,
  },
  tabItemActive: {
    backgroundColor: COLORS.bgCard,
    ...SHADOW.sm,
  },
  tabText:       { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.gold },

  /* Fields */
  fieldGroup: { marginBottom: SPACING.md },
  fieldLabel: {
    fontSize: 11, fontWeight: '700',
    color: COLORS.textSecondary, marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgInput, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 50,
  },
  inputWrapFocused: { borderColor: COLORS.gold, backgroundColor: COLORS.bgCard },
  inputWrapError:   { borderColor: COLORS.danger, backgroundColor: COLORS.dangerBg },
  textInput: { flex: 1, color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },
  fieldError:{ fontSize: 11, color: COLORS.danger, marginTop: 4, fontWeight: '600' },

  forgotRow: { alignItems: 'flex-end', marginBottom: SPACING.xl },
  forgotTxt: { fontSize: 12, color: COLORS.gold, fontWeight: '700' },

  /* Buttons */
  primaryBtn: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.md, height: 52,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm,
    marginBottom: SPACING.xl, ...SHADOW.md,
  },
  primaryBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },

  /* Divider */
  divider: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerTxt:  { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },

  /* Social */
  socialRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  socialBtn: {
    flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCard,
  },
  socialIcon: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  socialTxt:  { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },

  /* Bottom */
  bottomRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  bottomTxt:  { fontSize: 13, color: COLORS.textMuted },
  bottomLink: { fontSize: 13, color: COLORS.gold, fontWeight: '800' },
});

export default LoginScreen;