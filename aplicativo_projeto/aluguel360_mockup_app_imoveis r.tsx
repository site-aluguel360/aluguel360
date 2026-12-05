import React, { useState, useMemo, useEffect } from 'react';
import {
  BarChart3,
  Building2,
  Plus,
  MessageSquare,
  Star,
  Bell,
  Search,
  ChevronRight,
  ChevronDown,
  Eye,
  Users,
  TrendingUp,
  CheckCircle2,
  Video,
  Sparkles,
  Phone,
  Mail,
  Send,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  ExternalLink,
  Smartphone,
  Home,
  Wifi,
  Battery,
  Signal,
  Camera,
  Check,
  Wallet,
  Copy,
  Layers,
  CheckSquare,
  Square,
  Play,
  ArrowUpDown,
  X,
  Trash2,
  Sparkles as MagicWand,
  AlertCircle,
  Lock,
  PlusCircle
} from 'lucide-react';

// ============================================================================
// DADOS INICIAIS & TOKENS DE IDENTIDADE VISUAL (ALUGUEL360)
// ============================================================================
const BRAND = {
  primary: '#1B4F55',
  primaryHover: '#2B5B60',
  secondary: '#4DB6AC',
  secondaryBright: '#4DC2B8',
  iceCyan: '#C8EAEB',
  surface: '#FFFFFF',
  canvas: '#F4F6F7',
  whatsapp: '#25D366',
  coral: '#F86C6B',
  textDark: '#3D3D3D',
  textMuted: '#666666',
};

const PORTFOLIO_PROPERTIES = [
  {
    id: 'prop-1',
    title: 'Apartamento Moderno – Centro',
    shortName: 'Apt. Moderno – Centro',
    type: 'Apartamento',
    cep: '64800-010',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Centro',
    logradouro: 'Rua Barão do Rio Branco',
    numero: '478',
    complemento: 'Apt 201',
    referencia: 'Próximo ao Mercado Central',
    address: 'Rua Barão do Rio Branco, 478 – Apt 201 – Centro, Floriano/PI',
    area_m2: 54,
    rooms: { quartos: 1, suites: 0, banheiros: 1, salas: 1, garagem: 1, varandas: 1, outros: 0 },
    features: { mobiliado: false, pets: false, portaria: true, area_servico: true, ar_condicionado: true, quintal: false, armarios: true, wifi: false },
    extra_info: 'Condomínio com portaria 24h e academia. Água e gás medidos individualmente.',
    price: 1900,
    negociavel: true,
    condominio_incluido: false,
    iptu_incluido: false,
    outras_taxas: 'Seguro incêndio R$ 35/mês',
    garantia: 'CAUCAO',
    status: 'Ativo',
    views: 620,
    leads: 16,
    rating: 4.8,
    reviewsCount: 42,
    hasVideo: false,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-1-1', tipo: 'FOTO', nome: 'Fachada / Capa', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-1-2', tipo: 'FOTO', nome: 'Quarto 1', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-1-3', tipo: 'FOTO', nome: 'Sala 1', url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-1-4', tipo: 'FOTO', nome: 'Banheiro 1', url: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4 },
      { id: 'med-1-5', tipo: 'FOTO', nome: 'Varanda 1', url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 5 },
      { id: 'med-1-6', tipo: 'FOTO', nome: 'Garagem 1', url: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 6 },
    ],
    description: 'Apartamento com 1 dormitório, sala com varanda, cozinha americana e área de serviço. Condomínio com portaria 24h e academia.',
    expenses: {
      iptu: 236.0,
      caucao: 'Caução',
      agua: 60.0,
      energia: 112.3,
      condominio: 130.0,
      manutencao: 100.0,
      seguroIncendio: 35.0
    },
    channels: { whatsapp: true, chat: true, email: true }
  },
  {
    id: 'prop-2',
    title: 'Casa Térrea Aconchegante – Jardim das Flores',
    shortName: 'Casa Térrea – Jd. Flores',
    type: 'Casa',
    cep: '64800-140',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Jardim das Flores',
    logradouro: 'Rua Ipê Amarelo',
    numero: '128',
    complemento: '',
    referencia: 'Em frente à praça do bairro',
    address: 'Rua Ipê Amarelo, 128 – Jardim das Flores, Floriano/PI',
    area_m2: 95,
    rooms: { quartos: 2, suites: 0, banheiros: 2, salas: 1, garagem: 2, varandas: 1, outros: 0 },
    features: { mobiliado: false, pets: true, portaria: false, area_servico: true, ar_condicionado: false, quintal: true, armarios: true, wifi: false },
    extra_info: 'Quintal murado ideal para animais de estimação. Recém-pintada.',
    price: 2300,
    negociavel: false,
    condominio_incluido: true,
    iptu_incluido: false,
    outras_taxas: 'Seguro incêndio R$ 42/mês',
    garantia: 'SEGURO_FIANCADO',
    status: 'Ativo',
    views: 490,
    leads: 11,
    rating: 4.9,
    reviewsCount: 28,
    hasVideo: true,
    image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-2-1', tipo: 'FOTO', nome: 'Fachada / Capa', url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-2-2', tipo: 'FOTO', nome: 'Quarto 1', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-2-3', tipo: 'FOTO', nome: 'Quarto 2', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-2-4', tipo: 'FOTO', nome: 'Sala 1', url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4 },
      { id: 'med-2-5', tipo: 'FOTO', nome: 'Cozinha Planejada', url: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 5 },
      { id: 'med-2-v', tipo: 'VIDEO', nome: 'Tour Completo Casa Térrea.mp4', url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 6, duracao_segundos: 42 },
    ],
    description: 'Casa térrea recém-reformada, 2 dormitórios, sala ampla com iluminação natural, cozinha planejada e quintal espaçoso.',
    expenses: {
      iptu: 185.0,
      caucao: 'Seguro Fiançado',
      agua: 85.0,
      energia: 140.0,
      condominio: 0,
      manutencao: 50.0,
      seguroIncendio: 42.0
    },
    channels: { whatsapp: true, chat: true, email: true }
  },
  {
    id: 'prop-3',
    title: 'Apartamento Vista Panorâmica – Alto do Horizonte',
    shortName: 'Apt. Vista Panorâmica',
    type: 'Apartamento',
    cep: '64800-220',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Alto do Horizonte',
    logradouro: 'Rua Amazonas',
    numero: '1130',
    complemento: 'Cobertura 1201',
    referencia: 'Condomínio Vista Alta',
    address: 'Rua Amazonas, 1130 – Cobertura 1201 – Alto do Horizonte, Floriano/PI',
    area_m2: 142,
    rooms: { quartos: 3, suites: 3, banheiros: 4, salas: 2, garagem: 2, varandas: 2, outros: 1 },
    features: { mobiliado: true, pets: true, portaria: true, area_servico: true, ar_condicionado: true, quintal: false, armarios: true, wifi: true },
    extra_info: 'Varanda gourmet com churrasqueira privativa e 2 vagas paralelas.',
    price: 3600,
    negociavel: false,
    condominio_incluido: false,
    iptu_incluido: false,
    outras_taxas: 'Seguro incêndio R$ 55/mês',
    garantia: 'FIADOR',
    status: 'Alugado',
    views: 810,
    leads: 24,
    rating: 5.0,
    reviewsCount: 19,
    hasVideo: true,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-3-1', tipo: 'FOTO', nome: 'Vista Panorâmica / Capa', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-3-2', tipo: 'FOTO', nome: 'Suíte Master', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-3-3', tipo: 'FOTO', nome: 'Sala de Estar', url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-3-4', tipo: 'FOTO', nome: 'Varanda Gourmet', url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4 },
      { id: 'med-3-v', tipo: 'VIDEO', nome: 'Tour Cobertura 360.mp4', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 5, duracao_segundos: 58 },
    ],
    description: 'Apartamento alto padrão com 3 suítes, varanda gourmet integrada e vista definitiva da cidade. 2 vagas cobertas.',
    expenses: {
      iptu: 320.0,
      caucao: 'Fiador',
      agua: 90.0,
      energia: 180.0,
      condominio: 450.0,
      manutencao: 0,
      seguroIncendio: 55.0
    },
    channels: { whatsapp: true, chat: true, email: false }
  },
  {
    id: 'prop-4',
    title: 'Casa de Esquina com Quintal – Vila Primavera',
    shortName: 'Casa Esquina – Primavera',
    type: 'Casa',
    cep: '64800-310',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Vila Primavera',
    logradouro: 'Rua das Magnólias',
    numero: '45',
    complemento: '',
    referencia: 'Esquina com Av. Principal',
    address: 'Rua das Magnólias, 45 – Vila Primavera, Floriano/PI',
    area_m2: 118,
    rooms: { quartos: 3, suites: 1, banheiros: 2, salas: 1, garagem: 2, varandas: 1, outros: 0 },
    features: { mobiliado: false, pets: true, portaria: false, area_servico: true, ar_condicionado: false, quintal: true, armarios: false, wifi: false },
    extra_info: 'Bairro tranquilo e arborizado. Cerca elétrica instalada.',
    price: 2800,
    negociavel: true,
    condominio_incluido: true,
    iptu_incluido: false,
    outras_taxas: 'Seguro incêndio R$ 40/mês',
    garantia: 'CAUCAO',
    status: 'Pausado',
    views: 370,
    leads: 7,
    rating: 4.7,
    reviewsCount: 14,
    hasVideo: false,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-4-1', tipo: 'FOTO', nome: 'Fachada Esquina / Capa', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-4-2', tipo: 'FOTO', nome: 'Quarto 1', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-4-3', tipo: 'FOTO', nome: 'Sala Ampla', url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-4-4', tipo: 'FOTO', nome: 'Cozinha', url: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4 },
    ],
    description: 'Casa com 3 quartos (1 suíte), sala ampla, cozinha grande e quintal perfeito para pets.',
    expenses: {
      iptu: 210.0,
      caucao: 'Caução',
      agua: 75.0,
      energia: 150.0,
      condominio: 0,
      manutencao: 80.0,
      seguroIncendio: 40.0
    },
    channels: { whatsapp: true, chat: true, email: true }
  },
  {
    id: 'prop-5',
    title: 'Kitnet Mobiliada – Próximo à Universidade',
    shortName: 'Kitnet Mobiliada – Univ.',
    type: 'Kitnet',
    cep: '64800-450',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Campus Universitário',
    logradouro: 'Av. Universitária',
    numero: '910',
    complemento: 'Bloco B, Apt 204',
    referencia: 'A 200m do portão principal da UFPI',
    address: 'Av. Universitária, 910 – Bloco B, Apt 204 – Campus Universitário, Floriano/PI',
    area_m2: 32,
    rooms: { quartos: 1, suites: 0, banheiros: 1, salas: 0, garagem: 1, varandas: 0, outros: 0 },
    features: { mobiliado: true, pets: false, portaria: true, area_servico: true, ar_condicionado: true, quintal: false, armarios: true, wifi: true },
    extra_info: 'Ideal para estudantes e professores. Wi-Fi fibra 500MB incluso.',
    price: 1150,
    negociavel: false,
    condominio_incluido: false,
    iptu_incluido: true,
    outras_taxas: 'Seguro incêndio R$ 25/mês',
    garantia: 'SEM_GARANTIA',
    status: 'Ativo',
    views: 540,
    leads: 19,
    rating: 4.6,
    reviewsCount: 31,
    hasVideo: true,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-5-1', tipo: 'FOTO', nome: 'Ambiente Integrado / Capa', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-5-2', tipo: 'FOTO', nome: 'Dormitório', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-5-3', tipo: 'FOTO', nome: 'Banheiro 1', url: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-5-v', tipo: 'VIDEO', nome: 'Tour Kitnet Mobiliada.mp4', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4, duracao_segundos: 28 },
    ],
    description: 'Kitnet funcional totalmente mobiliada com ar-condicionado, frigobar, bancada de estudos e Wi-Fi incluso.',
    expenses: {
      iptu: 0,
      caucao: 'Sem garantia',
      agua: 0,
      energia: 85.0,
      condominio: 95.0,
      manutencao: 30.0,
      seguroIncendio: 25.0
    },
    channels: { whatsapp: true, chat: true, email: true }
  },
  {
    id: 'prop-6',
    title: 'Casa em Condomínio Fechado – Reserva Verde',
    shortName: 'Casa Cond. – Reserva Verde',
    type: 'Condomínio',
    cep: '64800-590',
    estado: 'PI',
    cidade: 'Floriano',
    neighborhood: 'Reserva Verde',
    logradouro: 'Alameda dos Ipês',
    numero: '14',
    complemento: 'Quadra C',
    referencia: 'Condomínio Reserva Verde',
    address: 'Alameda dos Ipês, 14 – Quadra C – Reserva Verde, Floriano/PI',
    area_m2: 185,
    rooms: { quartos: 3, suites: 3, banheiros: 4, salas: 2, garagem: 3, varandas: 1, outros: 1 },
    features: { mobiliado: false, pets: true, portaria: true, area_servico: true, ar_condicionado: true, quintal: true, armarios: true, wifi: false },
    extra_info: 'Área de lazer completa no condomínio com piscina, quadra e salão de festas.',
    price: 4200,
    negociavel: false,
    condominio_incluido: false,
    iptu_incluido: false,
    outras_taxas: 'Seguro incêndio R$ 65/mês',
    garantia: 'SEGURO_FIANCADO',
    status: 'Alugado',
    views: 930,
    leads: 29,
    rating: 4.9,
    reviewsCount: 12,
    hasVideo: true,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
    medias: [
      { id: 'med-6-1', tipo: 'FOTO', nome: 'Fachada Condomínio / Capa', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80', is_highlight: true, ordem: 1 },
      { id: 'med-6-2', tipo: 'FOTO', nome: 'Suíte 1', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 2 },
      { id: 'med-6-3', tipo: 'FOTO', nome: 'Sala 1', url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 3 },
      { id: 'med-6-4', tipo: 'FOTO', nome: 'Área Gourmet', url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 4 },
      { id: 'med-6-v', tipo: 'VIDEO', nome: 'Tour Reserva Verde.mp4', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80', is_highlight: false, ordem: 5, duracao_segundos: 51 },
    ],
    description: 'Residência de alto padrão com área gourmet privativa, 3 suítes climatizadas e segurança armada 24h.',
    expenses: {
      iptu: 390.0,
      caucao: 'Seguro Fiançado',
      agua: 110.0,
      energia: 220.0,
      condominio: 520.0,
      manutencao: 0,
      seguroIncendio: 65.0
    },
    channels: { whatsapp: true, chat: true, email: true }
  }
];

const ROOM_TYPES_CONFIG = [
  { key: 'quartos', label: 'Quartos', singular: 'Quarto', defaultQty: 2 },
  { key: 'suites', label: 'Suítes', singular: 'Suíte', defaultQty: 0 },
  { key: 'banheiros', label: 'Banheiros', singular: 'Banheiro', defaultQty: 1 },
  { key: 'salas', label: 'Salas', singular: 'Sala', defaultQty: 1 },
  { key: 'garagem', label: 'Garagem', singular: 'Vaga de Garagem', defaultQty: 1 },
  { key: 'varandas', label: 'Varandas', singular: 'Varanda', defaultQty: 0 },
  { key: 'outros', label: 'Outros', singular: 'Cômodo Extra', defaultQty: 0 },
];

const FEATURES_LIST = [
  { key: 'mobiliado', label: 'Mobiliado' },
  { key: 'pets', label: 'Aceita Pets' },
  { key: 'portaria', label: 'Portaria 24h' },
  { key: 'area_servico', label: 'Área de Serviço' },
  { key: 'ar_condicionado', label: 'Ar-Condicionado' },
  { key: 'quintal', label: 'Quintal' },
  { key: 'armarios', label: 'Armários Embutidos' },
  { key: 'wifi', label: 'Wi-Fi Incluso' },
];

const GARANTIA_OPTIONS = [
  { key: 'SEM_GARANTIA', label: 'Sem garantia' },
  { key: 'CAUCAO', label: 'Caução' },
  { key: 'FIADOR', label: 'Fiador' },
  { key: 'SEGURO_FIANCADO', label: 'Seguro Fiançado' },
];

const DEMO_SLOT_PHOTOS = {
  capa: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=300&q=80',
  quartos: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=300&q=80',
  suites: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=300&q=80',
  banheiros: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=300&q=80',
  salas: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=300&q=80',
  garagem: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=300&q=80',
  varandas: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=300&q=80',
  outros: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=300&q=80',
  extra: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=300&q=80',
};

const INITIAL_LEADS = [
  {
    id: 'lead-1',
    propertyId: 'prop-1',
    name: 'Olívia Siqueira',
    initials: 'OS',
    propertyTitle: 'Apt. Moderno – Centro',
    channel: 'whatsapp',
    unread: true,
    time: '10:42',
    lastMessage: 'Olá! Vi o anúncio no Aluguel360 e gostaria de agendar uma visita amanhã pela manhã.',
    messages: [
      { id: 1, sender: 'tenant', text: 'Olá! Vi o anúncio do Apartamento Moderno no Aluguel360 e gostaria de agendar uma visita amanhã pela manhã.', time: '10:42' }
    ]
  },
  {
    id: 'lead-2',
    propertyId: 'prop-2',
    name: 'Mário Silva',
    initials: 'MS',
    propertyTitle: 'Casa Térrea – Jd. Flores',
    channel: 'chat',
    unread: true,
    time: '09:15',
    lastMessage: 'Aceita pet de pequeno porte no quintal? O valor do IPTU já está incluso?',
    messages: [
      { id: 1, sender: 'tenant', text: 'Bom dia! Aceita pet de pequeno porte no quintal? O valor do IPTU já está incluso?', time: '09:15' }
    ]
  },
  {
    id: 'lead-3',
    propertyId: 'prop-5',
    name: 'Beatriz Nogueira',
    initials: 'BN',
    propertyTitle: 'Kitnet Mobiliada – Univ.',
    channel: 'chat',
    unread: true,
    time: '08:50',
    lastMessage: 'Tenho interesse para início imediato neste semestre. A caução pode ser parcelada?',
    messages: [
      { id: 1, sender: 'tenant', text: 'Olá! Tenho interesse para início imediato neste semestre. A caução pode ser parcelada?', time: '08:50' }
    ]
  },
  {
    id: 'lead-4',
    propertyId: 'prop-1',
    name: 'João Rodrigues',
    initials: 'JR',
    propertyTitle: 'Apt. Moderno – Centro',
    channel: 'chat',
    unread: false,
    time: 'Ontem',
    lastMessage: 'A localização é ótima! Qual o valor total com condomínio e taxas?',
    messages: [
      { id: 1, sender: 'tenant', text: 'A localização é ótima! Qual o valor total mensal somando condomínio e taxas?', time: 'Ontem' },
      { id: 2, sender: 'owner', text: 'Olá João! Todos os valores detalhados estão no quadro de transparência: R$ 1.900 + R$ 130 de condomínio.', time: 'Ontem' }
    ]
  },
  {
    id: 'lead-5',
    propertyId: 'prop-4',
    name: 'Camila Andrade',
    initials: 'CA',
    propertyTitle: 'Casa Esquina – Primavera',
    channel: 'email',
    unread: false,
    time: '02/12',
    lastMessage: 'Tenho interesse em locação anual com seguro fiança. Quando reativam o anúncio?',
    messages: [
      { id: 1, sender: 'tenant', text: 'Tenho interesse em locação anual com seguro fiança. Quando reativam o anúncio?', time: '02/12' },
      { id: 2, sender: 'owner', text: 'Olá Camila! Estamos finalizando a pintura externa e reativamos na segunda-feira.', time: '02/12' }
    ]
  }
];

const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    propertyId: 'prop-1',
    author: 'Olívia Siqueira',
    rating: 5,
    date: 'Há 2 dias',
    property: 'Apt. Moderno – Centro',
    comment: 'Imóvel bem localizado e arejado. O atendimento do proprietário foi super rápido e transparente com as taxas.',
    reply: ''
  },
  {
    id: 'rev-2',
    propertyId: 'prop-1',
    author: 'Mário Silva',
    rating: 4,
    date: 'Há 1 semana',
    property: 'Apt. Moderno – Centro',
    comment: 'O apartamento é exatamente como nas fotos. Apenas o barulho de rua incomoda um pouco à noite.',
    reply: 'Obrigado pelo feedback, Mário! Já instalamos vedação acústica extra nas janelas do quarto.'
  },
  {
    id: 'rev-3',
    propertyId: 'prop-2',
    author: 'João Rodrigues',
    rating: 5,
    date: 'Há 2 semanas',
    property: 'Casa Térrea – Jd. Flores',
    comment: 'O imóvel é bem cuidado e correspondente ao que foi apresentado no anúncio. A localização é boa e facilita o acesso a serviços próximos.',
    reply: ''
  },
  {
    id: 'rev-4',
    propertyId: 'prop-5',
    author: 'Lucas Mendes',
    rating: 5,
    date: 'Há 3 semanas',
    property: 'Kitnet Mobiliada – Univ.',
    comment: 'Excelente custo-benefício para estudantes, internet muito rápida e tudo funcionando perfeitamente.',
    reply: ''
  }
];

// ============================================================================
// COMPONENTE DA LOGO ALUGUEL360 (FIEL À IMAGEM ENVIADA: 3 ARCOS À ESQUERDA)
// ============================================================================
const Aluguel360Logo = ({ darkText = false, size = 'md', animated = false }) => {
  const heightClass = size === 'sm' ? 'h-6' : size === 'lg' ? 'h-12' : 'h-7';
  return (
    <div className={`inline-flex items-center select-none ${heightClass}`}>
      <svg viewBox="0 0 230 54" className="h-full w-auto overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* 3 Arcos Orbitais Concêntricos à esquerda do "A" */}
        <g className={animated ? 'animate-orbital-arcs' : ''}>
          {/* Arco Principal Interno */}
          <path
            d="M25 11C14 14.5 9.5 24 12.8 33.5C15 40 21 43.8 27 44.8"
            stroke="#4DB6AC"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Arco Médio */}
          <path
            d="M19.5 14C10.5 17.5 6.8 25.8 9.6 34.2C11.6 40 16.5 43.4 21.8 44.4"
            stroke="#4DC2B8"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.8"
          />
          {/* Arco Externo Sutil */}
          <path
            d="M14.5 17.5C7.2 21 4.4 28 6.8 35C8.5 39.8 12.5 42.8 17 43.8"
            stroke="#4DB6AC"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>

        {/* Tipografia Geométrica Aluguel360 */}
        <text
          x="25"
          y="37"
          fontFamily="'Poppins', sans-serif"
          fontWeight="700"
          fontSize="28"
          letterSpacing="-0.5"
        >
          <tspan fill="#4DB6AC">Aluguel</tspan>
          <tspan fill={darkText ? '#1B4F55' : '#FFFFFF'} fontWeight="500">360</tspan>
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// APLICAÇÃO PRINCIPAL
// ============================================================================
export default function App() {
  // Cenário do Protótipo: 'wizard6' (padrão) | 'intro' | 'single' | 'multi'
  const [scenario, setScenario] = useState('wizard6');
  
  // Navegação Principal
  const [activeTab, setActiveTab] = useState('add'); // home | properties | add | leads | reputation
  const [tenantPreviewProperty, setTenantPreviewProperty] = useState(null);

  // Estado da Intro (Cold Start Render)
  const [introProgress, setIntroProgress] = useState(0);

  // Seletor Global de Contexto (Estilo Google Ads: 'ALL' ou id de um imóvel)
  const [globalScopeId, setGlobalScopeId] = useState('ALL');
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);

  // Estados de Dados
  const [period, setPeriod] = useState('7d');
  const [allProperties, setAllProperties] = useState(PORTFOLIO_PROPERTIES);
  const [allLeads, setAllLeads] = useState(INITIAL_LEADS);
  const [allReviews, setAllReviews] = useState(INITIAL_REVIEWS);

  // Estados de Meus Imóveis (Filtros, Ordenação & Ações em Lote)
  const [propSearch, setPropSearch] = useState('');
  const [propFilter, setPropFilter] = useState('Todos');
  const [propSort, setPropSort] = useState('views'); // views | price | leads
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedBulkIds, setSelectedBulkIds] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [editSection, setEditSection] = useState('listing'); // listing | property | address | media | features
  const [deleteConfirmProp, setDeleteConfirmProp] = useState(null);
  const [leadChannelFilter, setLeadChannelFilter] = useState('Todos');
  const [leadPropFilter, setLeadPropFilter] = useState('ALL');
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [chatInput, setChatInput] = useState('');

  // Estados de Reputação
  const [repPropFilter, setRepPropFilter] = useState('ALL');
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyInput, setReplyInput] = useState('');

  // Estados do Wizard "+ Anunciar" (6 Etapas mapeadas para Property, Media e Listing)
  const [wizardStep, setWizardStep] = useState(1);
  const [newProp, setNewProp] = useState({
    // Passo 1 - Property
    tipo: 'Apartamento',
    cep: '64800-000',
    estado: 'PI',
    cidade: 'Floriano',
    bairro: 'Centro',
    logradouro: 'Av. Eurípedes de Aguiar',
    numero: '520',
    complemento: 'Apt 302',
    referencia: 'Próximo à Praça Central',
    // Passo 2 - Property (area_m2 + rooms)
    area_m2: '68',
    rooms: {
      quartos: 2,
      suites: 0,
      banheiros: 1,
      salas: 1,
      garagem: 1,
      varandas: 0,
      outros: 0,
    },
    // Passo 3 - Property.features & Listing.extra_info
    features: {
      mobiliado: false,
      pets: true,
      portaria: true,
      area_servico: true,
      ar_condicionado: false,
      quintal: false,
      armarios: true,
      wifi: false,
    },
    extra_info: 'Condomínio tranquilo, água individualizada. Aceita pet de pequeno porte.',
    // Passo 4 - Media (slotId -> url) + extras + video
    photos: {},
    extraPhotos: [],
    hasVideo: false,
    // Passo 5 - Listing (titulo, descricao)
    titulo: '',
    descricao: 'Apartamento bem iluminado e ventilado no coração do Centro, com sala ampla, cozinha planejada e 1 vaga de garagem coberta.',
    // Passo 6 - Listing (valores, inclusão, outras_taxas, garantia)
    aluguel: '1950',
    negociavel: false,
    condominio_valor: '240',
    condominio_incluido: true,
    iptu_valor: '145',
    iptu_incluido: true,
    outras_taxas: 'Seguro incêndio R$ 35/mês',
    garantia: 'SEM_GARANTIA',
  });

  // Lista dinâmica de slots obrigatórios de foto (Capa + 1 por unidade de cômodo)
  const mandatoryPhotoSlots = useMemo(() => {
    const slots = [
      { id: 'capa', label: 'Foto de Capa (Destaque)', category: 'capa', isHighlight: true }
    ];
    ROOM_TYPES_CONFIG.forEach(rt => {
      const qty = newProp.rooms[rt.key] || 0;
      for (let i = 1; i <= qty; i++) {
        slots.push({
          id: `${rt.key}_${i}`,
          label: `${rt.singular} ${i}`,
          category: rt.key,
          isHighlight: false,
        });
      }
    });
    return slots;
  }, [newProp.rooms]);

  const uploadedMandatoryCount = useMemo(() => {
    return mandatoryPhotoSlots.filter(slot => Boolean(newProp.photos[slot.id])).length;
  }, [mandatoryPhotoSlots, newProp.photos]);

  const missingPhotosCount = mandatoryPhotoSlots.length - uploadedMandatoryCount;

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Efeito de animação da Intro (Simulação realista do Cold Start do Render)
  useEffect(() => {
    if (scenario !== 'intro') return;
    setIntroProgress(0);
    const interval = setInterval(() => {
      setIntroProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setScenario('multi');
            showToast('Servidor Render conectado! Portfólio sincronizado.');
          }, 450);
          return 100;
        }
        return prev + 2;
      });
    }, 90);
    return () => clearInterval(interval);
  }, [scenario]);

  // Imóveis visíveis conforme cenário (1 Imóvel vs N Imóveis)
  const properties = useMemo(() => {
    if (scenario === 'single') return [allProperties[0]];
    return allProperties;
  }, [scenario, allProperties]);

  const isMulti = properties.length > 1;

  // Escopo ativo (quando 1 imóvel, trava nele; quando N imóveis, respeita o seletor global)
  const activeScopedProperties = useMemo(() => {
    if (!isMulti) return properties;
    if (globalScopeId === 'ALL') return properties;
    const found = properties.find(p => p.id === globalScopeId);
    return found ? [found] : properties;
  }, [isMulti, properties, globalScopeId]);

  const leads = useMemo(() => {
    const validIds = new Set(properties.map(p => p.id));
    return allLeads.filter(l => validIds.has(l.propertyId));
  }, [allLeads, properties]);

  const reviews = useMemo(() => {
    const validIds = new Set(properties.map(p => p.id));
    return allReviews.filter(r => validIds.has(r.propertyId));
  }, [allReviews, properties]);

  const unreadLeadsCount = useMemo(() => leads.filter(l => l.unread).length, [leads]);

  // Métricas Dinâmicas Calculadas a partir dos imóveis no escopo atual
  const computedMetrics = useMemo(() => {
    const multiplier = period === '7d' ? 1 : period === '30d' ? 4.1 : 2.9;
    const totalViews = Math.round(
      activeScopedProperties.reduce((acc, p) => acc + p.views, 0) * multiplier
    );
    const totalLeads = Math.round(
      activeScopedProperties.reduce((acc, p) => acc + p.leads, 0) * multiplier
    );
    const rentedCount = activeScopedProperties.filter(p => p.status === 'Alugado').length;
    const occupancyPct = Math.round((rentedCount / activeScopedProperties.length) * 100);
    const monthlyRevenue = activeScopedProperties
      .filter(p => p.status === 'Alugado' || p.status === 'Ativo')
      .reduce((acc, p) => acc + p.price, 0);

    const baseChart =
      period === '7d'
        ? [
            { day: 'Seg', factor: 0.11 },
            { day: 'Ter', factor: 0.13 },
            { day: 'Qua', factor: 0.15 },
            { day: 'Qui', factor: 0.12 },
            { day: 'Sex', factor: 0.17 },
            { day: 'Sáb', factor: 0.18 },
            { day: 'Dom', factor: 0.14 }
          ]
        : [
            { day: 'Sem 1', factor: 0.21 },
            { day: 'Sem 2', factor: 0.24 },
            { day: 'Sem 3', factor: 0.26 },
            { day: 'Sem 4', factor: 0.29 }
          ];

    const chart = baseChart.map(b => ({
      day: b.day,
      views: Math.max(12, Math.round(totalViews * b.factor)),
      leads: Math.max(1, Math.round(totalLeads * b.factor))
    }));

    return {
      totalViews: totalViews.toLocaleString('pt-BR'),
      totalLeads: totalLeads.toLocaleString('pt-BR'),
      occupancyPct: `${occupancyPct}%`,
      occupancySub: `${rentedCount} de ${activeScopedProperties.length} alugado${rentedCount === 1 ? '' : 's'}`,
      monthlyRevenue: `R$ ${monthlyRevenue.toLocaleString('pt-BR')}`,
      chart
    };
  }, [activeScopedProperties, period]);

  // Lista filtrada e ordenada na aba Meus Imóveis
  const filteredProperties = useMemo(() => {
    return properties
      .filter(p => {
        const matchesSearch =
          p.title.toLowerCase().includes(propSearch.toLowerCase()) ||
          p.neighborhood.toLowerCase().includes(propSearch.toLowerCase());
        const matchesStatus =
          propFilter === 'Todos' ||
          (propFilter === 'Ativos' && p.status === 'Ativo') ||
          (propFilter === 'Pausados' && p.status === 'Pausado') ||
          (propFilter === 'Alugados' && p.status === 'Alugado');
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (propSort === 'price') return b.price - a.price;
        if (propSort === 'leads') return b.leads - a.leads;
        return b.views - a.views;
      });
  }, [properties, propSearch, propFilter, propSort]);

  // Leads filtrados por canal e por imóvel
  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      const effectiveProp = globalScopeId !== 'ALL' && isMulti ? globalScopeId : leadPropFilter;
      const matchesProp = effectiveProp === 'ALL' || l.propertyId === effectiveProp;
      const matchesChannel =
        leadChannelFilter === 'Todos' ||
        (leadChannelFilter === 'Não lidos' && l.unread) ||
        (leadChannelFilter === 'WhatsApp' && l.channel === 'whatsapp') ||
        (leadChannelFilter === 'Chat Interno' && l.channel === 'chat') ||
        (leadChannelFilter === 'E-mail' && l.channel === 'email');
      return matchesProp && matchesChannel;
    });
  }, [leads, leadChannelFilter, leadPropFilter, globalScopeId, isMulti]);

  // Ações
  const togglePropertyStatus = (id, e) => {
    if (e) e.stopPropagation();
    setAllProperties(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        if (p.status === 'Alugado') {
          showToast('Imóvel com contrato ativo. Encerre o contrato para pausar.');
          return p;
        }
        const nextStatus = p.status === 'Ativo' ? 'Pausado' : 'Ativo';
        showToast(`"${p.shortName}" ${nextStatus === 'Ativo' ? 'ativado' : 'pausado'}!`);
        return { ...p, status: nextStatus };
      })
    );
  };

  const applyBulkStatus = (targetStatus) => {
    if (selectedBulkIds.length === 0) return;
    setAllProperties(prev =>
      prev.map(p => {
        if (!selectedBulkIds.includes(p.id) || p.status === 'Alugado') return p;
        return { ...p, status: targetStatus };
      })
    );
    showToast(`${selectedBulkIds.length} anúncio(s) atualizado(s) para ${targetStatus}!`);
    setSelectedBulkIds([]);
    setBulkMode(false);
  };

  const handleDuplicateFromExisting = (sourceId) => {
    const src = properties.find(p => p.id === sourceId);
    if (!src) return;
    setNewProp(prev => ({
      ...prev,
      tipo: src.type,
      bairro: src.neighborhood,
      logradouro: src.address.split(',')[0] || prev.logradouro,
      aluguel: String(src.price),
      condominio_valor: String(src.expenses.condominio || 0),
      iptu_valor: String(src.expenses.iptu || 0),
      titulo: `${src.shortName} (Unidade 02)`,
    }));
    showToast(`Dados copiados de "${src.shortName}"!`);
  };

  const handleUploadSlotPhoto = (slot) => {
    const photoUrl = DEMO_SLOT_PHOTOS[slot.category] || DEMO_SLOT_PHOTOS.capa;
    setNewProp(prev => ({
      ...prev,
      photos: {
        ...prev.photos,
        [slot.id]: photoUrl,
      }
    }));
  };

  const handleRemoveSlotPhoto = (slotId, e) => {
    e.stopPropagation();
    setNewProp(prev => {
      const updated = { ...prev.photos };
      delete updated[slotId];
      return { ...prev, photos: updated };
    });
  };

  const handleFillAllMandatoryPhotos = () => {
    const filled = {};
    mandatoryPhotoSlots.forEach(slot => {
      filled[slot.id] = DEMO_SLOT_PHOTOS[slot.category] || DEMO_SLOT_PHOTOS.capa;
    });
    setNewProp(prev => ({ ...prev, photos: filled }));
    showToast(`${mandatoryPhotoSlots.length} fotos obrigatórias preenchidas!`);
  };

  const handlePublishProperty = (asDraft = false) => {
    const fallbackTitle = `${newProp.tipo} ${newProp.rooms.quartos > 0 ? `${newProp.rooms.quartos} Quartos ` : ''}– ${newProp.bairro || 'Centro'}`;
    const finalTitle = newProp.titulo.trim() || fallbackTitle;
    const coverImage = newProp.photos['capa'] || DEMO_SLOT_PHOTOS.capa;

    const generatedMedias = mandatoryPhotoSlots.map((slot, idx) => ({
      id: `med-new-${Date.now()}-${idx}`,
      tipo: 'FOTO',
      nome: slot.label,
      url: newProp.photos[slot.id] || DEMO_SLOT_PHOTOS[slot.category] || coverImage,
      is_highlight: slot.id === 'capa',
      ordem: idx + 1,
    }));

    newProp.extraPhotos.forEach((extraUrl, idx) => {
      generatedMedias.push({
        id: `med-extra-${Date.now()}-${idx}`,
        tipo: 'FOTO',
        nome: `Foto Extra ${idx + 1}`,
        url: extraUrl,
        is_highlight: false,
        ordem: generatedMedias.length + 1,
      });
    });

    if (newProp.hasVideo) {
      generatedMedias.push({
        id: `med-vid-${Date.now()}`,
        tipo: 'VIDEO',
        nome: 'Vídeo Tour do Imóvel.mp4',
        url: coverImage,
        is_highlight: false,
        ordem: generatedMedias.length + 1,
        duracao_segundos: 35,
      });
    }

    const created = {
      id: `prop-${Date.now()}`,
      title: finalTitle,
      shortName: finalTitle.slice(0, 24),
      type: newProp.tipo,
      cep: newProp.cep,
      estado: newProp.estado,
      cidade: newProp.cidade,
      neighborhood: newProp.bairro || 'Centro',
      logradouro: newProp.logradouro,
      numero: newProp.numero,
      complemento: newProp.complemento,
      referencia: newProp.referencia,
      address: `${newProp.logradouro}, ${newProp.numero}${newProp.complemento ? ` – ${newProp.complemento}` : ''} – ${newProp.bairro}, ${newProp.cidade}/${newProp.estado}`,
      area_m2: Number(newProp.area_m2) || 0,
      rooms: { ...newProp.rooms },
      features: { ...newProp.features },
      extra_info: newProp.extra_info,
      price: Number(newProp.aluguel) || 1950,
      negociavel: newProp.negociavel,
      condominio_incluido: newProp.condominio_incluido,
      iptu_incluido: newProp.iptu_incluido,
      outras_taxas: newProp.outras_taxas,
      garantia: newProp.garantia,
      status: asDraft ? 'Pausado' : 'Ativo',
      views: 1,
      leads: 0,
      rating: 5.0,
      reviewsCount: 0,
      hasVideo: newProp.hasVideo,
      image: coverImage,
      medias: generatedMedias,
      description: newProp.descricao,
      expenses: {
        iptu: newProp.iptu_incluido ? 0 : Number(newProp.iptu_valor) || 0,
        caucao: GARANTIA_OPTIONS.find(g => g.key === newProp.garantia)?.label || 'Sem garantia',
        agua: 65.0,
        energia: 120.0,
        condominio: newProp.condominio_incluido ? 0 : Number(newProp.condominio_valor) || 0,
        manutencao: 50.0,
        seguroIncendio: 35.0
      },
      channels: {
        whatsapp: true,
        chat: true,
        email: true
      }
    };
    setAllProperties(prev => [created, ...prev]);
    if (scenario === 'single') setScenario('multi');
    setWizardStep(7);
  };

  const updateEditingProperty = (id, updater) => {
    setAllProperties(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const next = typeof updater === 'function' ? updater(p) : { ...p, ...updater };
        const formattedAddress = `${next.logradouro || ''}, ${next.numero || ''}${
          next.complemento ? ` – ${next.complemento}` : ''
        } – ${next.neighborhood || ''}, ${next.cidade || ''}/${next.estado || ''}`;
        return {
          ...next,
          shortName: (next.title || next.shortName).slice(0, 24),
          address: formattedAddress,
          expenses: {
            ...next.expenses,
            condominio: next.condominio_incluido ? 0 : Number(next.expenses?.condominio) || 0,
            iptu: next.iptu_incluido ? 0 : Number(next.expenses?.iptu) || 0,
            caucao: GARANTIA_OPTIONS.find(g => g.key === next.garantia)?.label || next.expenses?.caucao || 'Sem garantia',
          },
        };
      })
    );
  };

  const handleDeleteProperty = (id) => {
    const target = allProperties.find(p => p.id === id);
    setAllProperties(prev => prev.filter(p => p.id !== id));
    setDeleteConfirmProp(null);
    setSelectedPropertyId(null);
    if (globalScopeId === id) setGlobalScopeId('ALL');
    showToast(`Imóvel "${target?.shortName || ''}" excluído permanentemente!`);
  };

  const handleSendChatMessage = (leadId) => {
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setAllLeads(prev =>
      prev.map(l => {
        if (l.id !== leadId) return l;
        return {
          ...l,
          unread: false,
          lastMessage: `Você: ${text}`,
          time: 'Agora',
          messages: [...l.messages, { id: Date.now(), sender: 'owner', text, time: 'Agora' }]
        };
      })
    );
    setChatInput('');
  };

  const handleReplyReview = (revId) => {
    if (!replyInput.trim()) return;
    setAllReviews(prev =>
      prev.map(r => (r.id === revId ? { ...r, reply: replyInput.trim() } : r))
    );
    setReplyingReviewId(null);
    setReplyInput('');
    showToast('Resposta publicada na avaliação!');
  };

  // ==========================================================================
  // 0. TELA DE INTRODUÇÃO (COLD START RENDER)
  // ==========================================================================
  const renderIntroScreen = () => {
    const stageText =
      introProgress < 35
        ? 'Iniciando conexão segura...'
        : introProgress < 75
        ? 'Acordando os servidores...'
        : 'Preparando seus imóveis...';

    return (
      <div className="flex flex-col items-center justify-between h-full bg-[#1B4F55] px-6 pt-20 pb-12 text-center text-white relative">
        <div className="flex-1 flex flex-col items-center justify-center w-full">
          <div className="relative flex items-center justify-center mb-6">
            <div className="w-40 h-40 rounded-full border-2 border-[#4DB6AC]/30 animate-ping absolute" />
            <div className="animate-logo-reveal">
              <Aluguel360Logo size="lg" animated />
            </div>
          </div>

          <p className="text-xs font-semibold text-[#C8EAEB] tracking-wide mt-2">
            {stageText}
          </p>

          <div className="w-56 h-1.5 bg-white/15 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-[#4DB6AC] rounded-full transition-all duration-150"
              style={{ width: `${introProgress}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-[#4DB6AC] mt-1.5">
            {introProgress}%
          </span>
        </div>

        <div className="w-full space-y-3">
          <p className="text-[10px] text-[#C8EAEB]/80 leading-relaxed">
            O servidor de testes pode levar alguns instantes para iniciar de forma segura.
          </p>
          <button
            type="button"
            onClick={() => setScenario('multi')}
            className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition"
          >
            Pular intro &gt;&gt;
          </button>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 0.5 PRÉVIA MODO INQUILINO (TELA 6 MOBILE)
  // ==========================================================================
  const renderTenantPreview = (prop) => {
    const roomsList = prop.rooms
      ? Object.entries(prop.rooms)
          .filter(([, qty]) => qty > 0)
          .map(([k, qty]) => `${qty} ${k}`)
          .join(' • ')
      : '';

    return (
      <div className="flex flex-col h-full bg-[#F4F6F7]">
        <div className="bg-[#1B4F55] pt-11 pb-3 px-4 flex items-center justify-between text-white">
          <button
            type="button"
            onClick={() => setTenantPreviewProperty(null)}
            className="px-3 py-1 rounded-full bg-[#C8EAEB] text-[#3D3D3D] text-xs font-bold"
          >
            &lt;&lt; Voltar ao Painel
          </button>
          <span className="px-2.5 py-0.5 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[10px] font-bold">
            Visão do Inquilino
          </span>
        </div>

        <div className="flex-1 overflow-y-auto pb-8 space-y-3">
          <div className="relative h-52 w-full bg-gray-200">
            <img src={prop.image} alt={prop.title} className="w-full h-full object-cover" />
            {prop.hasVideo && (
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#1B4F55]/90 text-white text-[10px] font-bold flex items-center gap-1">
                <Video className="w-3 h-3 text-[#4DB6AC]" /> Vídeo Tour Disponível
              </span>
            )}
          </div>

          <div className="px-4 space-y-3">
            <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#4DB6AC] uppercase">{prop.type}</span>
                {prop.negociavel && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C8EAEB] text-[#1B4F55] text-[9px] font-bold">
                    Valor Negociável
                  </span>
                )}
              </div>
              <h2 className="text-sm font-bold text-[#3D3D3D]">{prop.title}</h2>
              <div className="text-lg font-bold text-[#1B4F55]">
                R$ {prop.price.toLocaleString('pt-BR')}
                <span className="text-xs font-normal text-[#666666]">/mês</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#666666]">
                <MapPin className="w-3.5 h-3.5 text-[#4DB6AC] shrink-0" />
                <span className="truncate">{prop.address}</span>
              </div>
              {(prop.area_m2 || roomsList) && (
                <div className="pt-1 text-[10px] font-semibold text-[#1B4F55]">
                  {prop.area_m2 ? `${prop.area_m2} m² • ` : ''}
                  {roomsList}
                </div>
              )}
            </div>

            <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-2">
              <h3 className="text-xs font-bold text-[#3D3D3D]">Transparência de Despesas</h3>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#666666]">
                <div>
                  Condomínio:{' '}
                  <strong className="text-[#3D3D3D]">
                    {prop.condominio_incluido ? 'Incluso' : `R$ ${prop.expenses?.condominio || 0}`}
                  </strong>
                </div>
                <div>
                  IPTU:{' '}
                  <strong className="text-[#3D3D3D]">
                    {prop.iptu_incluido ? 'Incluso' : `R$ ${prop.expenses?.iptu || 0}`}
                  </strong>
                </div>
                <div>
                  Garantia:{' '}
                  <strong className="text-[#3D3D3D]">{prop.expenses?.caucao || 'Sem garantia'}</strong>
                </div>
                <div>
                  Seguro Incêndio:{' '}
                  <strong className="text-[#3D3D3D]">R$ {prop.expenses?.seguroIncendio || 35}</strong>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => showToast('Simulação: abertura de WhatsApp do proprietário')}
                className="w-full h-10 rounded-full bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
              >
                <Phone className="w-4 h-4" /> Contato via WhatsApp
              </button>
              <button
                type="button"
                onClick={() => showToast('Simulação: chat interno iniciado')}
                className="w-full h-10 rounded-full bg-[#1B4F55] text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Contato pelo chat interno
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 1. ABA INÍCIO (PAINEL ANALÍTICO ESTILO GOOGLE ADS)
  // ==========================================================================
  const renderHomeTab = () => {
    const activeScopeLabel =
      globalScopeId === 'ALL'
        ? `Todos os imóveis (${properties.length})`
        : properties.find(p => p.id === globalScopeId)?.shortName || 'Imóvel';

    const maxViews = Math.max(...computedMetrics.chart.map(c => c.views), 1);
    const propWithoutVideo = activeScopedProperties.find(p => !p.hasVideo);

    return (
      <div className="flex flex-col h-full bg-[#F4F6F7]">
        {/* Header Institucional + Seletor de Contexto */}
        <div className="bg-[#1B4F55] pt-11 pb-4 px-4 rounded-b-[22px] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <Aluguel360Logo size="sm" />
            <button
              type="button"
              onClick={() => showToast('Nenhuma notificação pendente no momento.')}
              className="relative p-2 rounded-full bg-white/10 text-white"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4DB6AC]" />
            </button>
          </div>

          {/* Seletor Global Estilo Google Ads (quando N > 1) */}
          {isMulti && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setScopeDropdownOpen(prev => !prev)}
                className="w-full h-9 px-3 rounded-[10px] bg-white/12 border border-white/15 text-white text-xs font-semibold flex items-center justify-between"
              >
                <span className="truncate">{activeScopeLabel}</span>
                <ChevronDown className="w-4 h-4 text-[#4DB6AC] shrink-0" />
              </button>

              {scopeDropdownOpen && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-[12px] shadow-lg border border-gray-100 py-1 z-30 max-h-48 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalScopeId('ALL');
                      setScopeDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs font-bold ${
                      globalScopeId === 'ALL' ? 'bg-[#C8EAEB]/50 text-[#1B4F55]' : 'text-[#3D3D3D]'
                    }`}
                  >
                    Todos os imóveis ({properties.length})
                  </button>
                  {properties.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setGlobalScopeId(p.id);
                        setScopeDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs truncate ${
                        globalScopeId === p.id
                          ? 'bg-[#C8EAEB]/50 font-bold text-[#1B4F55]'
                          : 'text-[#666666]'
                      }`}
                    >
                      {p.shortName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Filtro de Período */}
          <div className="flex gap-1.5">
            {[
              { id: '7d', label: '7 dias' },
              { id: '30d', label: '30 dias' },
              { id: 'month', label: 'Mês atual' },
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  period === item.id
                    ? 'bg-[#4DB6AC] text-[#1B4F55]'
                    : 'bg-white/10 text-[#C8EAEB]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo Scrollável */}
        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24 space-y-3">
          {/* Hero Card quando houver apenas 1 imóvel */}
          {!isMulti && properties[0] && (
            <div className="bg-white p-3 rounded-[16px] shadow-xs flex items-center gap-3">
              <img
                src={properties[0].image}
                alt={properties[0].title}
                className="w-14 h-14 rounded-[12px] object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="px-2 py-0.5 rounded-full bg-[#C8EAEB] text-[#1B4F55] text-[9px] font-bold">
                  {properties[0].status}
                </span>
                <div className="text-xs font-bold text-[#3D3D3D] truncate mt-0.5">
                  {properties[0].title}
                </div>
                <div className="text-xs font-bold text-[#1B4F55]">
                  R$ {properties[0].price.toLocaleString('pt-BR')}/mês
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('properties');
                  setSelectedPropertyId(properties[0].id);
                }}
                className="px-2.5 py-1.5 rounded-full bg-[#1B4F55] text-white text-[10px] font-bold shrink-0"
              >
                Editar
              </button>
            </div>
          )}

          {/* Grid 2x2 de KPIs */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white p-3 rounded-[16px] shadow-xs">
              <div className="flex items-center justify-between text-[#666666] text-[11px]">
                <span>Visualizações</span>
                <Eye className="w-3.5 h-3.5 text-[#4DB6AC]" />
              </div>
              <div className="text-lg font-bold text-[#1B4F55] mt-1">
                {computedMetrics.totalViews}
              </div>
              <div className="text-[10px] text-[#4DB6AC] font-semibold flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> +14% no período
              </div>
            </div>

            <div className="bg-white p-3 rounded-[16px] shadow-xs">
              <div className="flex items-center justify-between text-[#666666] text-[11px]">
                <span>Contatos</span>
                <Users className="w-3.5 h-3.5 text-[#4DB6AC]" />
              </div>
              <div className="text-lg font-bold text-[#1B4F55] mt-1">
                {computedMetrics.totalLeads}
              </div>
              <div className="text-[10px] text-[#666666]">WhatsApp &amp; Chat</div>
            </div>

            <div className="bg-white p-3 rounded-[16px] shadow-xs">
              <div className="flex items-center justify-between text-[#666666] text-[11px]">
                <span>Ocupação</span>
                <Building2 className="w-3.5 h-3.5 text-[#4DB6AC]" />
              </div>
              <div className="text-lg font-bold text-[#1B4F55] mt-1">
                {computedMetrics.occupancyPct}
              </div>
              <div className="text-[10px] text-[#666666]">{computedMetrics.occupancySub}</div>
            </div>

            <div className="bg-white p-3 rounded-[16px] shadow-xs">
              <div className="flex items-center justify-between text-[#666666] text-[11px]">
                <span>Receita Est.</span>
                <Wallet className="w-3.5 h-3.5 text-[#4DB6AC]" />
              </div>
              <div className="text-base font-bold text-[#1B4F55] mt-1 truncate">
                {computedMetrics.monthlyRevenue}
              </div>
              <div className="text-[10px] text-[#666666]">Mensal bruto</div>
            </div>
          </div>

          {/* Gráfico de Desempenho */}
          <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3D3D3D]">Visitas vs. Contatos</span>
              <span className="text-[10px] text-[#666666]">Atualizado agora</span>
            </div>

            <div className="flex items-end justify-between gap-2 h-24 pt-2 px-1">
              {computedMetrics.chart.map(bar => {
                const heightPct = Math.max(14, Math.round((bar.views / maxViews) * 100));
                return (
                  <div key={bar.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[9px] font-bold text-[#1B4F55]">{bar.views}</span>
                    <div
                      className="w-full max-w-[24px] rounded-t-[6px] bg-[#1B4F55] relative overflow-hidden transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    >
                      <div className="absolute bottom-0 inset-x-0 h-1.5 bg-[#4DB6AC]" />
                    </div>
                    <span className="text-[10px] text-[#666666]">{bar.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card de Oportunidade / Diagnóstico */}
          {propWithoutVideo && (
            <div className="p-3.5 rounded-[16px] bg-[#1B4F55] text-white space-y-2 shadow-xs">
              <div className="flex items-center gap-1.5 text-[#4DB6AC] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" /> Oportunidade de Desempenho
              </div>
              <p className="text-xs leading-relaxed text-[#C8EAEB]">
                Adicione um <strong className="text-white">Vídeo Tour</strong> em{' '}
                <strong className="text-white">{propWithoutVideo.shortName}</strong> para aumentar em até 2x os contatos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('properties');
                  setSelectedPropertyId(propWithoutVideo.id);
                  setEditSection('media');
                }}
                className="px-3 py-1.5 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[11px] font-bold"
              >
                Adicionar vídeo agora
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 2. ABA MEUS IMÓVEIS (PORTFÓLIO + DETALHE/EDIÇÃO COMPLETA DA API)
  // ==========================================================================
  const renderPropertiesTab = () => {
    const selectedProp = properties.find(p => p.id === selectedPropertyId);

    // Subtela: Edição Completa Alinhada às APIs (/properties/{id}/, /listings/{id}/, /media/)
    if (selectedProp) {
      const propRooms = selectedProp.rooms || {
        quartos: 1,
        suites: 0,
        banheiros: 1,
        salas: 1,
        garagem: 1,
        varandas: 0,
        outros: 0,
      };
      const propFeatures = selectedProp.features || {};

      return (
        <div className="flex flex-col h-full bg-[#F4F6F7] relative">
          {/* Modal de Confirmação de Exclusão (DELETE /api/v1/listings/{id}/ e /properties/{id}/) */}
          {deleteConfirmProp && (
            <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div className="bg-white w-full rounded-[20px] p-4 shadow-xl space-y-3 border border-gray-100">
                <div className="flex items-center gap-2.5 text-[#F86C6B]">
                  <div className="w-9 h-9 rounded-full bg-[#F86C6B]/15 flex items-center justify-center shrink-0">
                    <Trash2 className="w-4 h-4 text-[#F86C6B]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#3D3D3D]">Excluir imóvel e anúncio?</h4>
                    <p className="text-[10px] text-[#666666]">Esta ação não poderá ser desfeita.</p>
                  </div>
                </div>
                <p className="text-[11px] text-[#666666] leading-relaxed bg-[#F4F6F7] p-2.5 rounded-[10px]">
                  Você está prestes a remover <span className="font-bold text-[#3D3D3D]">{deleteConfirmProp.title}</span>, incluindo fotos, métricas e histórico do anúncio.
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmProp(null)}
                    className="flex-1 h-9 rounded-full bg-[#C8EAEB] text-[#3D3D3D] text-xs font-bold"
                  >
                    Manter imóvel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProperty(deleteConfirmProp.id)}
                    className="flex-1 h-9 rounded-full bg-[#F86C6B] text-white text-xs font-bold shadow-xs"
                  >
                    Sim, excluir
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="bg-[#1B4F55] pt-11 pb-3 px-4 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between text-white">
              <button
                type="button"
                onClick={() => setSelectedPropertyId(null)}
                className="px-3 py-1 rounded-full bg-[#C8EAEB] text-[#3D3D3D] text-xs font-bold"
              >
                &lt;&lt; Voltar
              </button>
              <button
                type="button"
                onClick={() => setTenantPreviewProperty(selectedProp)}
                className="px-3 py-1 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[11px] font-bold flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" /> Prévia Inquilino
              </button>
            </div>

            {/* Navegação de Seções da API */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: 'listing', label: 'Anúncio' },
                { id: 'property', label: 'Cômodos' },
                { id: 'address', label: 'Endereço' },
                { id: 'media', label: 'Mídias' },
                { id: 'features', label: 'Comodidades' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditSection(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition ${
                    editSection === tab.id
                      ? 'bg-[#4DB6AC] text-[#1B4F55]'
                      : 'bg-white/10 text-[#C8EAEB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24 space-y-2.5">
            {/* Barra de Controle do Anúncio: Status + Pausar/Publicar + Excluir */}
            <div className="bg-white p-3 rounded-[14px] shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        selectedProp.status === 'Ativo'
                          ? 'bg-[#C8EAEB] text-[#1B4F55]'
                          : selectedProp.status === 'Alugado'
                          ? 'bg-[#1B4F55] text-white'
                          : 'bg-gray-200 text-[#666666]'
                      }`}
                    >
                      {selectedProp.status === 'Ativo' ? 'PUBLICADO' : selectedProp.status.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-[#666666]">
                      {selectedProp.views} views • {selectedProp.leads} leads
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#3D3D3D] truncate mt-0.5">
                    {selectedProp.shortName}
                  </div>
                </div>
              </div>

              {/* Botão de Pausar/Ativar Anúncio (APIs /pause/ e /publish/) */}
              <div className="pt-1 border-t border-gray-100">
                <button
                  type="button"
                  onClick={e => togglePropertyStatus(selectedProp.id, e)}
                  className={`w-full h-8 px-3 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 border transition ${
                    selectedProp.status === 'Ativo'
                      ? 'bg-[#F4F6F7] border-[#1B4F55]/30 text-[#1B4F55] hover:bg-[#C8EAEB]/40'
                      : selectedProp.status === 'Alugado'
                      ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-[#4DB6AC] border-[#4DB6AC] text-[#1B4F55]'
                  }`}
                >
                  {selectedProp.status === 'Ativo'
                    ? 'Pausar anúncio'
                    : selectedProp.status === 'Alugado'
                    ? 'Contrato ativo'
                    : 'Reativar anúncio'}
                </button>
              </div>
            </div>

            {/* ============================================================ */}
            {/* SEÇÃO 1: ANÚNCIO & VALORES (/api/v1/listings/{id}/) */}
            {/* ============================================================ */}
            {editSection === 'listing' && (
              <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Título do anúncio (titulo)
                  </label>
                  <input
                    type="text"
                    value={selectedProp.title}
                    onChange={e => updateEditingProperty(selectedProp.id, { title: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs font-semibold text-[#3D3D3D] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Descrição (descricao)
                  </label>
                  <textarea
                    rows={3}
                    value={selectedProp.description || ''}
                    onChange={e => updateEditingProperty(selectedProp.id, { description: e.target.value })}
                    className="w-full p-2 text-xs text-[#3D3D3D] rounded-[8px] border border-[#1B4F55] leading-relaxed focus:outline-none"
                  />
                </div>

                {/* Aluguel + Checkbox Negociável */}
                <div className="grid grid-cols-5 gap-2 items-end">
                  <div className="col-span-3">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Aluguel mensal (R$)
                    </label>
                    <input
                      type="number"
                      value={selectedProp.price}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { price: Number(e.target.value) || 0 })
                      }
                      className="w-full h-9 px-2.5 text-xs font-bold text-[#1B4F55] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                  <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#F4F6F7] flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedProp.negociavel)}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { negociavel: e.target.checked })
                      }
                      className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#3D3D3D]">Negociável</span>
                  </label>
                </div>

                {/* Condomínio + Checkbox Incluso */}
                <div className="grid grid-cols-5 gap-2 items-end">
                  <div className="col-span-3">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Condomínio (R$)
                    </label>
                    <input
                      type="number"
                      disabled={Boolean(selectedProp.condominio_incluido)}
                      value={selectedProp.condominio_incluido ? '' : selectedProp.expenses?.condominio ?? 0}
                      placeholder={selectedProp.condominio_incluido ? 'Incluso no aluguel' : '0,00'}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, p => ({
                          ...p,
                          expenses: { ...p.expenses, condominio: Number(e.target.value) || 0 },
                        }))
                      }
                      className={`w-full h-9 px-2.5 text-xs rounded-[8px] border focus:outline-none ${
                        selectedProp.condominio_incluido
                          ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-[#1B4F55] text-[#3D3D3D]'
                      }`}
                    />
                  </div>
                  <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#C8EAEB]/35 flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedProp.condominio_incluido)}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { condominio_incluido: e.target.checked })
                      }
                      className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#1B4F55]">Incluso</span>
                  </label>
                </div>

                {/* IPTU + Checkbox Incluso */}
                <div className="grid grid-cols-5 gap-2 items-end">
                  <div className="col-span-3">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      IPTU mensal (R$)
                    </label>
                    <input
                      type="number"
                      disabled={Boolean(selectedProp.iptu_incluido)}
                      value={selectedProp.iptu_incluido ? '' : selectedProp.expenses?.iptu ?? 0}
                      placeholder={selectedProp.iptu_incluido ? 'Incluso no aluguel' : '0,00'}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, p => ({
                          ...p,
                          expenses: { ...p.expenses, iptu: Number(e.target.value) || 0 },
                        }))
                      }
                      className={`w-full h-9 px-2.5 text-xs rounded-[8px] border focus:outline-none ${
                        selectedProp.iptu_incluido
                          ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-[#1B4F55] text-[#3D3D3D]'
                      }`}
                    />
                  </div>
                  <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#C8EAEB]/35 flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedProp.iptu_incluido)}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { iptu_incluido: e.target.checked })
                      }
                      className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#1B4F55]">Incluso</span>
                  </label>
                </div>

                {/* Outras Taxas */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Outras taxas (outras_taxas)
                  </label>
                  <input
                    type="text"
                    value={selectedProp.outras_taxas || ''}
                    onChange={e => updateEditingProperty(selectedProp.id, { outras_taxas: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>

                {/* Garantia Locatícia */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                    Garantia exigida (garantia)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {GARANTIA_OPTIONS.map(opt => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => updateEditingProperty(selectedProp.id, { garantia: opt.key })}
                        className={`h-8 px-2.5 rounded-[8px] text-[11px] font-semibold border transition ${
                          selectedProp.garantia === opt.key
                            ? 'bg-[#1B4F55] text-white border-[#1B4F55]'
                            : 'bg-white text-[#666666] border-gray-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Alterações do anúncio salvas!')}
                  className="w-full h-9 rounded-full bg-[#1B4F55] text-white text-xs font-bold shadow-xs hover:bg-[#2B5B60] transition"
                >
                  Salvar alterações do anúncio
                </button>
              </div>
            )}

            {/* ============================================================ */}
            {/* SEÇÃO 2: CÔMODOS & MEDIDAS (/api/v1/properties/{id}/) */}
            {/* ============================================================ */}
            {editSection === 'property' && (
              <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                    Tipo de imóvel (tipo)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Apartamento', 'Casa', 'Kitnet', 'Condomínio', 'Outro'].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateEditingProperty(selectedProp.id, { type: t })}
                        className={`h-7 px-3 rounded-full text-[11px] font-semibold border transition ${
                          selectedProp.type === t
                            ? 'bg-[#1B4F55] text-white border-[#1B4F55]'
                            : 'bg-white text-[#3D3D3D] border-[#1B4F55]/50'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Área total (area_m2)
                  </label>
                  <input
                    type="number"
                    value={selectedProp.area_m2 || 0}
                    onChange={e =>
                      updateEditingProperty(selectedProp.id, { area_m2: Number(e.target.value) || 0 })
                    }
                    className="w-full h-9 px-2.5 text-xs font-bold text-[#1B4F55] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                    Cômodos do imóvel (rooms)
                  </label>
                  <div className="divide-y divide-gray-100 border border-gray-200 rounded-[12px] overflow-hidden">
                    {ROOM_TYPES_CONFIG.map(rt => {
                      const qty = propRooms[rt.key] || 0;
                      return (
                        <div key={rt.key} className="flex items-center justify-between px-3 h-9 bg-white">
                          <span className="text-xs font-medium text-[#3D3D3D]">{rt.label}</span>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateEditingProperty(selectedProp.id, {
                                  rooms: { ...propRooms, [rt.key]: Math.max(0, qty - 1) },
                                })
                              }
                              className="w-6 h-6 rounded-full bg-[#C8EAEB] text-[#1B4F55] font-bold text-xs flex items-center justify-center"
                            >
                              -
                            </button>
                            <span className="w-4 text-center text-xs font-bold text-[#1B4F55]">{qty}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateEditingProperty(selectedProp.id, {
                                  rooms: { ...propRooms, [rt.key]: Math.min(10, qty + 1) },
                                })
                              }
                              className="w-6 h-6 rounded-full bg-[#1B4F55] text-white font-bold text-xs flex items-center justify-center"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Medidas e cômodos atualizados!')}
                  className="w-full h-9 rounded-full bg-[#1B4F55] text-white text-xs font-bold shadow-xs hover:bg-[#2B5B60] transition"
                >
                  Salvar cômodos
                </button>
              </div>
            )}

            {/* ============================================================ */}
            {/* SEÇÃO 3: ENDEREÇO (/api/v1/properties/{id}/) */}
            {/* ============================================================ */}
            {editSection === 'address' && (
              <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">CEP</label>
                    <input
                      type="text"
                      value={selectedProp.cep || ''}
                      onChange={e => updateEditingProperty(selectedProp.id, { cep: e.target.value })}
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={selectedProp.estado || ''}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { estado: e.target.value.toUpperCase() })
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] uppercase focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Cidade</label>
                    <input
                      type="text"
                      value={selectedProp.cidade || ''}
                      onChange={e => updateEditingProperty(selectedProp.id, { cidade: e.target.value })}
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Bairro</label>
                    <input
                      type="text"
                      value={selectedProp.neighborhood || ''}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { neighborhood: e.target.value })
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Logradouro
                    </label>
                    <input
                      type="text"
                      value={selectedProp.logradouro || ''}
                      onChange={e => updateEditingProperty(selectedProp.id, { logradouro: e.target.value })}
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Número</label>
                    <input
                      type="text"
                      value={selectedProp.numero || ''}
                      onChange={e => updateEditingProperty(selectedProp.id, { numero: e.target.value })}
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Complemento
                    </label>
                    <input
                      type="text"
                      value={selectedProp.complemento || ''}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { complemento: e.target.value })
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Referência
                    </label>
                    <input
                      type="text"
                      value={selectedProp.referencia || ''}
                      onChange={e => updateEditingProperty(selectedProp.id, { referencia: e.target.value })}
                      className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Endereço do imóvel atualizado!')}
                  className="w-full h-9 rounded-full bg-[#1B4F55] text-white text-xs font-bold shadow-xs hover:bg-[#2B5B60] transition"
                >
                  Salvar endereço
                </button>
              </div>
            )}

            {/* ============================================================ */}
            {/* SEÇÃO 4: MÍDIAS DO ANÚNCIO (/api/v1/media/) */}
            {/* ============================================================ */}
            {editSection === 'media' && (() => {
              const allMedias =
                selectedProp.medias && selectedProp.medias.length > 0
                  ? selectedProp.medias
                  : [
                      {
                        id: `${selectedProp.id}-cover`,
                        tipo: 'FOTO',
                        nome: 'Foto de Capa',
                        url: selectedProp.image,
                        is_highlight: true,
                        ordem: 1,
                      },
                    ];
              const photoMedias = allMedias.filter(m => m.tipo === 'FOTO');
              const videoMedia = allMedias.find(m => m.tipo === 'VIDEO');

              const handleSetHighlightMedia = (mediaId) => {
                const chosen = photoMedias.find(m => m.id === mediaId);
                if (!chosen) return;
                const updatedMedias = allMedias.map(m => ({
                  ...m,
                  is_highlight: m.id === mediaId,
                }));
                updateEditingProperty(selectedProp.id, {
                  image: chosen.url,
                  medias: updatedMedias,
                });
                showToast(`"${chosen.nome}" definida como capa!`);
              };

              const handleRemoveMediaItem = (mediaId) => {
                const target = allMedias.find(m => m.id === mediaId);
                if (!target) return;
                if (target.tipo === 'FOTO' && photoMedias.length <= 1) {
                  showToast('O anúncio precisa manter pelo menos 1 foto.');
                  return;
                }
                let remaining = allMedias.filter(m => m.id !== mediaId);
                let nextCoverUrl = selectedProp.image;

                if (target.is_highlight) {
                  const firstPhoto = remaining.find(m => m.tipo === 'FOTO');
                  if (firstPhoto) {
                    nextCoverUrl = firstPhoto.url;
                    remaining = remaining.map(m =>
                      m.id === firstPhoto.id ? { ...m, is_highlight: true } : m
                    );
                  }
                }

                updateEditingProperty(selectedProp.id, {
                  image: nextCoverUrl,
                  hasVideo: target.tipo === 'VIDEO' ? false : selectedProp.hasVideo,
                  medias: remaining,
                });
                showToast(`Mídia "${target.nome}" removida!`);
              };

              const handleAddPhotoMedia = () => {
                const extraPool = Object.values(DEMO_SLOT_PHOTOS);
                const nextUrl = extraPool[photoMedias.length % extraPool.length];
                const nextIndex = photoMedias.length + 1;
                const newItem = {
                  id: `med-${selectedProp.id}-${Date.now()}`,
                  tipo: 'FOTO',
                  nome: `Foto ${nextIndex}`,
                  url: nextUrl,
                  is_highlight: false,
                  ordem: allMedias.length + 1,
                };
                updateEditingProperty(selectedProp.id, {
                  medias: [...allMedias, newItem],
                });
                showToast(`Foto ${nextIndex} adicionada ao anúncio!`);
              };

              const handleToggleVideoMedia = () => {
                if (videoMedia) {
                  updateEditingProperty(selectedProp.id, {
                    hasVideo: false,
                    medias: allMedias.filter(m => m.tipo !== 'VIDEO'),
                  });
                  showToast('Vídeo Tour removido do anúncio');
                } else {
                  const newVid = {
                    id: `med-vid-${selectedProp.id}-${Date.now()}`,
                    tipo: 'VIDEO',
                    nome: `Tour ${selectedProp.shortName}.mp4`,
                    url: selectedProp.image,
                    is_highlight: false,
                    ordem: allMedias.length + 1,
                    duracao_segundos: 40,
                  };
                  updateEditingProperty(selectedProp.id, {
                    hasVideo: true,
                    medias: [...allMedias, newVid],
                  });
                  showToast('Vídeo Tour anexado ao anúncio!');
                }
              };

              return (
                <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-3">
                  {/* Cabeçalho da Galeria com Contagem Real */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-[#1B4F55]">
                        Mídias do Anúncio ({photoMedias.length} foto{photoMedias.length === 1 ? '' : 's'}
                        {videoMedia ? ' • 1 vídeo' : ''})
                      </h3>
                      <p className="text-[10px] text-[#666666]">
                        Toque em &ldquo;Capa&rdquo; para destacar ou adicione novas fotos
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddPhotoMedia}
                      className="h-7 px-2.5 rounded-full bg-[#1B4F55] text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95 transition"
                    >
                      <Camera className="w-3 h-3 text-[#4DB6AC]" /> + Foto
                    </button>
                  </div>

                  {/* Grade Completa de Todas as Fotos do Anúncio */}
                  <div className="grid grid-cols-2 gap-2">
                    {photoMedias.map((media, idx) => (
                      <div
                        key={media.id}
                        className={`rounded-[12px] overflow-hidden border transition bg-[#F4F6F7] flex flex-col ${
                          media.is_highlight
                            ? 'border-[#1B4F55] ring-1 ring-[#1B4F55]/30'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="relative h-24 w-full bg-gray-200">
                          <img
                            src={media.url}
                            alt={media.nome || `Foto ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {/* Badge de Capa ou Botão Definir Capa */}
                          {media.is_highlight ? (
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#1B4F55] text-[#4DB6AC] text-[9px] font-bold flex items-center gap-0.5 shadow-xs">
                              <Star className="w-2.5 h-2.5 fill-[#4DB6AC]" /> Capa
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetHighlightMedia(media.id)}
                              className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 hover:bg-[#C8EAEB] text-[#1B4F55] text-[9px] font-bold shadow-xs transition"
                            >
                              Definir capa
                            </button>
                          )}

                          {/* Botão Excluir Mídia */}
                          <button
                            type="button"
                            onClick={() => handleRemoveMediaItem(media.id)}
                            title="Remover mídia"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 hover:bg-[#F86C6B] text-[#F86C6B] hover:text-white flex items-center justify-center shadow-xs transition"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="px-2 py-1.5 bg-white flex items-center justify-between gap-1">
                          <span className="text-[10px] font-semibold text-[#3D3D3D] truncate">
                            {media.nome || `Foto ${idx + 1}`}
                          </span>
                          <span className="text-[9px] text-[#666666] shrink-0">#{idx + 1}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Vídeo Tour Recomendado (Item VIDEO da galeria) */}
                  <div className="pt-1 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={handleToggleVideoMedia}
                      className={`w-full p-2.5 rounded-[12px] border transition flex items-center justify-between text-left ${
                        videoMedia
                          ? 'bg-[#1B4F55] border-[#1B4F55] text-white'
                          : 'bg-[#C8EAEB]/35 border-[#4DB6AC] text-[#1B4F55]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                            videoMedia
                              ? 'bg-[#4DB6AC] text-[#1B4F55]'
                              : 'bg-[#1B4F55] text-white'
                          }`}
                        >
                          <Video className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {videoMedia ? `${videoMedia.nome} ✓` : 'Adicionar Vídeo Tour'}
                          </div>
                          <p
                            className={`text-[10px] truncate ${
                              videoMedia ? 'text-[#C8EAEB]' : 'text-[#666666]'
                            }`}
                          >
                            {videoMedia
                              ? `${videoMedia.duracao_segundos || 40}s • Toque para remover vídeo`
                              : 'Destaque na galeria do anúncio'}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[9px] font-bold shrink-0">
                        {videoMedia ? 'Ativo' : 'Recomendado'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* ============================================================ */}
            {/* SEÇÃO 5: COMODIDADES & REGRAS (/properties/{id}/ & /listings/) */}
            {/* ============================================================ */}
            {editSection === 'features' && (() => {
              const activeFeaturesCount = FEATURES_LIST.filter(f => Boolean(propFeatures[f.key])).length;

              return (
                <div className="bg-white p-3.5 rounded-[16px] shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-[#1B4F55]">Comodidades e Regras</h3>
                      <p className="text-[10px] text-[#666666]">
                        Diferenciais estruturais e observações do anúncio
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#C8EAEB]/70 text-[#1B4F55] text-[10px] font-bold">
                      {activeFeaturesCount} ativa{activeFeaturesCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Comodidades (features) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                      Comodidades (features)
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FEATURES_LIST.map(feat => {
                        const active = Boolean(propFeatures[feat.key]);
                        return (
                          <button
                            key={feat.key}
                            type="button"
                            onClick={() =>
                              updateEditingProperty(selectedProp.id, {
                                features: { ...propFeatures, [feat.key]: !active },
                              })
                            }
                            className={`h-8 px-2.5 rounded-[8px] text-[11px] font-semibold border flex items-center justify-between transition ${
                              active
                                ? 'bg-[#C8EAEB]/60 border-[#1B4F55] text-[#1B4F55]'
                                : 'bg-white border-gray-200 text-[#666666]'
                            }`}
                          >
                            <span className="truncate">{feat.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1B4F55] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Informações relevantes (extra_info) */}
                  <div className="pt-1 border-t border-gray-100">
                    <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                      Informações relevantes (extra_info)
                    </label>
                    <textarea
                      rows={4}
                      value={selectedProp.extra_info || ''}
                      onChange={e =>
                        updateEditingProperty(selectedProp.id, { extra_info: e.target.value })
                      }
                      placeholder="Informe regras de convivência, condições para pets, medidores individuais..."
                      className="w-full p-2 text-xs rounded-[8px] border border-[#1B4F55] leading-relaxed focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => showToast('Comodidades e regras atualizadas!')}
                    className="w-full h-9 rounded-full bg-[#1B4F55] text-white text-xs font-bold shadow-xs hover:bg-[#2B5B60] transition"
                  >
                    Salvar comodidades
                  </button>
                </div>
              );
            })()}

            {/* Botão de Exclusão Seguro (Abaixo de Salvar Alterações) */}
            <div className="pt-1.5 pb-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmProp(selectedProp)}
                className="w-full h-9 rounded-full bg-white border border-[#F86C6B]/45 text-[#F86C6B] hover:bg-[#F86C6B] hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir imóvel
              </button>
            </div>
          </div>
        </div>
      );
    }

    const toggleBulkSelection = (id) => {
      setSelectedBulkIds(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    };

    const cycleSort = () => {
      setPropSort(prev => (prev === 'views' ? 'price' : prev === 'price' ? 'leads' : 'views'));
    };

    const sortLabel =
      propSort === 'views' ? 'Mais vistos' : propSort === 'price' ? 'Maior valor' : 'Mais contatos';

    return (
      <div className="flex flex-col h-full bg-[#F4F6F7]">
        {/* Header */}
        <div className="bg-[#1B4F55] pt-11 pb-4 px-4 rounded-b-[22px] shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base font-bold text-white">
                {isMulti ? 'Meus Imóveis' : 'Meu Imóvel'}
              </h1>
              <p className="text-[11px] text-[#C8EAEB]">
                {properties.length} {properties.length === 1 ? 'unidade cadastrada' : 'unidades no portfólio'}
              </p>
            </div>

            {isMulti && (
              <button
                type="button"
                onClick={() => {
                  setBulkMode(prev => !prev);
                  setSelectedBulkIds([]);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  bulkMode
                    ? 'bg-[#4DB6AC] text-[#1B4F55]'
                    : 'bg-white/12 text-white hover:bg-white/20'
                }`}
              >
                {bulkMode ? 'Concluir' : 'Selecionar'}
              </button>
            )}
          </div>

          {/* Busca + Ordenação (quando N > 1) */}
          {isMulti && (
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#C8EAEB] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={propSearch}
                  onChange={e => setPropSearch(e.target.value)}
                  placeholder="Buscar por título ou bairro..."
                  className="w-full h-8 pl-8 pr-3 rounded-full bg-white/12 border border-white/15 text-xs text-white placeholder-[#C8EAEB]/75 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={cycleSort}
                className="h-8 px-2.5 rounded-full bg-white/12 border border-white/15 text-white text-[10px] font-semibold flex items-center gap-1 shrink-0"
              >
                <ArrowUpDown className="w-3 h-3 text-[#4DB6AC]" /> {sortLabel}
              </button>
            </div>
          )}
        </div>

        {/* Barra de Ações em Lote */}
        {bulkMode && (
          <div className="mx-4 mt-2.5 p-2.5 rounded-[12px] bg-[#1B4F55] text-white flex items-center justify-between gap-2 shadow-xs">
            <span className="text-[11px] font-bold">
              {selectedBulkIds.length} selecionado(s)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyBulkStatus('Ativo')}
                className="px-2.5 py-1 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[10px] font-bold"
              >
                Ativar
              </button>
              <button
                type="button"
                onClick={() => applyBulkStatus('Pausado')}
                className="px-2.5 py-1 rounded-full bg-white/15 text-white text-[10px] font-bold"
              >
                Pausar
              </button>
            </div>
          </div>
        )}

        {/* Pílulas de Status (quando N > 1) */}
        {isMulti && (
          <div className="px-4 pt-2.5 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar">
            {['Todos', 'Ativos', 'Pausados', 'Alugados'].map(status => (
              <button
                key={status}
                type="button"
                onClick={() => setPropFilter(status)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
                  propFilter === status
                    ? 'bg-[#1B4F55] text-white'
                    : 'bg-white text-[#666666] border border-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        {/* Lista de Imóveis */}
        <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-24 space-y-2.5">
          {filteredProperties.map(prop => {
            const isChecked = selectedBulkIds.includes(prop.id);
            return (
              <div
                key={prop.id}
                onClick={() => {
                  if (bulkMode) {
                    toggleBulkSelection(prop.id);
                  } else {
                    setSelectedPropertyId(prop.id);
                    setEditSection('listing');
                  }
                }}
                className={`bg-white p-3 rounded-[16px] shadow-[0_2px_10px_rgba(27,79,85,0.06)] flex items-center gap-3 cursor-pointer active:scale-[0.99] transition border ${
                  isChecked ? 'border-[#1B4F55]' : 'border-transparent'
                }`}
              >
                {bulkMode && (
                  <div className="text-[#1B4F55]">
                    {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  </div>
                )}

                <img
                  src={prop.image}
                  alt={prop.title}
                  className="w-16 h-16 rounded-[12px] object-cover shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        prop.status === 'Ativo'
                          ? 'bg-[#C8EAEB] text-[#1B4F55]'
                          : prop.status === 'Alugado'
                          ? 'bg-[#1B4F55] text-white'
                          : 'bg-gray-100 text-[#666666]'
                      }`}
                    >
                      {prop.status}
                    </span>
                    <button
                      type="button"
                      onClick={e => togglePropertyStatus(prop.id, e)}
                      className="text-[10px] font-bold text-[#1B4F55] underline"
                    >
                      {prop.status === 'Ativo' ? 'Pausar' : prop.status === 'Pausado' ? 'Ativar' : ''}
                    </button>
                  </div>

                  <div className="text-xs font-bold text-[#3D3D3D] truncate mt-1">{prop.title}</div>
                  <div className="text-xs font-bold text-[#1B4F55]">
                    R$ {prop.price.toLocaleString('pt-BR')}
                    <span className="text-[10px] font-normal text-[#666666]">/mês</span>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] text-[#666666] mt-1">
                    <span className="flex items-center gap-0.5">
                      <Eye className="w-3 h-3 text-[#4DB6AC]" /> {prop.views}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <MessageSquare className="w-3 h-3 text-[#4DB6AC]" /> {prop.leads}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-[#4DB6AC] text-[#4DB6AC]" /> {prop.rating}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 3. WIZARD + ANUNCIAR (6 ETAPAS COMPACTAS + REGRA DE FOTOS POR CÔMODO)
  // ==========================================================================
  const renderWizardTab = () => {
    const stepTitles = [
      'Tipo e Endereço',
      'Medidas e Cômodos',
      'Comodidades e Regras',
      'Fotos Obrigatórias e Vídeo',
      'Título e Descrição',
      'Valores e Garantia'
    ];

    if (wizardStep === 7) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-white px-6 text-center">
          <div className="mb-4">
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
              <circle cx="36" cy="36" r="11" stroke="#1B4F55" strokeWidth="2.5" />
              <line x1="36" y1="8" x2="36" y2="17" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="36" y1="55" x2="36" y2="64" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="8" y1="36" x2="17" y2="36" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="55" y1="36" x2="64" y2="36" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="16.2" y1="16.2" x2="22.5" y2="22.5" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="49.5" y1="49.5" x2="55.8" y2="55.8" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="55.8" y1="16.2" x2="49.5" y2="22.5" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="22.5" y1="49.5" x2="16.2" y2="55.8" stroke="#1B4F55" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="text-[26px] font-bold text-[#3D3D3D] mb-1">Sucesso!</h2>
          <p className="text-xs text-[#666666] mb-6">Anúncio publicado com sucesso!</p>
          <button
            onClick={() => {
              setWizardStep(1);
              setScenario('multi');
              setActiveTab('properties');
              setPropFilter('Todos');
            }}
            className="w-full py-3 rounded-full bg-[#1B4F55] text-white text-xs font-bold shadow-md hover:bg-[#2B5B60] transition"
          >
            Ver nos meus imóveis
          </button>
        </div>
      );
    }

    const totalMonthlyEstimate =
      (Number(newProp.aluguel) || 0) +
      (newProp.condominio_incluido ? 0 : Number(newProp.condominio_valor) || 0) +
      (newProp.iptu_incluido ? 0 : Number(newProp.iptu_valor) || 0);

    return (
      <div className="flex flex-col h-full bg-white">
        {/* Header Compacto com Barra Segmentada de 6 Passos */}
        <div className="bg-[#1B4F55] pt-10 pb-3 px-4">
          <div className="flex items-center justify-between text-white mb-1.5">
            <div>
              <h1 className="text-xs font-bold leading-tight">{stepTitles[wizardStep - 1]}</h1>
              <span className="text-[10px] text-[#C8EAEB]">Novo Anúncio</span>
            </div>
            <span className="text-[11px] font-bold text-[#4DB6AC] bg-white/10 px-2.5 py-0.5 rounded-full">
              Passo {wizardStep} de 6
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1 mt-1.5">
            {[1, 2, 3, 4, 5, 6].map(step => (
              <div
                key={step}
                className={`h-1 rounded-full transition-all duration-300 ${
                  step <= wizardStep ? 'bg-[#4DB6AC]' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Corpo do Passo Atual (Campos Estreitos / Compactos) */}
        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24 space-y-2.5">
          {/* ============================================================== */}
          {/* PASSO 1: TIPO E ENDEREÇO (Property) */}
          {/* ============================================================== */}
          {wizardStep === 1 && (
            <>
              {/* Atalho Discreto de Duplicação */}
              <div className="px-2.5 py-2 rounded-[12px] bg-[#C8EAEB]/35 border border-[#4DB6AC]/40 flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-[#1B4F55] shrink-0" />
                <select
                  onChange={e => e.target.value && handleDuplicateFromExisting(e.target.value)}
                  defaultValue=""
                  className="w-full bg-transparent text-[11px] font-semibold text-[#1B4F55] focus:outline-none truncate"
                >
                  <option value="" disabled>
                    Duplicar dados de imóvel já cadastrado...
                  </option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} (R$ {p.price}/mês)
                    </option>
                  ))}
                </select>
              </div>

              {/* Chips Compactos de Tipo */}
              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">Tipo de imóvel</label>
                <div className="flex flex-wrap gap-1.5">
                  {['Apartamento', 'Casa', 'Kitnet', 'Condomínio', 'Outro'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewProp({ ...newProp, tipo: t })}
                      className={`h-7 px-3 rounded-full text-[11px] font-semibold border transition ${
                        newProp.tipo === t
                          ? 'bg-[#1B4F55] text-white border-[#1B4F55]'
                          : 'bg-white text-[#3D3D3D] border-[#1B4F55]/60'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Linha 1: CEP + UF */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">CEP</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={newProp.cep}
                      onChange={e => setNewProp({ ...newProp, cep: e.target.value })}
                      placeholder="00000-000"
                      className="w-full h-9 px-2.5 pr-14 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setNewProp({
                          ...newProp,
                          cidade: 'Floriano',
                          estado: 'PI',
                          bairro: 'Centro',
                          logradouro: 'Av. Eurípedes de Aguiar',
                        });
                        showToast('Endereço preenchido via CEP!');
                      }}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#C8EAEB] text-[#1B4F55] text-[10px] font-bold"
                    >
                      Buscar
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">UF</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={newProp.estado}
                    onChange={e => setNewProp({ ...newProp, estado: e.target.value.toUpperCase() })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] uppercase focus:outline-none"
                  />
                </div>
              </div>

              {/* Linha 2: Cidade + Bairro */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Cidade</label>
                  <input
                    type="text"
                    value={newProp.cidade}
                    onChange={e => setNewProp({ ...newProp, cidade: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Bairro</label>
                  <input
                    type="text"
                    value={newProp.bairro}
                    onChange={e => setNewProp({ ...newProp, bairro: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
              </div>

              {/* Linha 3: Logradouro + Número */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Logradouro</label>
                  <input
                    type="text"
                    value={newProp.logradouro}
                    onChange={e => setNewProp({ ...newProp, logradouro: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Número</label>
                  <input
                    type="text"
                    value={newProp.numero}
                    onChange={e => setNewProp({ ...newProp, numero: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
              </div>

              {/* Linha 4: Complemento + Referência */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Complemento</label>
                  <input
                    type="text"
                    value={newProp.complemento}
                    onChange={e => setNewProp({ ...newProp, complemento: e.target.value })}
                    placeholder="Apto, Bloco..."
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Referência</label>
                  <input
                    type="text"
                    value={newProp.referencia}
                    onChange={e => setNewProp({ ...newProp, referencia: e.target.value })}
                    placeholder="Opcional"
                    className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* PASSO 2: MEDIDAS E CÔMODOS (Property.area_m2 & Property.rooms) */}
          {/* ============================================================== */}
          {wizardStep === 2 && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">Área total (m²)</label>
                  <input
                    type="number"
                    value={newProp.area_m2}
                    onChange={e => setNewProp({ ...newProp, area_m2: e.target.value })}
                    placeholder="Ex: 68"
                    className="w-full h-9 px-3 text-xs font-bold text-[#1B4F55] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
                <div className="pt-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] bg-[#C8EAEB]/60 text-[#1B4F55] text-[10px] font-bold">
                    <Camera className="w-3.5 h-3.5" /> {mandatoryPhotoSlots.length} fotos exigidas
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-[#3D3D3D]">Quantidade de cômodos</span>
                  <span className="text-[10px] text-[#666666]">1 foto mínima por unidade</span>
                </div>

                <div className="divide-y divide-gray-100 border border-gray-200 rounded-[12px] overflow-hidden bg-[#F4F6F7]/40">
                  {ROOM_TYPES_CONFIG.map(rt => {
                    const qty = newProp.rooms[rt.key] || 0;
                    return (
                      <div key={rt.key} className="flex items-center justify-between px-3 h-10 bg-white">
                        <span className="text-xs font-medium text-[#3D3D3D]">{rt.label}</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setNewProp(prev => ({
                                ...prev,
                                rooms: { ...prev.rooms, [rt.key]: Math.max(0, qty - 1) }
                              }))
                            }
                            className="w-6 h-6 rounded-full bg-[#C8EAEB] text-[#1B4F55] font-bold text-xs flex items-center justify-center active:scale-95"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-bold text-[#1B4F55]">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setNewProp(prev => ({
                                ...prev,
                                rooms: { ...prev.rooms, [rt.key]: Math.min(10, qty + 1) }
                              }))
                            }
                            className="w-6 h-6 rounded-full bg-[#1B4F55] text-white font-bold text-xs flex items-center justify-center active:scale-95"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-3 py-2 rounded-[10px] bg-[#F4F6F7] border border-gray-200 text-[10px] text-[#666666] leading-snug">
                Regra da plataforma: no Passo 4 você enviará <span className="font-bold text-[#1B4F55]">1 foto de capa</span> + <span className="font-bold text-[#1B4F55]">{mandatoryPhotoSlots.length - 1} foto(s)</span> correspondentes aos cômodos acima.
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* PASSO 3: COMODIDADES E REGRAS (features & extra_info) */}
          {/* ============================================================== */}
          {wizardStep === 3 && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1.5">
                  Comodidades do imóvel
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {FEATURES_LIST.map(feat => {
                    const active = Boolean(newProp.features[feat.key]);
                    return (
                      <button
                        key={feat.key}
                        type="button"
                        onClick={() =>
                          setNewProp(prev => ({
                            ...prev,
                            features: { ...prev.features, [feat.key]: !active }
                          }))
                        }
                        className={`h-8 px-2.5 rounded-[8px] text-[11px] font-semibold border flex items-center justify-between transition ${
                          active
                            ? 'bg-[#C8EAEB]/60 border-[#1B4F55] text-[#1B4F55]'
                            : 'bg-white border-gray-200 text-[#666666]'
                        }`}
                      >
                        <span className="truncate">{feat.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#1B4F55] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                  Informações relevantes e regras (extra_info)
                </label>
                <textarea
                  rows={4}
                  value={newProp.extra_info}
                  onChange={e => setNewProp({ ...newProp, extra_info: e.target.value })}
                  placeholder="Informe regras de convivência, horário de silêncio, condições para pets, medidores individuais..."
                  className="w-full p-2.5 text-xs rounded-[10px] border border-[#1B4F55] text-[#3D3D3D] leading-relaxed focus:outline-none"
                />
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* PASSO 4: FOTOS OBRIGATÓRIAS POR CÔMODO + VÍDEO (Media) */}
          {/* ============================================================== */}
          {wizardStep === 4 && (
            <>
              {/* Status Bar Discreta da Regra de Fotos */}
              <div className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-[#F4F6F7] border border-gray-200">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      missingPhotosCount === 0 ? 'bg-[#4DB6AC]' : 'bg-[#F86C6B]'
                    }`}
                  />
                  <span className="text-[11px] font-bold text-[#3D3D3D]">
                    {uploadedMandatoryCount} de {mandatoryPhotoSlots.length} fotos obrigatórias
                  </span>
                </div>
                {missingPhotosCount > 0 && (
                  <button
                    type="button"
                    onClick={handleFillAllMandatoryPhotos}
                    className="text-[10px] font-bold text-[#1B4F55] underline hover:text-[#4DB6AC]"
                  >
                    Preencher demo
                  </button>
                )}
              </div>

              {/* Lista Compacta de Slots Obrigatórios (Capa + Cada Unidade de Cômodo) */}
              <div className="space-y-1.5">
                {mandatoryPhotoSlots.map(slot => {
                  const uploadedUrl = newProp.photos[slot.id];
                  return (
                    <div
                      key={slot.id}
                      onClick={() => handleUploadSlotPhoto(slot)}
                      className={`h-12 px-2.5 rounded-[10px] flex items-center justify-between cursor-pointer transition ${
                        uploadedUrl
                          ? 'bg-white border border-[#4DB6AC] shadow-2xs'
                          : 'bg-[#F4F6F7]/70 border border-dashed border-[#4DB6AC]/80 hover:bg-[#C8EAEB]/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {uploadedUrl ? (
                          <div className="relative w-8 h-8 rounded-[6px] overflow-hidden shrink-0">
                            <img src={uploadedUrl} alt={slot.label} className="w-full h-full object-cover" />
                            <span className="absolute bottom-0 right-0 bg-[#4DB6AC] text-[#1B4F55] rounded-tl p-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#C8EAEB]/65 text-[#1B4F55] flex items-center justify-center shrink-0">
                            <Camera className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#3D3D3D] truncate">{slot.label}</div>
                          <div className="text-[10px] text-[#666666] truncate">
                            {uploadedUrl ? 'Foto anexada • toque para trocar' : 'Obrigatória • toque para selecionar'}
                          </div>
                        </div>
                      </div>

                      {uploadedUrl ? (
                        <button
                          type="button"
                          onClick={e => handleRemoveSlotPhoto(slot.id, e)}
                          className="p-1.5 rounded-full text-[#F86C6B] hover:bg-red-50 shrink-0"
                          title="Remover foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-[#C8EAEB] text-[#1B4F55] text-[10px] font-bold shrink-0">
                          + Foto
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Vídeo Tour (Destaque Recomendado) + Fotos Extras (Discreto) */}
              <div className="pt-1.5 border-t border-gray-100 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewProp(prev => ({ ...prev, hasVideo: !prev.hasVideo }));
                    showToast(!newProp.hasVideo ? 'Vídeo Tour anexado!' : 'Vídeo removido');
                  }}
                  className={`w-full p-2.5 rounded-[12px] border transition flex items-center justify-between text-left ${
                    newProp.hasVideo
                      ? 'bg-[#1B4F55] border-[#1B4F55] text-white shadow-sm'
                      : 'bg-[#C8EAEB]/35 border-[#4DB6AC] text-[#1B4F55] shadow-2xs hover:bg-[#C8EAEB]/55'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                        newProp.hasVideo ? 'bg-[#4DB6AC] text-[#1B4F55]' : 'bg-[#1B4F55] text-white'
                      }`}
                    >
                      <Video className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold truncate">
                          {newProp.hasVideo ? 'Vídeo Tour Anexado ✓' : 'Adicionar Vídeo Tour'}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold shrink-0 ${
                            newProp.hasVideo
                              ? 'bg-[#4DB6AC] text-[#1B4F55]'
                              : 'bg-[#1B4F55] text-[#4DB6AC]'
                          }`}
                        >
                          Recomendado
                        </span>
                      </div>
                      <p
                        className={`text-[10px] truncate ${
                          newProp.hasVideo ? 'text-[#C8EAEB]' : 'text-[#666666]'
                        }`}
                      >
                        Anúncios com vídeo recebem até 2x mais contatos
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      newProp.hasVideo ? 'text-[#4DB6AC]' : 'text-[#1B4F55]'
                    }`}
                  />
                </button>

                {/* Botão Discreto para Fotos Opcionais Extras */}
                <button
                  type="button"
                  onClick={() => {
                    setNewProp(prev => ({
                      ...prev,
                      extraPhotos: [...prev.extraPhotos, DEMO_SLOT_PHOTOS.extra]
                    }));
                    showToast('Foto adicional anexada!');
                  }}
                  className="w-full h-9 px-3 rounded-[10px] border border-dashed border-gray-300 bg-[#F4F6F7]/50 text-[#666666] hover:border-[#4DB6AC] hover:text-[#1B4F55] text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Camera className="w-3.5 h-3.5 text-[#4DB6AC]" />
                  <span>
                    Adicionar mais fotos opcionais{' '}
                    {newProp.extraPhotos.length > 0 ? `(${newProp.extraPhotos.length})` : ''}
                  </span>
                </button>
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* PASSO 5: TÍTULO E DESCRIÇÃO (Listing.titulo & Listing.descricao) */}
          {/* ============================================================== */}
          {wizardStep === 5 && (
            <>
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <label className="text-[11px] font-semibold text-[#3D3D3D]">Título do anúncio</label>
                  <button
                    type="button"
                    onClick={() => {
                      const suggested = `${newProp.tipo} ${
                        newProp.rooms.quartos > 0 ? `${newProp.rooms.quartos} Quartos ` : ''
                      }– ${newProp.bairro || 'Centro'}`;
                      setNewProp(prev => ({ ...prev, titulo: suggested }));
                      showToast('Título sugerido aplicado!');
                    }}
                    className="text-[10px] font-bold text-[#1B4F55] flex items-center gap-1 hover:text-[#4DB6AC]"
                  >
                    <MagicWand className="w-3 h-3 text-[#4DB6AC]" /> Gerar sugestão
                  </button>
                </div>
                <input
                  type="text"
                  value={newProp.titulo}
                  onChange={e => setNewProp({ ...newProp, titulo: e.target.value })}
                  placeholder={`Ex: ${newProp.tipo} ${newProp.rooms.quartos} Quartos – ${newProp.bairro}`}
                  className="w-full h-9 px-2.5 text-xs font-semibold text-[#3D3D3D] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                  Descrição detalhada do anúncio
                </label>
                <textarea
                  rows={5}
                  value={newProp.descricao}
                  onChange={e => setNewProp({ ...newProp, descricao: e.target.value })}
                  placeholder="Destaque localização, iluminação natural, proximidade com comércios e diferenciais..."
                  className="w-full p-2.5 text-xs text-[#3D3D3D] rounded-[10px] border border-[#1B4F55] leading-relaxed focus:outline-none"
                />
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* PASSO 6: VALORES E GARANTIA (Listing financeiro + garantia) */}
          {/* ============================================================== */}
          {wizardStep === 6 && (
            <>
              {/* Aluguel + Checkbox Negociável na frente (desmarcado por padrão) */}
              <div className="grid grid-cols-5 gap-2 items-end">
                <div className="col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Aluguel mensal (R$)
                  </label>
                  <input
                    type="number"
                    value={newProp.aluguel}
                    onChange={e => setNewProp({ ...newProp, aluguel: e.target.value })}
                    className="w-full h-9 px-2.5 text-xs font-bold text-[#1B4F55] rounded-[8px] border border-[#1B4F55] focus:outline-none"
                  />
                </div>
                <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#F4F6F7] flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProp.negociavel}
                    onChange={e => setNewProp({ ...newProp, negociavel: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#3D3D3D]">Negociável</span>
                </label>
              </div>

              {/* Condomínio + Checkbox Incluso (marcado por padrão) */}
              <div className="grid grid-cols-5 gap-2 items-end">
                <div className="col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    Condomínio (R$)
                  </label>
                  <input
                    type="number"
                    disabled={newProp.condominio_incluido}
                    value={newProp.condominio_incluido ? '' : newProp.condominio_valor}
                    placeholder={newProp.condominio_incluido ? 'Incluso no aluguel' : '0,00'}
                    onChange={e => setNewProp({ ...newProp, condominio_valor: e.target.value })}
                    className={`w-full h-9 px-2.5 text-xs rounded-[8px] border focus:outline-none ${
                      newProp.condominio_incluido
                        ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white border-[#1B4F55] text-[#3D3D3D]'
                    }`}
                  />
                </div>
                <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#C8EAEB]/35 flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProp.condominio_incluido}
                    onChange={e =>
                      setNewProp({ ...newProp, condominio_incluido: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#1B4F55]">Incluso</span>
                </label>
              </div>

              {/* IPTU + Checkbox Incluso (marcado por padrão) */}
              <div className="grid grid-cols-5 gap-2 items-end">
                <div className="col-span-3">
                  <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                    IPTU mensal (R$)
                  </label>
                  <input
                    type="number"
                    disabled={newProp.iptu_incluido}
                    value={newProp.iptu_incluido ? '' : newProp.iptu_valor}
                    placeholder={newProp.iptu_incluido ? 'Incluso no aluguel' : '0,00'}
                    onChange={e => setNewProp({ ...newProp, iptu_valor: e.target.value })}
                    className={`w-full h-9 px-2.5 text-xs rounded-[8px] border focus:outline-none ${
                      newProp.iptu_incluido
                        ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white border-[#1B4F55] text-[#3D3D3D]'
                    }`}
                  />
                </div>
                <label className="col-span-2 h-9 px-2.5 rounded-[8px] border border-[#1B4F55]/40 bg-[#C8EAEB]/35 flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProp.iptu_incluido}
                    onChange={e => setNewProp({ ...newProp, iptu_incluido: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#1B4F55] rounded cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#1B4F55]">Incluso</span>
                </label>
              </div>

              {/* Outras taxas */}
              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-0.5">
                  Outras taxas (outras_taxas)
                </label>
                <input
                  type="text"
                  value={newProp.outras_taxas}
                  onChange={e => setNewProp({ ...newProp, outras_taxas: e.target.value })}
                  placeholder="Ex: Seguro incêndio R$ 35/mês"
                  className="w-full h-9 px-2.5 text-xs rounded-[8px] border border-[#1B4F55] focus:outline-none"
                />
              </div>

              {/* Garantia Locatícia (Sem garantia marcado como padrão) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#3D3D3D] mb-1">
                  Garantia exigida
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {GARANTIA_OPTIONS.map(opt => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setNewProp({ ...newProp, garantia: opt.key })}
                      className={`h-8 px-2.5 rounded-[8px] text-[11px] font-semibold border transition ${
                        newProp.garantia === opt.key
                          ? 'bg-[#1B4F55] text-white border-[#1B4F55]'
                          : 'bg-white text-[#666666] border-gray-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resumo de Transparência */}
              <div className="p-2.5 rounded-[12px] bg-[#1B4F55] text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#C8EAEB] block">Total mensal estimado</span>
                  <span className="text-sm font-bold text-white">
                    R$ {totalMonthlyEstimate.toLocaleString('pt-BR')}/mês
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePublishProperty(true)}
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-bold text-[#C8EAEB]"
                >
                  Salvar rascunho
                </button>
              </div>
            </>
          )}

          {/* Barra de Navegação do Wizard */}
          <div className="flex gap-2 pt-2">
            {wizardStep > 1 ? (
              <button
                type="button"
                onClick={() => setWizardStep(prev => Math.max(1, prev - 1))}
                className="flex-1 h-9 rounded-full bg-[#C8EAEB] text-[#3D3D3D] text-xs font-bold"
              >
                &lt;&lt; Voltar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="flex-1 h-9 rounded-full bg-[#F86C6B]/15 text-[#F86C6B] text-xs font-bold"
              >
                Cancelar
              </button>
            )}

            {wizardStep < 6 ? (
              <button
                type="button"
                onClick={() => {
                  if (wizardStep === 4 && missingPhotosCount > 0) {
                    showToast(`Envie as ${missingPhotosCount} foto(s) obrigatória(s) restante(s).`);
                    return;
                  }
                  setWizardStep(prev => Math.min(6, prev + 1));
                }}
                className={`flex-1 h-9 rounded-full text-xs font-bold transition ${
                  wizardStep === 4 && missingPhotosCount > 0
                    ? 'bg-gray-200 text-gray-500'
                    : 'bg-[#1B4F55] text-white shadow-xs hover:bg-[#2B5B60]'
                }`}
              >
                Próximo &gt;&gt;
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handlePublishProperty(false)}
                className="flex-1 h-9 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-xs font-bold shadow-xs"
              >
                Publicar anúncio
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 4. ABA INTERESSADOS (CENTRAL UNIFICADA DE LEADS E CHAT)
  // ==========================================================================
  const renderLeadsTab = () => {
    const selectedLead = leads.find(l => l.id === selectedLeadId);

    if (selectedLead) {
      return (
        <div className="flex flex-col h-full bg-[#F4F6F7]">
          <div className="bg-[#1B4F55] pt-11 pb-3 px-4 flex items-center justify-between text-white">
            <button
              type="button"
              onClick={() => setSelectedLeadId(null)}
              className="px-3 py-1 rounded-full bg-[#C8EAEB] text-[#3D3D3D] text-xs font-bold"
            >
              &lt;&lt; Voltar
            </button>
            <div className="text-right min-w-0 pl-2">
              <div className="text-xs font-bold truncate">{selectedLead.name}</div>
              <div className="text-[10px] text-[#4DB6AC] truncate">{selectedLead.propertyTitle}</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-3 pb-36 space-y-2.5">
            {selectedLead.messages.map(m => (
              <div
                key={m.id}
                className={`flex flex-col max-w-[82%] ${
                  m.sender === 'owner' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-[16px] text-xs leading-relaxed ${
                    m.sender === 'owner'
                      ? 'bg-[#1B4F55] text-white rounded-br-xs'
                      : 'bg-white text-[#3D3D3D] shadow-2xs rounded-bl-xs'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[9px] text-[#666666] mt-0.5 px-1">{m.time}</span>
              </div>
            ))}
          </div>

          <div className="absolute bottom-20 inset-x-0 bg-white border-t border-gray-200 px-3 py-2 flex items-center gap-2 z-10">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendChatMessage(selectedLead.id)}
              placeholder="Responder interessado..."
              className="flex-1 h-9 px-3.5 text-xs rounded-full border border-[#1B4F55] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleSendChatMessage(selectedLead.id)}
              className="w-9 h-9 rounded-full bg-[#1B4F55] text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full bg-[#F4F6F7]">
        <div className="bg-[#1B4F55] pt-11 pb-4 px-4 rounded-b-[22px] shadow-sm">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-bold text-white">Interessados</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[11px] font-bold">
              {unreadLeadsCount} não lidos
            </span>
          </div>
          <p className="text-[11px] text-[#C8EAEB] mt-0.5">Central unificada de WhatsApp, Chat e E-mail</p>
        </div>

        {/* Filtro por Imóvel (Quando N > 1, estilo Mercado Livre Perguntas por Anúncio) */}
        {isMulti && (
          <div className="px-4 pt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setLeadPropFilter('ALL')}
              className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition ${
                leadPropFilter === 'ALL'
                  ? 'bg-[#4DB6AC] text-[#1B4F55]'
                  : 'bg-[#C8EAEB]/50 text-[#1B4F55]'
              }`}
            >
              Todos os imóveis
            </button>
            {properties.map(p => (
              <button
                key={p.id}
                onClick={() => setLeadPropFilter(p.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap transition ${
                  leadPropFilter === p.id
                    ? 'bg-[#4DB6AC] text-[#1B4F55] font-bold'
                    : 'bg-white text-[#666666] border border-gray-200'
                }`}
              >
                {p.shortName}
              </button>
            ))}
          </div>
        )}

        {/* Pílulas de Canal */}
        <div className="px-4 pt-2.5 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar">
          {['Todos', 'Não lidos', 'WhatsApp', 'Chat Interno', 'E-mail'].map(f => (
            <button
              key={f}
              onClick={() => setLeadChannelFilter(f)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
                leadChannelFilter === f
                  ? 'bg-[#1B4F55] text-white'
                  : 'bg-white text-[#666666] border border-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 pt-2 pb-24 space-y-2.5">
          {filteredLeads.length === 0 ? (
            <div className="text-center py-10 text-xs text-[#666666]">
              Nenhum contato encontrado para este filtro.
            </div>
          ) : (
            filteredLeads.map(lead => (
              <div
                key={lead.id}
                onClick={() => {
                  setSelectedLeadId(lead.id);
                  setAllLeads(prev => prev.map(l => (l.id === lead.id ? { ...l, unread: false } : l)));
                }}
                className="bg-white p-3.5 rounded-[16px] shadow-[0_2px_10px_rgba(27,79,85,0.06)] flex items-start gap-3 cursor-pointer active:scale-[0.99] transition"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-[#C8EAEB] text-[#1B4F55] font-bold text-xs flex items-center justify-center">
                    {lead.initials}
                  </div>
                  {lead.unread && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#4DB6AC] border-2 border-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#3D3D3D] truncate">{lead.name}</span>
                    <span className="text-[10px] text-[#666666] shrink-0">{lead.time}</span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    {lead.channel === 'whatsapp' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#25D366]/15 text-[#179B48] text-[9px] font-bold flex items-center gap-1">
                        <Phone className="w-2.5 h-2.5" /> WhatsApp
                      </span>
                    )}
                    {lead.channel === 'chat' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#1B4F55]/10 text-[#1B4F55] text-[9px] font-bold flex items-center gap-1">
                        <MessageSquare className="w-2.5 h-2.5" /> Chat Interno
                      </span>
                    )}
                    {lead.channel === 'email' && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-[#666666] text-[9px] font-bold flex items-center gap-1">
                        <Mail className="w-2.5 h-2.5" /> E-mail
                      </span>
                    )}
                    <span className="text-[10px] text-[#666666] truncate">{lead.propertyTitle}</span>
                  </div>

                  <p className={`text-xs mt-1.5 line-clamp-2 ${lead.unread ? 'font-semibold text-[#3D3D3D]' : 'text-[#666666]'}`}>
                    {lead.lastMessage}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 5. ABA REPUTAÇÃO & CONTA (HISTOGRAMA TELA 6 + FILTRO POR IMÓVEL)
  // ==========================================================================
  const renderReputationTab = () => {
    const visibleReviews =
      repPropFilter === 'ALL' ? reviews : reviews.filter(r => r.propertyId === repPropFilter);

    const histogram = [
      { stars: 5, pct: 76 },
      { stars: 4, pct: 48 },
      { stars: 3, pct: 22 },
      { stars: 2, pct: 12 },
      { stars: 1, pct: 5 },
      { stars: 0, pct: 0 },
    ];

    return (
      <div className="flex flex-col h-full bg-[#F4F6F7]">
        <div className="bg-[#1B4F55] pt-11 pb-5 px-4 rounded-b-[24px] shadow-sm text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#4DB6AC] text-[#1B4F55] font-bold text-base flex items-center justify-center">
                WS
              </div>
              <div>
                <h1 className="text-sm font-bold">Weslley Siqueira</h1>
                <p className="text-[11px] text-[#C8EAEB] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4DB6AC]" /> Proprietário Verificado ({properties.length} {properties.length === 1 ? 'imóvel' : 'imóveis'})
                </p>
              </div>
            </div>
            <button
              onClick={() => setScenario('intro')}
              className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
              title="Rever Intro Render"
            >
              <Play className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-4">
          {/* Filtro por Imóvel na Reputação (quando N > 1) */}
          {isMulti && (
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setRepPropFilter('ALL')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                  repPropFilter === 'ALL' ? 'bg-[#1B4F55] text-white' : 'bg-white text-[#666666] border border-gray-200'
                }`}
              >
                Reputação Geral
              </button>
              {properties.map(p => (
                <button
                  key={p.id}
                  onClick={() => setRepPropFilter(p.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                    repPropFilter === p.id ? 'bg-[#1B4F55] text-white' : 'bg-white text-[#666666] border border-gray-200'
                  }`}
                >
                  {p.shortName}
                </button>
              ))}
            </div>
          )}

          {/* Histograma Fiel à Tela 6 da Web */}
          <div className="bg-white p-4 rounded-[16px] shadow-[0_2px_10px_rgba(27,79,85,0.06)]">
            <div className="flex items-center gap-4 mb-3">
              <div className="text-4xl font-bold text-[#4DB6AC]">4.8</div>
              <div>
                <div className="flex text-[#4DB6AC] gap-0.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-[#4DB6AC]" />
                  ))}
                </div>
                <div className="text-[11px] text-[#666666] mt-0.5">
                  {repPropFilter === 'ALL' ? '2.352 avaliações no portfólio' : `${visibleReviews.length} avaliações nesta unidade`}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {histogram.map(row => (
                <div key={row.stars} className="flex items-center gap-2.5 text-[11px]">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B4F55] rounded-full"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right font-semibold text-[#666666]">{row.stars} ★</span>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs font-medium text-[#3D3D3D]">
              Perfeito para <span className="font-bold text-[#1B4F55]">89%</span> dos usuários.
            </div>
          </div>

          {/* Feed de Avaliações */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#3D3D3D]">Avaliações recentes dos inquilinos</h3>

            {visibleReviews.map(rev => (
              <div
                key={rev.id}
                className="bg-white p-3.5 rounded-[16px] shadow-[0_2px_10px_rgba(27,79,85,0.06)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#1B4F55] text-white text-[10px] font-bold flex items-center justify-center">
                      {rev.author.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3D3D3D]">{rev.author}</div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex text-[#4DB6AC]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3 h-3 fill-[#4DB6AC]" />
                          ))}
                        </div>
                        <span className="text-[10px] text-[#666666]">• {rev.property}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#666666]">{rev.date}</span>
                </div>

                <p className="text-xs text-[#666666] leading-relaxed">{rev.comment}</p>

                {rev.reply ? (
                  <div className="p-2.5 rounded-[10px] bg-[#F4F6F7] border-l-2 border-[#4DB6AC] text-[11px] text-[#3D3D3D]">
                    <span className="font-bold text-[#1B4F55]">Sua resposta: </span>
                    {rev.reply}
                  </div>
                ) : replyingReviewId === rev.id ? (
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={replyInput}
                      onChange={e => setReplyInput(e.target.value)}
                      placeholder="Escreva sua resposta pública..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-full border border-[#1B4F55]"
                    />
                    <button
                      onClick={() => handleReplyReview(rev.id)}
                      className="px-3 py-1.5 rounded-full bg-[#1B4F55] text-white text-[11px] font-bold"
                    >
                      Enviar
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setReplyingReviewId(rev.id);
                      setReplyInput('');
                    }}
                    className="text-[11px] font-bold text-[#1B4F55] hover:underline"
                  >
                    Responder avaliação
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white p-3.5 rounded-[16px] shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#3D3D3D]">Conta de Repasse Automático</div>
              <div className="text-[11px] text-[#666666]">PIX Cadastrado • Banco do Brasil (Ag. 0094)</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#C8EAEB] text-[#1B4F55] text-[10px] font-bold">
              Ativo
            </span>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // MOLDURA EXTERNA DO PROTÓTIPO + SMARTPHONE (390x844px)
  // ==========================================================================
  return (
    <div
      className="min-h-screen w-full bg-[#E8EEF0] flex flex-col items-center justify-center sm:p-6 font-['Poppins',sans-serif] select-none"
      style={{ fontFamily: "'Poppins', 'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap');
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes logoReveal {
          0% { opacity: 0; transform: scale(0.92) translateX(-8px); }
          100% { opacity: 1; transform: scale(1) translateX(0); }
        }
        @keyframes orbitalPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.65; }
        }
        .animate-logo-reveal { animation: logoReveal 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-orbital-arcs { animation: orbitalPulse 2.4s ease-in-out infinite; }
      `}</style>

      {/* Barra de Controle do Protótipo (Acima da Moldura) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3 sm:mb-4 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-sm border border-[#1B4F55]/15">
        <span className="hidden md:flex text-[11px] font-bold text-[#1B4F55] px-2 items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-[#4DB6AC]" /> Simular:
        </span>

        <button
          onClick={() => {
            setScenario('wizard6');
            setWizardStep(1);
            setTenantPreviewProperty(null);
            setActiveTab('add');
          }}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
            scenario === 'wizard6'
              ? 'bg-[#1B4F55] text-white shadow-xs'
              : 'text-[#666666] hover:bg-gray-100'
          }`}
        >
          <Plus className="w-3 h-3 text-[#4DB6AC]" /> Fluxo + Anunciar (6 Etapas)
        </button>

        <button
          onClick={() => {
            setScenario('intro');
            setTenantPreviewProperty(null);
          }}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
            scenario === 'intro'
              ? 'bg-[#1B4F55] text-white shadow-xs'
              : 'text-[#666666] hover:bg-gray-100'
          }`}
        >
          <Play className="w-3 h-3 text-[#4DB6AC]" /> Intro Render
        </button>

        <button
          onClick={() => {
            setScenario('single');
            setGlobalScopeId('ALL');
            setSelectedPropertyId(null);
            setTenantPreviewProperty(null);
            setActiveTab('home');
          }}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
            scenario === 'single' && !tenantPreviewProperty
              ? 'bg-[#1B4F55] text-white shadow-xs'
              : 'text-[#666666] hover:bg-gray-100'
          }`}
        >
          <Home className="w-3 h-3" /> 1 Imóvel
        </button>

        <button
          onClick={() => {
            setScenario('multi');
            setGlobalScopeId('ALL');
            setSelectedPropertyId(null);
            setTenantPreviewProperty(null);
            setActiveTab('home');
          }}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
            scenario === 'multi' && !tenantPreviewProperty
              ? 'bg-[#1B4F55] text-white shadow-xs'
              : 'text-[#666666] hover:bg-gray-100'
          }`}
        >
          <Layers className="w-3 h-3" /> N Imóveis ({allProperties.length})
        </button>
      </div>

      {/* Container do Smartphone (390x844px) */}
      <div className="relative w-full h-[calc(100vh-56px)] sm:w-[390px] sm:h-[844px] bg-[#F4F6F7] sm:rounded-[42px] sm:border-[8px] sm:border-[#162629] sm:shadow-[0_25px_60px_-15px_rgba(27,79,85,0.35)] overflow-hidden flex flex-col">
        
        {/* Dynamic Island & Status Bar */}
        <div className="absolute top-0 inset-x-0 h-10 z-30 flex items-center justify-between px-6 pt-1 pointer-events-none">
          <span className="text-[11px] font-bold text-white drop-shadow-xs">20:19</span>
          <div className="hidden sm:block w-24 h-5 bg-black rounded-full shadow-inner" />
          <div className="flex items-center gap-1.5 text-white">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Toast Interno */}
        {toast && (
          <div className="absolute top-12 inset-x-4 z-50 bg-[#1B4F55] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg border border-[#4DB6AC] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4DB6AC] shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        )}

        {/* Área Principal de Telas */}
        <div className="flex-1 overflow-hidden">
          {scenario === 'intro'
            ? renderIntroScreen()
            : tenantPreviewProperty
            ? renderTenantPreview(tenantPreviewProperty)
            : activeTab === 'home'
            ? renderHomeTab()
            : activeTab === 'properties'
            ? renderPropertiesTab()
            : activeTab === 'add'
            ? renderWizardTab()
            : activeTab === 'leads'
            ? renderLeadsTab()
            : renderReputationTab()}
        </div>

        {/* Bottom Tab Bar Fixa (5 Itens: Reputação | Imóveis | Início no meio | Interessados | Anunciar) */}
        {scenario !== 'intro' && !tenantPreviewProperty && (
          <div className="absolute bottom-0 inset-x-0 bg-white border-t border-gray-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] px-2 pt-1.5 pb-4 sm:pb-5 z-20">
            <div className="grid grid-cols-5 items-end">
              <button
                onClick={() => {
                  setActiveTab('reputation');
                  setSelectedPropertyId(null);
                  setSelectedLeadId(null);
                }}
                className={`flex flex-col items-center gap-0.5 py-1 transition ${
                  activeTab === 'reputation' ? 'text-[#1B4F55]' : 'text-[#666666]'
                }`}
              >
                <Star className={`w-5 h-5 ${activeTab === 'reputation' ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[10px] font-semibold">Reputação</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('properties');
                  setSelectedPropertyId(null);
                  setSelectedLeadId(null);
                }}
                className={`flex flex-col items-center gap-0.5 py-1 transition ${
                  activeTab === 'properties' ? 'text-[#1B4F55]' : 'text-[#666666]'
                }`}
              >
                <Building2 className={`w-5 h-5 ${activeTab === 'properties' ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[10px] font-semibold">
                  {isMulti ? 'Imóveis' : 'Meu Imóvel'}
                </span>
              </button>

              {/* Botão Central Início */}
              <div className="flex flex-col items-center -mt-6">
                <button
                  onClick={() => {
                    setActiveTab('home');
                    setSelectedPropertyId(null);
                    setSelectedLeadId(null);
                  }}
                  className={`w-13 h-13 p-3.5 rounded-full shadow-[0_6px_16px_rgba(27,79,85,0.3)] active:scale-95 transition flex items-center justify-center border-4 border-white ${
                    activeTab === 'home'
                      ? 'bg-[#1B4F55] text-[#4DB6AC]'
                      : 'bg-[#4DB6AC] text-[#1B4F55]'
                  }`}
                  title="Início"
                >
                  <BarChart3 className="w-6 h-6 stroke-[2.5]" />
                </button>
                <span
                  className={`text-[10px] mt-0.5 ${
                    activeTab === 'home' ? 'font-bold text-[#1B4F55]' : 'font-semibold text-[#666666]'
                  }`}
                >
                  Início
                </span>
              </div>

              <button
                onClick={() => {
                  setActiveTab('leads');
                  setSelectedPropertyId(null);
                  setSelectedLeadId(null);
                }}
                className={`relative flex flex-col items-center gap-0.5 py-1 transition ${
                  activeTab === 'leads' ? 'text-[#1B4F55]' : 'text-[#666666]'
                }`}
              >
                <div className="relative">
                  <MessageSquare className={`w-5 h-5 ${activeTab === 'leads' ? 'stroke-[2.5]' : ''}`} />
                  {unreadLeadsCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#4DB6AC] text-[#1B4F55] text-[9px] font-bold flex items-center justify-center">
                      {unreadLeadsCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold">Interessados</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('add');
                  setWizardStep(1);
                  setSelectedPropertyId(null);
                  setSelectedLeadId(null);
                }}
                className={`flex flex-col items-center gap-0.5 py-1 transition ${
                  activeTab === 'add' ? 'text-[#1B4F55]' : 'text-[#666666]'
                }`}
              >
                <PlusCircle
                  className={`w-5 h-5 ${
                    activeTab === 'add' ? 'stroke-[2.5] text-[#1B4F55]' : 'text-[#4DB6AC]'
                  }`}
                />
                <span
                  className={`text-[10px] font-semibold ${
                    activeTab === 'add' ? 'text-[#1B4F55] font-bold' : 'text-[#1B4F55]'
                  }`}
                >
                  Anunciar
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Home Indicator iOS */}
        <div className="hidden sm:block absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-black/25 rounded-full z-30 pointer-events-none" />
      </div>
    </div>
  );
}