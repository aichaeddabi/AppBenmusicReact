// ============================================================
//  Ben Music — screens/Register.tsx
//  Thème Blue Slate Premium — Inscription multi-étapes + API
// ============================================================

import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, SafeAreaView, Alert,
  KeyboardAvoidingView, Platform, ActivityIndicator,
  Animated, Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

const BASE_URL = 'https://ws.benmusic.ma';

// ---- Types ------------------------------------------------
interface FormData {
  civilite: 'M' | 'Mme';
  nom:      string;
  prenom:   string;
  mobile:   string;
  tel:      string;
  adresse:  string;
  ville:    string;
  email:    string;
  password: string;
  password2:string;
}

// ---- Étapes -----------------------------------------------
const STEPS = [
  { id: 1, label: 'Identité',   icon: 'account-outline'     },
  { id: 2, label: 'Coordonnées',icon: 'map-marker-outline'   },
  { id: 3, label: 'Sécurité',   icon: 'shield-key-outline'  },
];

// ---- Villes Maroc -----------------------------------------
const VILLES = [
  'Casablanca','Rabat','Marrakech','Fès','Agadir',
  'Tanger','Meknès','Oujda','Kenitra','Tétouan',
  'Salé','Mohammedia','El Jadida','Béni Mellal','Khouribga',
];

const RegisterScreen: React.FC<any> = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>({
    civilite: 'M', nom: '', prenom: '', mobile: '',
    tel: '', adresse: '', ville: '', email: '', password: '', password2: '',
  });
  const [showPass,   setShowPass]   = useState(false);
  const [showPass2,  setShowPass2]  = useState(false);
  const [acceptCGU,  setAcceptCGU]  = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [focused,    setFocused]    = useState<string | null>(null);
  const [errors,     setErrors]     = useState<Partial<FormData & { cgu: string }>>({});
  const [showVilles, setShowVilles] = useState(false);

  const progressAnim = useRef(new Animated.Value((step - 1) / (STEPS.length - 1))).current;

  const update = (field: keyof FormData, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
  };

  const animateProgress = (nextStep: number) => {
    Animated.spring(progressAnim, {
      toValue: (nextStep - 1) / (STEPS.length - 1),
      useNativeDriver: false,
    }).start();
  };

  // ---- Validation par étape --------------------------------
  const validateStep = (): boolean => {
    const e: typeof errors = {};
    if (step === 1) {
      if (!form.nom.trim())    e.nom    = 'Nom requis';
      if (!form.prenom.trim()) e.prenom = 'Prénom requis';
    }
    if (step === 2) {
      if (!form.mobile.trim()) e.mobile = 'Mobile requis';
      else if (!/^0[0-9]([ .-]?[0-9]{2}){4}$/.test(form.mobile)) e.mobile = 'Format: 0600000000';
      if (!form.adresse.trim()) e.adresse = 'Adresse requise';
      if (!form.ville.trim())   e.ville   = 'Ville requise';
    }
    if (step === 3) {
      if (!form.email.trim()) e.email = 'Email requis';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalide';
      if (!form.password) e.password = 'Mot de passe requis';
      else if (form.password.length < 8) e.password = 'Minimum 8 caractères';
      if (form.password !== form.password2) e.password2 = 'Mots de passe différents';
      if (!acceptCGU) (e as any).cgu = 'Acceptez les CGU';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!validateStep()) return;
    if (step < STEPS.length) {
      const next = step + 1;
      setStep(next);
      animateProgress(next);
    }
  };

  const goBack = () => {
    if (step > 1) {
      const prev = step - 1;
      setStep(prev);
      animateProgress(prev);
    } else {
      navigation.goBack();
    }
  };

  // ---- Submit ----------------------------------------------
  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const res  = await fetch(`${BASE_URL}/wsm/creer-compte/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form }),
      });
      const data = await res.json();

      if (data.codeStatut === 'OK') {
        await AsyncStorage.setItem('token',      data.data?.token ?? '');
        await AsyncStorage.setItem('user',       JSON.stringify(data.data?.membre ?? {}));
        await AsyncStorage.setItem('commandeId', String(data.data?.commande ?? ''));
        Alert.alert(
          '🎉 Compte créé !',
          'Bienvenue chez Ben Music !',
          [{ text: 'Commencer', onPress: () => navigation.replace('MainTabs') }],
        );
      } else {
        Alert.alert('Erreur', data.message ?? 'Inscription impossible.');
      }
    } catch {
      Alert.alert('Erreur réseau', 'Impossible de créer le compte.');
    } finally {
      setLoading(false);
    }
  };

  const inputWrap = (field: keyof FormData) => [
    s.inputWrap,
    focused === field && s.inputWrapFocused,
    errors[field] && s.inputWrapError,
  ];

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // ---- RENDER ─────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.slate} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}>

          {/* ── HERO ─────────────────────────────────── */}
          <View style={s.hero}>
            <View style={s.heroDecoC1} /><View style={s.heroDecoC2} />
            <View style={s.logoWrap}>
              <MaterialCommunityIcons name="music-note" size={28} color="#fff" />
            </View>
            <Text style={s.heroTitle}>Créer un compte</Text>
            <Text style={s.heroSub}>Rejoignez la famille Ben Music</Text>
          </View>

          {/* ── BODY ─────────────────────────────────── */}
          <View style={s.body}>

            {/* Tabs */}
            <View style={s.tabsRow}>
              <TouchableOpacity
                style={s.tabItem}
                onPress={() => navigation.navigate('Login')}>
                <Text style={s.tabText}>Connexion</Text>
              </TouchableOpacity>
              <View style={[s.tabItem, s.tabItemActive]}>
                <Text style={[s.tabText, s.tabTextActive]}>Inscription</Text>
              </View>
            </View>

            {/* Stepper */}
            <View style={s.stepperWrap}>
              {/* Barre de progression */}
              <View style={s.progressTrack}>
                <Animated.View style={[s.progressFill, { width: progressWidth }]} />
              </View>

              {/* Icônes étapes */}
              <View style={s.stepsRow}>
                {STEPS.map((st, i) => (
                  <View key={st.id} style={s.stepItem}>
                    <View style={[
                      s.stepCircle,
                      st.id <  step && s.stepDone,
                      st.id === step && s.stepActive,
                    ]}>
                      {st.id < step
                        ? <MaterialCommunityIcons name="check" size={14} color="#fff" />
                        : <MaterialCommunityIcons
                            name={st.icon}
                            size={14}
                            color={st.id === step ? '#fff' : COLORS.textMuted}
                          />
                      }
                    </View>
                    <Text style={[s.stepLabel, st.id === step && s.stepLabelActive]}>
                      {st.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* ──── ÉTAPE 1 — IDENTITÉ ─────────────────── */}
            {step === 1 && (
              <View style={s.stepContent}>
                {/* Civilité */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Civilité</Text>
                  <View style={s.genderRow}>
                    {(['M', 'Mme'] as const).map(c => (
                      <TouchableOpacity
                        key={c}
                        style={[s.genderBtn, form.civilite === c && s.genderBtnActive]}
                        onPress={() => update('civilite', c)}>
                        <MaterialCommunityIcons
                          name={c === 'M' ? 'gender-male' : 'gender-female'}
                          size={16}
                          color={form.civilite === c ? COLORS.goldDark : COLORS.textSecondary}
                        />
                        <Text style={[s.genderTxt, form.civilite === c && s.genderTxtActive]}>
                          {c === 'M' ? 'Monsieur' : 'Madame'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Nom */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Nom *</Text>
                  <View style={inputWrap('nom')}>
                    <MaterialCommunityIcons name="account-outline" size={18}
                      color={focused === 'nom' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="Benjelloun"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.nom}
                      onChangeText={t => update('nom', t)}
                      autoCapitalize="words"
                      onFocus={() => setFocused('nom')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                  {errors.nom && <Text style={s.fieldError}>{errors.nom}</Text>}
                </View>

                {/* Prénom */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Prénom *</Text>
                  <View style={inputWrap('prenom')}>
                    <MaterialCommunityIcons name="account-outline" size={18}
                      color={focused === 'prenom' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="Ahmed"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.prenom}
                      onChangeText={t => update('prenom', t)}
                      autoCapitalize="words"
                      onFocus={() => setFocused('prenom')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                  {errors.prenom && <Text style={s.fieldError}>{errors.prenom}</Text>}
                </View>
              </View>
            )}

            {/* ──── ÉTAPE 2 — COORDONNÉES ──────────────── */}
            {step === 2 && (
              <View style={s.stepContent}>
                {/* Mobile */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Mobile *</Text>
                  <View style={inputWrap('mobile')}>
                    <MaterialCommunityIcons name="cellphone" size={18}
                      color={focused === 'mobile' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="0600000000"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.mobile}
                      onChangeText={t => update('mobile', t)}
                      keyboardType="phone-pad"
                      onFocus={() => setFocused('mobile')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                  {errors.mobile && <Text style={s.fieldError}>{errors.mobile}</Text>}
                </View>

                {/* Téléphone fixe (optionnel) */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Téléphone fixe <Text style={s.optionalTxt}>(optionnel)</Text></Text>
                  <View style={inputWrap('tel')}>
                    <MaterialCommunityIcons name="phone-outline" size={18}
                      color={focused === 'tel' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="0522000000"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.tel}
                      onChangeText={t => update('tel', t)}
                      keyboardType="phone-pad"
                      onFocus={() => setFocused('tel')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                </View>

                {/* Adresse */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Adresse *</Text>
                  <View style={inputWrap('adresse')}>
                    <MaterialCommunityIcons name="home-outline" size={18}
                      color={focused === 'adresse' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="N° rue, quartier…"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.adresse}
                      onChangeText={t => update('adresse', t)}
                      onFocus={() => setFocused('adresse')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                  {errors.adresse && <Text style={s.fieldError}>{errors.adresse}</Text>}
                </View>

                {/* Ville */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Ville *</Text>
                  <TouchableOpacity
                    style={[s.inputWrap, errors.ville && s.inputWrapError]}
                    onPress={() => setShowVilles(!showVilles)}>
                    <MaterialCommunityIcons name="map-marker-outline" size={18} color={COLORS.textMuted} />
                    <Text style={[s.textInput, { color: form.ville ? COLORS.textPrimary : COLORS.textMuted }]}>
                      {form.ville || 'Sélectionner une ville'}
                    </Text>
                    <MaterialCommunityIcons
                      name={showVilles ? 'chevron-up' : 'chevron-down'}
                      size={16} color={COLORS.textMuted}
                    />
                  </TouchableOpacity>
                  {errors.ville && <Text style={s.fieldError}>{errors.ville}</Text>}

                  {showVilles && (
                    <View style={s.villeDropdown}>
                      <ScrollView style={{ maxHeight: 180 }} showsVerticalScrollIndicator={false}>
                        {VILLES.map(v => (
                          <TouchableOpacity
                            key={v}
                            style={[s.villeItem, form.ville === v && s.villeItemActive]}
                            onPress={() => { update('ville', v); setShowVilles(false); }}>
                            <Text style={[s.villeTxt, form.ville === v && s.villeTxtActive]}>
                              {v}
                            </Text>
                            {form.ville === v && (
                              <MaterialCommunityIcons name="check" size={14} color={COLORS.gold} />
                            )}
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* ──── ÉTAPE 3 — SÉCURITÉ ─────────────────── */}
            {step === 3 && (
              <View style={s.stepContent}>
                {/* Email */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Email *</Text>
                  <View style={inputWrap('email')}>
                    <MaterialCommunityIcons name="email-outline" size={18}
                      color={focused === 'email' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="votre@email.com"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.email}
                      onChangeText={t => update('email', t)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onFocus={() => setFocused('email')}
                      onBlur={() => setFocused(null)}
                    />
                  </View>
                  {errors.email && <Text style={s.fieldError}>{errors.email}</Text>}
                </View>

                {/* Mot de passe */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Mot de passe * <Text style={s.optionalTxt}>(8–16 caractères)</Text></Text>
                  <View style={inputWrap('password')}>
                    <MaterialCommunityIcons name="lock-outline" size={18}
                      color={focused === 'password' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="••••••••"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.password}
                      onChangeText={t => update('password', t)}
                      secureTextEntry={!showPass}
                      onFocus={() => setFocused('password')}
                      onBlur={() => setFocused(null)}
                    />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <MaterialCommunityIcons
                        name={showPass ? 'eye-off-outline' : 'eye-outline'}
                        size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>
                  {errors.password && <Text style={s.fieldError}>{errors.password}</Text>}

                  {/* Force mot de passe */}
                  {form.password.length > 0 && (
                    <View style={s.passwordStrength}>
                      {[
                        form.password.length >= 8,
                        /[A-Z]/.test(form.password),
                        /[0-9]/.test(form.password),
                      ].map((ok, i) => (
                        <View key={i} style={[s.strengthBar, { backgroundColor: ok ? COLORS.success : COLORS.border }]} />
                      ))}
                    </View>
                  )}
                </View>

                {/* Confirmation */}
                <View style={s.fieldGroup}>
                  <Text style={s.fieldLabel}>Confirmer le mot de passe *</Text>
                  <View style={inputWrap('password2')}>
                    <MaterialCommunityIcons name="lock-check-outline" size={18}
                      color={focused === 'password2' ? COLORS.gold : COLORS.textMuted} />
                    <TextInput
                      style={s.textInput}
                      placeholder="••••••••"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.password2}
                      onChangeText={t => update('password2', t)}
                      secureTextEntry={!showPass2}
                      onFocus={() => setFocused('password2')}
                      onBlur={() => setFocused(null)}
                    />
                    <TouchableOpacity onPress={() => setShowPass2(!showPass2)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <MaterialCommunityIcons
                        name={showPass2 ? 'eye-off-outline' : 'eye-outline'}
                        size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>
                  {errors.password2 && <Text style={s.fieldError}>{errors.password2}</Text>}
                </View>

                {/* CGU */}
                <TouchableOpacity
                  style={s.cguRow}
                  onPress={() => setAcceptCGU(!acceptCGU)}
                  activeOpacity={0.75}>
                  <View style={[s.checkbox, acceptCGU && s.checkboxChecked]}>
                    {acceptCGU && <MaterialCommunityIcons name="check" size={12} color="#fff" />}
                  </View>
                  <Text style={s.cguTxt}>
                    J'accepte les{' '}
                    <Text style={s.cguLink}>Conditions Générales d'Utilisation</Text>
                    {' '}et la{' '}
                    <Text style={s.cguLink}>Politique de confidentialité</Text>
                  </Text>
                </TouchableOpacity>
                {(errors as any).cgu && <Text style={s.fieldError}>{(errors as any).cgu}</Text>}
              </View>
            )}

            {/* ── NAVIGATION ÉTAPES ────────────────────── */}
            <View style={s.navRow}>
              {step > 1 && (
                <TouchableOpacity style={s.backStepBtn} onPress={goBack}>
                  <MaterialCommunityIcons name="arrow-left" size={18} color={COLORS.textSecondary} />
                  <Text style={s.backStepTxt}>Retour</Text>
                </TouchableOpacity>
              )}
              <View style={{ flex: 1 }} />

              {step < STEPS.length ? (
                <TouchableOpacity style={s.nextBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={s.nextBtnTxt}>Continuer</Text>
                  <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[s.nextBtn, s.submitBtn, loading && { opacity: 0.75 }]}
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.85}>
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <>
                        <MaterialCommunityIcons name="check-circle-outline" size={18} color="#fff" />
                        <Text style={s.nextBtnTxt}>Créer mon compte</Text>
                      </>
                  }
                </TouchableOpacity>
              )}
            </View>

            {/* Lien connexion */}
            <View style={s.bottomRow}>
              <Text style={s.bottomTxt}>Déjà inscrit ? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={s.bottomLink}>Se connecter →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: COLORS.slate },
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
    width: 64, height: 64, borderRadius: 18,
    backgroundColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)',
    ...SHADOW.md,
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay-Bold',
    fontSize: 20, color: '#fff', marginBottom: 5, textAlign: 'center',
  },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)', textAlign: 'center' },

  body: {
    backgroundColor: COLORS.bgPage,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    marginTop: -16,
    padding: SPACING.xl, flex: 1,
  },

  tabsRow: {
    flexDirection: 'row', backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md, padding: 3, marginBottom: SPACING.xl,
  },
  tabItem: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: RADIUS.sm },
  tabItemActive: { backgroundColor: COLORS.bgCard, ...SHADOW.sm },
  tabText:       { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.gold },

  /* Stepper */
  stepperWrap: { marginBottom: SPACING.xl },
  progressTrack: {
    height: 4, backgroundColor: COLORS.bgSurface, borderRadius: 2,
    marginBottom: SPACING.md, overflow: 'hidden',
  },
  progressFill: { height: 4, backgroundColor: COLORS.gold, borderRadius: 2 },
  stepsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
  },
  stepItem: { alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.bgSurface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  stepDone: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  stepActive: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
    ...SHADOW.sm,
  },
  stepLabel:       { fontSize: 9, fontWeight: '600', color: COLORS.textMuted },
  stepLabelActive: { color: COLORS.gold, fontWeight: '800' },

  stepContent: { marginBottom: SPACING.lg },

  /* Fields */
  fieldGroup: { marginBottom: SPACING.md },
  fieldLabel: {
    fontSize: 11, fontWeight: '700',
    color: COLORS.textSecondary, marginBottom: 6,
  },
  optionalTxt: { color: COLORS.textMuted, fontWeight: '500' },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgInput, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 50,
  },
  inputWrapFocused: { borderColor: COLORS.gold, backgroundColor: COLORS.bgCard },
  inputWrapError:   { borderColor: COLORS.danger, backgroundColor: COLORS.dangerBg },
  textInput: {
    flex: 1, color: COLORS.textPrimary, fontSize: 14, fontWeight: '500',
    height: '100%',
  },
  fieldError: { fontSize: 11, color: COLORS.danger, marginTop: 4, fontWeight: '600' },

  /* Civilité */
  genderRow: { flexDirection: 'row', gap: SPACING.sm },
  genderBtn: {
    flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, backgroundColor: COLORS.bgInput, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md,
  },
  genderBtnActive: { backgroundColor: COLORS.goldPale, borderColor: COLORS.gold },
  genderTxt: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  genderTxtActive: { color: COLORS.goldDark },

  /* Ville dropdown */
  villeDropdown: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    marginTop: 4, ...SHADOW.md, overflow: 'hidden',
  },
  villeItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.md, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  villeItemActive: { backgroundColor: COLORS.goldPale },
  villeTxt:        { fontSize: 13, color: COLORS.textPrimary, fontWeight: '500' },
  villeTxtActive:  { color: COLORS.goldDark, fontWeight: '700' },

  /* Password strength */
  passwordStrength: { flexDirection: 'row', gap: 5, marginTop: 8 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },

  /* CGU */
  cguRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: SPACING.md },
  checkbox: {
    width: 20, height: 20, borderRadius: 6,
    borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
    alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0,
  },
  checkboxChecked: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  cguTxt:  { flex: 1, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  cguLink: { color: COLORS.gold, fontWeight: '700' },

  /* Nav row */
  navRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg },
  backStepBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  backStepTxt: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  nextBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: COLORS.gold, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xl, paddingVertical: 13,
    ...SHADOW.sm,
  },
  submitBtn: { backgroundColor: COLORS.slate },
  nextBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },

  /* Bottom */
  bottomRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  bottomTxt:  { fontSize: 13, color: COLORS.textMuted },
  bottomLink: { fontSize: 13, color: COLORS.gold, fontWeight: '800' },
});

export default RegisterScreen;