import { Property } from '../types/realestate';

export interface HeroSlideItem {
  url: string;
  title: string;
  subtitle: string;
  tag?: string;
  isTest?: boolean;
}

/**
 * Fotos de nicho em Franca / Região (SP) exibidas no fundo do Hero APENAS
 * enquanto nenhum imóvel real estiver publicado no Firestore.
 * Assim que o 1º imóvel real for cadastrado e publicado, estas fotos saem
 * automaticamente e dão lugar às fotos reais dos imóveis cadastrados.
 */
export const TEST_HERO_PHOTOS: HeroSlideItem[] = [
  {
    url: '/src/assets/images/hero_luxury_villa_franca_1796934906874.jpg',
    title: 'Residências Contemporâneas em Condomínios Fechados',
    subtitle: 'Franca, SP · Arquitetura Autoral & Privacidade',
    tag: 'Foto ilustrativa · Franca/SP',
    isTest: true,
  },
  {
    url: '/src/assets/images/hero_luxury_farm_franca_1796934908438.jpg',
    title: 'Fazendas, Haras e Propriedades Rurais Selecionadas',
    subtitle: 'Franca e Região, SP · Alta Produtividade & Lazer',
    tag: 'Foto ilustrativa · Franca/SP',
    isTest: true,
  },
  {
    url: '/src/assets/images/hero_interior_living_1796934907501.jpg',
    title: 'Ambientes Amplos com Luz Natural e Acabamento Nobre',
    subtitle: 'Franca, SP · Atendimento Exclusivo Denize Blank Guasti',
    tag: 'Foto ilustrativa · Franca/SP',
    isTest: true,
  },
];

/**
 * 1 imóvel completo exclusivo para demonstração/teste inicial.
 * Desaparece automaticamente de todo o site (Home, Busca e rota /imovel/:slug)
 * no instante em que o primeiro imóvel real for publicado no painel Admin.
 */
export const TEST_DEMO_PROPERTY: Property = {
  id: 'demo-teste-franca-01',
  slug: 'residencia-alto-padrao-teste-franca',
  code: 'TESTE-01',
  title: 'Residência Contemporânea Villa Toscana — Lazer Completo & Vista Livre',
  purpose: 'venda',
  category: 'casa',
  price: 3850000,
  priceOnRequest: false,
  city: 'Franca',
  neighborhood: 'Residencial Villa Toscana',
  region: 'Zona Sul · Alta Valorização',
  address: 'Alameda dos Ipês, Residencial Villa Toscana, Franca - SP',
  showAddressPublic: false,
  builtArea: 485,
  totalArea: 820,
  hectares: null,
  alqueires: null,
  bedrooms: 4,
  suites: 4,
  bathrooms: 6,
  parkingSpaces: 6,
  condoFee: 1450,
  iptu: 780,
  description:
    'Imóvel modelo para teste completo de navegação, galeria em tela cheia, tour fotográfico por ambiente, filtros de busca e envio de leads.\n\nProjeto contemporâneo com living em pé-direito duplo integrado à varanda gourmet climatizada, piscina aquecida em alvenaria com borda infinita e vista permanente para área verde preservada.\n\nNo pavimento íntimo, quatro suítes amplas com venezianas automatizadas, destaque para a suíte master com closet planejado, varanda privativa e banho com cuba dupla. Este registro é removido automaticamente assim que o primeiro imóvel real for publicado no painel administrativo.',
  features: [
    'Piscina aquecida com borda infinita',
    'Espaço gourmet com churrasqueira e adega',
    'Living com pé-direito duplo',
    '4 suítes plenas com automação',
    'Energia fotovoltaica instalada',
    'Aquecimento solar e boiler pressurizado',
    'Paisagismo completo e irrigação',
    '6 vagas de garagem (3 cobertas)',
    'Portaria blindada e segurança 24h',
    'Escritura e habite-se regularizados',
  ],
  photos: [
    {
      id: 'demo-ph-1',
      originalUrl: '/src/assets/images/hero_luxury_villa_franca_1796934906874.jpg',
      publicUrl: '/src/assets/images/hero_luxury_villa_franca_1796934906874.jpg',
      watermarked: false,
      isCover: true,
      order: 0,
      roomLabel: 'Fachada & Paisagismo',
    },
    {
      id: 'demo-ph-2',
      originalUrl: '/src/assets/images/hero_interior_living_1796934907501.jpg',
      publicUrl: '/src/assets/images/hero_interior_living_1796934907501.jpg',
      watermarked: false,
      isCover: false,
      order: 1,
      roomLabel: 'Living Pé-Direito Duplo',
    },
    {
      id: 'demo-ph-3',
      originalUrl: '/src/assets/images/prop_pool_gourmet_1796934908600.jpg',
      publicUrl: '/src/assets/images/prop_pool_gourmet_1796934908600.jpg',
      watermarked: false,
      isCover: false,
      order: 2,
      roomLabel: 'Área Gourmet & Piscina',
    },
    {
      id: 'demo-ph-4',
      originalUrl: '/src/assets/images/prop_master_suite_1796934909204.jpg',
      publicUrl: '/src/assets/images/prop_master_suite_1796934909204.jpg',
      watermarked: false,
      isCover: false,
      order: 3,
      roomLabel: 'Suíte Master com Varanda',
    },
    {
      id: 'demo-ph-5',
      originalUrl: '/src/assets/images/hero_luxury_farm_franca_1796934908438.jpg',
      publicUrl: '/src/assets/images/hero_luxury_farm_franca_1796934908438.jpg',
      watermarked: false,
      isCover: false,
      order: 4,
      roomLabel: 'Vista da Região de Franca',
    },
  ],
  video: null,
  tour360Url: '',
  model3dUrl: '',
  floorplans: [],
  applyWatermark: false,
  featured: true,
  order: 0,
  status: 'publicado',
};
