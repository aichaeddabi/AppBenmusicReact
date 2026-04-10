// ============================================================
//  Ben Music — services/api.ts
//  Base URL : https://ws.benmusic.ma
// ============================================================

const BASE_WS_URL = 'https://ws.benmusic.ma';
const BASE_URL = 'https://benmusic.ma';

// ---- Types ------------------------------------------------

export interface SliderImage {
  id: number;
  image: string; // chemin relatif, ex: "/uploads/slider/xxx.jpg"
}

export interface Slider {
  id: number;
  title: string;
  etat: number;
  idSousCat: number | null;
  images: SliderImage[];
}

export interface Category {
  id: number;
  nom: string;
  image?: string;
}

export interface Product {
  id: number;
  titre: string;
  nom?: string;
  prix: number;
  newPrix?: number;
  disp?: number; // 1=dispo, 0=cmd, 3=rupture, 4=fin
  idCategorie?: number;
  idMarque?: number;
}

export interface ProductItem {
  obj: Product;
  img: string;
  prix: number;
  cat?: { id: number; nom?: string; titre?: string } | null;
  color?: number;
}

export interface HomeData {
  promotion: ProductItem[];
  article: ProductItem[];
  slider: Slider[];
  categories: Category[];
  marque: { id: number; titre: string; logo?: string }[];
  npanier: number;
  show: 'slide' | 'video';
  videoSliders?: any[];
}

export interface ApiResponse<T> {
  codeStatut: 'OK' | 'ERROR';
  message: string;
  data: T;
}

export interface SearchData {
  article: ProductItem[];
  marque: any[];
  catAff: any[];
  countArticle: number;
}

// ---- Helpers ----------------------------------------------

/**
 * Retourne l'URL complète d'une image produit/slider.
 * Si l'URL commence déjà par http, on la retourne telle quelle.
 */
export const imageUrl = (path: string): string => {
  if (!path) return `${BASE_URL}/bundles/ST/backoffice/images/noimage.jpg`;
  if (path.startsWith('http')) return path;
  return `${BASE_URL}${path}`;
};


/**
 * Retourne le prix effectif d'un produit (promo si applicable).
 */
export const effectivePrice = (prix: number, newPrix?: number): number => {
  if (newPrix && newPrix > 0 && newPrix < prix) return newPrix;
  return prix;
};

/**
 * Calcule le pourcentage de réduction.
 */
export const discountPercent = (prix: number, newPrix?: number): number | null => {
  if (!newPrix || newPrix <= 0 || newPrix >= prix) return null;
  return Math.round((1 - newPrix / prix) * 100);
};

// ---- API calls --------------------------------------------

/**
 * GET /wsm/home/
 * Retourne : promotions, articles récents, sliders, catégories, marques
 */
export const getHome = async (): Promise<ApiResponse<HomeData>> => {
  const response = await fetch(`${BASE_WS_URL}/wsm/home/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/search/?key=xxx
 * Recherche de produits par mot-clé
 */
export const searchProducts = async (
  key: string,
): Promise<ApiResponse<SearchData>> => {
  const url = `${BASE_WS_URL}/wsm/search/?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/getAutoComplete/?term=xxx
 * Auto-complétion pour la barre de recherche
 */
export const getAutoComplete = async (
  term: string,
): Promise<ApiResponse<{ response: { titre: string; img: string }[] }>> => {
  const url = `${BASE_WS_URL}/wsm/getAutoComplete/?term=${encodeURIComponent(term)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/SliderMobile/
 * Récupère les sliders mobiles actifs avec leurs images
 */
export const getSliderMobile = async (): Promise<ApiResponse<{ sliders: Slider[] }>> => {
  const response = await fetch(`${BASE_WS_URL}/wsm/SliderMobile/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/promotion/
 * Récupère tous les produits en promotion
 */
export const getPromotions = async (): Promise<ApiResponse<any>> => {
  const response = await fetch(`${BASE_WS_URL}/wsm/promotion/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/sCategorie/{id}/
 * Récupère les sous-catégories d'une catégorie
 */
export const getSousCategories = async (
  catId: number,
): Promise<ApiResponse<any>> => {
  const response = await fetch(`${BASE_WS_URL}/wsm/sCategorie/${catId}/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/**
 * GET /wsm/produit_detail/{name}/{id}/
 * Détail d'un produit
 */
export const getProductDetail = async (
  id: number,
  name: string = 'produit',
): Promise<ApiResponse<any>> => {
  const encodedName = encodeURIComponent(name.replace(/\s+/g, '-'));
  const response = await fetch(
    `${BASE_WS_URL}/wsm/produit_detail/${encodedName}/${id}//`,
    {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    },
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};
