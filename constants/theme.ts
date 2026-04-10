// ============================================================
//  Ben Music — constants/theme.ts
//  Thème "Coral & Slate" — moderne, premium, sans jaune
// ============================================================

export const COLORS = {
  bgPage:    '#F4F7FB',
  bgCard:    '#FFFFFF',
  bgSurface: '#EAF0F8',
  bgInput:   '#E3EAF5',
  bgMuted:   '#DCE3EE',
  bgCard2:   '#EEF3FA',
  bgOrange:  '#bd32007e',

  gold:      'rgb(23 74 115)',
  goldLight: '#6FA8FF',
  goldPale:  '#d4e5ff',
  goldDark:  '#2C5FCC',

  slate:     '#1F2A44',
  slateMid:  '#3A4663',
  slateLight:'#E5ECF7',

  orange : '#BD3100',

  textPrimary:   '#0F172A',
  textSecondary: '#475569',
  textMuted:     '#94A3B8',
  textInverse:   '#FFFFFF',

  success:   '#22C55E',
  successBg: '#ECFDF5',

  warning:   '#F59E0B',
  warningBg: '#FFFBEB',

  danger:    '#f50101',
  dangerBg:  '#FEF2F2',

  info:      '#3A86FF',
  infoBg:    '#EAF2FF',

  border:      '#E2E8F0',
  borderStrong:'#CBD5E1',

  shadow:   'rgba(58,134,255,0.08)',
  shadowMd: 'rgba(0,0,0,0.10)',

  dispDispo:   '#22C55E',
  dispCmd:     '#F59E0B',
  dispRupture: '#EF4444',
  dispFin:     '#94A3B8',
};

// export const COLORS = {
//   bgPage:    '#F9FAFB',
//   bgCard:    '#FFFFFF',
//   bgSurface: '#F1F5F9',
//   bgInput:   '#E2E8F0',
//   bgMuted:   '#E5E7EB',
//   bgCard2:   '#F8FAFC',

//   gold:      '#A78BFA',   // pastel purple
//   goldLight: '#C4B5FD',
//   goldPale:  '#F5F3FF',
//   goldDark:  '#7C3AED',

//   slate:     '#334155',
//   slateMid:  '#64748B',
//   slateLight:'#F1F5F9',

//   textPrimary:   '#1E293B',
//   textSecondary: '#64748B',
//   textMuted:     '#94A3B8',
//   textInverse:   '#FFFFFF',

//   success:   '#34D399',
//   successBg: '#ECFDF5',

//   warning:   '#FBBF24',
//   warningBg: '#FFFBEB',

//   danger:    '#F87171',
//   dangerBg:  '#FEF2F2',

//   info:      '#60A5FA',
//   infoBg:    '#EFF6FF',

//   border:      '#E2E8F0',
//   borderStrong:'#CBD5E1',

//   shadow:   'rgba(0,0,0,0.05)',
//   shadowMd: 'rgba(0,0,0,0.10)',

//   dispDispo:   '#34D399',
//   dispCmd:     '#FBBF24',
//   dispRupture: '#F87171',
//   dispFin:     '#94A3B8',
// };

// export const COLORS = {
//   bgPage:    '#F6F8F6',
//   bgCard:    '#FFFFFF',
//   bgSurface: '#EAF3EC',
//   bgInput:   '#DDE7E0',
//   bgMuted:   '#C9E3CC',
//   bgCard2:   '#EDF5EE',

//   gold:      '#606C5A',   // 🌿 green primary
//   goldLight: '#8A9A84',
//   goldPale:  '#EEF5F0',
//   goldDark:  '#424340',

//   slate:     '#2F3E34',
//   slateMid:  '#4E5D53',
//   slateLight:'#E6EEE8',

//   textPrimary:   '#1F2A24',
//   textSecondary: '#4B5D52',
//   textMuted:     '#8A9A8F',
//   textInverse:   '#FFFFFF',

//   success:   '#22A85A',
//   successBg: '#EAFBF1',

//   warning:   '#E07B00',
//   warningBg: '#FFF0E6',

//   danger:    '#D93025',
//   dangerBg:  '#FEECEC',

//   info:      '#606C5A',
//   infoBg:    '#EEF5F0',

//   border:      '#D6E2DA',
//   borderStrong:'#B0B9A8',

//   shadow:   'rgba(96,108,90,0.08)',
//   shadowMd: 'rgba(0,0,0,0.10)',

//   dispDispo:   '#22A85A',
//   dispCmd:     '#E07B00',
//   dispRupture: '#D93025',
//   dispFin:     '#9A948E',
// };

export const SPACING = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  28,
  xxxl: 36,
};

export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  28,
  full: 999,
};

export const FONT = {
  display:         'PlayfairDisplay-Bold',
  displayRegular:  'PlayfairDisplay-Regular',
  body:            'Nunito-Regular',
  bodyMedium:      'Nunito-SemiBold',
  bodyBold:        'Nunito-Bold',
  displayFallback: 'Georgia',
  bodyFallback:    'System',
};

export const SHADOW = {
  sm: {
    shadowColor:   COLORS.shadow,
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius:  3,
    elevation:     2,
  },
  md: {
    shadowColor:   COLORS.shadowMd,
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius:  12,
    elevation:     5,
  },
  lg: {
    shadowColor:   COLORS.shadowMd,
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius:  20,
    elevation:     10,
  },
};