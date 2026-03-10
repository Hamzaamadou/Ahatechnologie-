export type Network = 'AIRTEL' | 'MOOV' | 'ZAMANI' | 'MYNITA' | 'AMANATA';

export interface DataPlan {
  id: string;
  name: string;
  volume: string;
  price: number;
  validity: string;
  description?: string;
}

export const NETWORKS: Record<Network, { name: string; color: string; logo: string; secondary: string; type: 'telco' | 'fintech' }> = {
  AIRTEL: {
    name: 'Airtel Niger',
    color: '#E31937',
    secondary: '#fde8e8',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Airtel_logo.svg/2560px-Airtel_logo.svg.png',
    type: 'telco'
  },
  MOOV: {
    name: 'Moov Africa',
    color: '#0055A4',
    secondary: '#e6f0f7',
    logo: 'https://upload.wikimedia.org/wikipedia/fr/thumb/c/c5/Moov_Africa_logo.svg/1024px-Moov_Africa_logo.svg.png',
    type: 'telco'
  },
  ZAMANI: {
    name: 'Zamani Telecom',
    color: '#FF6B00',
    secondary: '#fff0e6',
    logo: 'https://zamani-telecom.com/wp-content/uploads/2020/12/logo-zamani.png',
    type: 'telco'
  },
  MYNITA: {
    name: 'Mynita',
    color: '#00A651',
    secondary: '#e6f6ed',
    logo: 'https://mynita.ne/wp-content/uploads/2021/06/logo-mynita.png',
    type: 'fintech'
  },
  AMANATA: {
    name: 'Amanata',
    color: '#004A99',
    secondary: '#e6edf5',
    logo: 'https://amanata.ne/wp-content/uploads/2021/06/logo-amanata.png',
    type: 'fintech'
  },
};

export const DATA_PLANS: Record<Network, DataPlan[]> = {
  AIRTEL: [
    // Jour
    { id: 'm1', name: 'Jour', volume: '25Mo', price: 100, validity: '1jr' },
    { id: 'm2', name: 'Jour', volume: '40Mo', price: 150, validity: '1jr' },
    { id: 'm3', name: 'Jour', volume: '75Mo', price: 200, validity: '1jr' },
    { id: 'm4', name: 'Jour', volume: '125Mo', price: 300, validity: '1jr' },
    { id: 'm5', name: 'Jour', volume: '600Mo', price: 500, validity: '1jr' },
    // Semaine
    { id: 'm6', name: 'Semaine', volume: '400Mo', price: 500, validity: '7jrs' },
    { id: 'm7', name: 'Semaine', volume: '1Go', price: 1000, validity: '7jrs' },
    { id: 'm8', name: 'Semaine', volume: '3Go', price: 2000, validity: '7jrs' },
    { id: 'm9', name: 'Semaine', volume: '5Go', price: 3000, validity: '7jrs' },
    // Mois
    { id: 'm10', name: 'Mois', volume: '2Go', price: 2000, validity: '30jrs' },
    { id: 'm11', name: 'Mois', volume: '6Go', price: 5000, validity: '30jrs' },
    { id: 'm12', name: 'Mois', volume: '16Go', price: 10000, validity: '30jrs' },
  ],
  MOOV: [
    // Jour
    { id: 'a1', name: 'Jour', volume: '35Mo', price: 100, validity: '1jr' },
    { id: 'a2', name: 'Jour', volume: '55Mo', price: 150, validity: '1jr' },
    { id: 'a3', name: 'Jour', volume: '100Mo', price: 200, validity: '1jr' },
    { id: 'a4', name: 'Jour', volume: '150Mo', price: 300, validity: '1jr' },
    { id: 'a5', name: 'Jour', volume: '600Mo', price: 500, validity: '1jr' },
    { id: 'a6', name: 'Jour', volume: '1,5Go', price: 1000, validity: '1jr' },
    // Semaine
    { id: 'a7', name: 'Semaine', volume: '600Mo', price: 500, validity: '7jrs' },
    { id: 'a8', name: 'Semaine', volume: '1,2Go', price: 1000, validity: '7jrs' },
    { id: 'a9', name: 'Semaine', volume: '3Go', price: 2000, validity: '7jrs' },
    { id: 'a10', name: 'Semaine', volume: '5,2Go', price: 3000, validity: '7jrs' },
    // Mois
    { id: 'a11', name: 'Mois', volume: '2Go', price: 2000, validity: '30jrs' },
    { id: 'a12', name: 'Mois', volume: '6,2Go', price: 5000, validity: '30jrs' },
  ],
  ZAMANI: [
    // Jour
    { id: 'z1', name: 'Jour', volume: '600Mo', price: 500, validity: '1jr' },
    // Semaine
    { id: 'z2', name: 'Semaine', volume: '500Mo', price: 500, validity: '7jrs' },
    { id: 'z3', name: 'Semaine', volume: '1Go', price: 1000, validity: '7jrs' },
    { id: 'z4', name: 'Semaine', volume: '3Go', price: 2000, validity: '7jrs' },
    { id: 'z5', name: 'Semaine', volume: '5Go', price: 3000, validity: '7jrs' },
    // Mois
    { id: 'z6', name: 'Mois', volume: '2Go', price: 2000, validity: '30jrs' },
    { id: 'z7', name: 'Mois', volume: '6Go', price: 5000, validity: '30jrs' },
    { id: 'z8', name: 'Mois', volume: '16Go', price: 10000, validity: '30jrs' },
    { id: 'z9', name: 'Mois', volume: '40Go', price: 20000, validity: '30jrs' },
    { id: 'z10', name: 'Mois', volume: '60Go', price: 50000, validity: '30jrs' },
  ],
  MYNITA: [
    { id: 'myn1', name: 'Transfert', volume: 'Envoi d\'argent', price: 0, validity: 'Instantané' },
    { id: 'myn2', name: 'Paiement', volume: 'Paiement facture', price: 0, validity: 'Instantané' },
  ],
  AMANATA: [
    { id: 'ama1', name: 'Transfert', volume: 'Envoi d\'argent', price: 0, validity: 'Instantané' },
    { id: 'ama2', name: 'Paiement', volume: 'Paiement marchand', price: 0, validity: 'Instantané' },
  ],
};

export type PaymentMethodType = 'AIRTEL_MONEY' | 'MOOV_MONEY' | 'ZAMANI_MONEY' | 'MYNITA' | 'AMANATA';

export interface PaymentMethod {
  id: PaymentMethodType;
  name: string;
  logo: string;
  color: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { 
    id: 'AIRTEL_MONEY', 
    name: 'Airtel Money', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Airtel_logo.svg/2560px-Airtel_logo.svg.png',
    color: '#E31937'
  },
  { 
    id: 'MOOV_MONEY', 
    name: 'Moov Money (Flooz)', 
    logo: 'https://upload.wikimedia.org/wikipedia/fr/thumb/c/c5/Moov_Africa_logo.svg/1024px-Moov_Africa_logo.svg.png',
    color: '#0055A4'
  },
  { 
    id: 'ZAMANI_MONEY', 
    name: 'Zamani Money', 
    logo: 'https://zamani-telecom.com/wp-content/uploads/2020/12/logo-zamani.png',
    color: '#FF6B00'
  },
  { 
    id: 'MYNITA', 
    name: 'Mynita', 
    logo: 'https://mynita.ne/wp-content/uploads/2021/06/logo-mynita.png',
    color: '#00A651'
  },
  { 
    id: 'AMANATA', 
    name: 'Amanata', 
    logo: 'https://amanata.ne/wp-content/uploads/2021/06/logo-amanata.png',
    color: '#004A99'
  },
];

export const OPERATOR_LOCATIONS = [
  {
    operator: 'Airtel',
    city: 'Niamey',
    address: 'Avenue de la Radio, Niamey',
    type: 'Siège Social'
  },
  {
    operator: 'Moov Africa',
    city: 'Niamey',
    address: 'Boulevard de la Liberté, Niamey',
    type: 'Direction Générale'
  },
  {
    operator: 'Zamani',
    city: 'Niamey',
    address: 'Quartier Plateau, Niamey',
    type: 'Siège'
  },
  {
    operator: 'Airtel',
    city: 'Zinder',
    address: 'Quartier Administratif, Zinder',
    type: 'Agence Régionale'
  },
  {
    operator: 'Moov Africa',
    city: 'Maradi',
    address: 'Grand Marché, Maradi',
    type: 'Agence'
  }
];

export interface Promotion {
  id: string;
  title: string;
  description: string;
  network: Network;
  expiry: string;
  code?: string;
}

export const PROMOTIONS: Promotion[] = [
  {
    id: 'p1',
    title: 'Bonus Weekend Airtel',
    description: '100% de bonus sur tous les forfaits de plus de 1000 FCFA ce weekend.',
    network: 'AIRTEL',
    expiry: '2026-03-15'
  },
  {
    id: 'p2',
    title: 'Nuits Illimitées Moov',
    description: 'Surfez en illimité de 00h à 05h pour seulement 200 FCFA.',
    network: 'MOOV',
    expiry: '2026-03-20',
    code: 'NIGHT227'
  },
  {
    id: 'p3',
    title: 'Promo Zamani Giga',
    description: 'Le forfait 40 Go passe à 8000 FCFA au lieu de 10000 FCFA.',
    network: 'ZAMANI',
    expiry: '2026-03-12'
  }
];
