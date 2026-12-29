import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geoGraticule10, geoOrthographic, geoPath, geoInterpolate } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import {
  ArrowRight,
  Clock,
  RotateCcw,
  Search,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  trackGlobeCta,
  trackGlobeFilter,
  trackGlobePortSelect,
} from '../../utils/analytics';
import styles from './TradeGlobe3D.module.css';

type PortKind = 'hq' | 'pol' | 'pod';
type DivisionKey = 'all' | 'chemicals' | 'energy' | 'minerals' | 'biofuels' | 'charcoal';
type RouteDivision = Exclude<DivisionKey, 'all'>;

export interface GlobePort {
  id: string;
  name: string;
  country: string;
  lon: number;
  lat: number;
  tz: string;
  kind: PortKind;
  priority: number;
  focusEn: string;
  focusId: string;
  sampleDemand: string;
}

interface RouteDef {
  fromId: string;
  toId: string;
  divisions: RouteDivision[];
  transitDays: string;
  incoterms: string;
  estFreightUsd?: number;
}

const DIVISION_FILTERS: {
  id: DivisionKey;
  labelEn: string;
  labelId: string;
  dotColor?: string;
}[] = [
  { id: 'all', labelEn: 'All Routes', labelId: 'Semua Rute' },
  { id: 'chemicals', labelEn: 'Chemicals', labelId: 'Kimia', dotColor: '#a78bfa' },
  { id: 'energy', labelEn: 'Energy', labelId: 'Energi', dotColor: '#d8b65c' },
  { id: 'minerals', labelEn: 'Minerals', labelId: 'Mineral', dotColor: '#38bdf8' },
  { id: 'biofuels', labelEn: 'Biofuels', labelId: 'Biofuel', dotColor: '#34d399' },
  { id: 'charcoal', labelEn: 'Carbon & Agri', labelId: 'Karbon & Agri', dotColor: '#fb923c' },
];

const DIVISION_STROKE: Record<RouteDivision, { line: string; glow: string }> = {
  chemicals: { line: 'rgba(167, 139, 250, 0.9)', glow: 'rgba(167, 139, 250, 0.95)' },
  energy: { line: 'rgba(216, 182, 92, 0.9)', glow: 'rgba(235, 208, 130, 0.95)' },
  minerals: { line: 'rgba(56, 189, 248, 0.9)', glow: 'rgba(56, 189, 248, 0.95)' },
  biofuels: { line: 'rgba(52, 211, 153, 0.88)', glow: 'rgba(52, 211, 153, 0.95)' },
  charcoal: { line: 'rgba(251, 146, 60, 0.88)', glow: 'rgba(251, 146, 60, 0.95)' },
};

const PORTS: GlobePort[] = [
  // HQ & Primary Indonesian Loading Ports (POL)
  {
    id: 'jakarta',
    name: 'JAKARTA (Tg. Priok)',
    country: 'Indonesia',
    lon: 106.88,
    lat: -6.11,
    tz: 'Asia/Jakarta',
    kind: 'hq',
    priority: 100,
    focusEn: 'OS HQ & primary export gateway for activated carbon, caustic soda, industrial & strategic cargo.',
    focusId: 'Kantor pusat OS & gerbang ekspor utama karbon aktif, soda kaustik, kargo industri & strategis.',
    sampleDemand: '200 MT Activated Carbon coconut shell FOB Tanjung Priok LC',
  },
  {
    id: 'surabaya',
    name: 'SURABAYA (Tg. Perak)',
    country: 'Indonesia',
    lon: 112.73,
    lat: -7.2,
    tz: 'Asia/Jakarta',
    kind: 'pol',
    priority: 72,
    focusEn: 'Industrial salt, carbon black, charcoal briquettes, spices & East Java bulk exports.',
    focusId: 'Garam industri, carbon black, briket arang, rempah & ekspor curah Jawa Timur.',
    sampleDemand: '500 MT Industrial Salt washed coarse FOB Surabaya T/T',
  },
  {
    id: 'semarang',
    name: 'SEMARANG',
    country: 'Indonesia',
    lon: 110.42,
    lat: -6.95,
    tz: 'Asia/Jakarta',
    kind: 'pol',
    priority: 44,
    focusEn: 'Central Java charcoal, wood biomass, coffee & manufactured goods.',
    focusId: 'Arang Jawa Tengah, biomassa kayu, kopi & produk manufaktur.',
    sampleDemand: '100 MT Activated Carbon FOB Semarang LC',
  },
  {
    id: 'belawan',
    name: 'BELAWAN',
    country: 'Indonesia',
    lon: 98.69,
    lat: 3.79,
    tz: 'Asia/Jakarta',
    kind: 'pol',
    priority: 60,
    focusEn: 'Sumatra biofuels, CPO, UCO, coffee, spices & agricultural products.',
    focusId: 'Biofuel Sumatra, CPO, UCO, kopi, rempah & produk perkebunan.',
    sampleDemand: '300 MT Used Cooking Oil ISCC FOB Belawan LC',
  },
  {
    id: 'dumai',
    name: 'DUMAI',
    country: 'Indonesia',
    lon: 101.45,
    lat: 1.68,
    tz: 'Asia/Jakarta',
    kind: 'pol',
    priority: 55,
    focusEn: 'CPO, UCO, renewable biodiesel feedstocks & bulk liquid energy.',
    focusId: 'CPO, UCO, bahan baku biodiesel & kargo energi curah cair.',
    sampleDemand: '500 MT CPO crude palm oil FOB Dumai LC',
  },
  {
    id: 'palembang',
    name: 'PALEMBANG',
    country: 'Indonesia',
    lon: 104.76,
    lat: -2.99,
    tz: 'Asia/Jakarta',
    kind: 'pol',
    priority: 40,
    focusEn: 'South Sumatra energy resources, coal, rubber & industrial inputs.',
    focusId: 'Sumber daya energi Sumatra Selatan, batubara, karet & bahan industri.',
    sampleDemand: '5000 MT Thermal Coal GAR 4200 FOB Palembang LC',
  },
  {
    id: 'banjarmasin',
    name: 'BANJARMASIN',
    country: 'Indonesia',
    lon: 114.59,
    lat: -3.32,
    tz: 'Asia/Makassar',
    kind: 'pol',
    priority: 46,
    focusEn: 'Thermal coal, bulk minerals & Kalimantan biomass derivatives.',
    focusId: 'Batubara termal, mineral curah & biomassa Kalimantan.',
    sampleDemand: '10000 MT Thermal Coal GAR 4600 FOB Banjarmasin LC',
  },
  {
    id: 'balikpapan',
    name: 'BALIKPAPAN',
    country: 'Indonesia',
    lon: 116.83,
    lat: -1.27,
    tz: 'Asia/Makassar',
    kind: 'pol',
    priority: 65,
    focusEn: 'East Kalimantan coal, oil & gas gateway, industrial raw materials.',
    focusId: 'Gerbang batubara, migas & bahan baku industri Kalimantan Timur.',
    sampleDemand: '10000 MT Thermal Coal GAR 5000 FOB Balikpapan DLC',
  },
  {
    id: 'morowali',
    name: 'MOROWALI',
    country: 'Indonesia',
    lon: 122.15,
    lat: -2.83,
    tz: 'Asia/Makassar',
    kind: 'pol',
    priority: 58,
    focusEn: 'Nickel & metallic mineral industrial processing & HPAL corridor.',
    focusId: 'Koridor industri pengolahan nikel, mineral logam & HPAL.',
    sampleDemand: '1000 MT Granular Sulphur 99.5% CFR Morowali LC',
  },
  {
    id: 'makassar',
    name: 'MAKASSAR',
    country: 'Indonesia',
    lon: 119.42,
    lat: -5.13,
    tz: 'Asia/Makassar',
    kind: 'pol',
    priority: 62,
    focusEn: 'Eastern Indonesia hub for cocoa, spices, agriculture & bulk cargo.',
    focusId: 'Hub Indonesia Timur untuk kakao, rempah, pertanian & curah.',
    sampleDemand: '200 MT Activated Carbon FOB Makassar LC',
  },
  {
    id: 'bitung',
    name: 'BITUNG',
    country: 'Indonesia',
    lon: 125.19,
    lat: 1.44,
    tz: 'Asia/Makassar',
    kind: 'pol',
    priority: 42,
    focusEn: 'North Sulawesi coconut derivatives, activated carbon & Pacific link.',
    focusId: 'Turunan kelapa Sulawesi Utara, karbon aktif & jalur ekspor Pasifik.',
    sampleDemand: '120 MT Activated Carbon coconut shell FOB Bitung LC',
  },

  // Southeast Asia
  {
    id: 'singapore',
    name: 'SINGAPORE',
    country: 'Singapore',
    lon: 103.82,
    lat: 1.26,
    tz: 'Asia/Singapore',
    kind: 'pod',
    priority: 95,
    focusEn: 'Major regional transshipment, energy trading, chemicals & bunker hub.',
    focusId: 'Hub transshipment regional, energi, kimia & bunker utama.',
    sampleDemand: '500 MT Caustic Soda pearls CIF Singapore LC',
  },
  {
    id: 'portklang',
    name: 'PORT KLANG',
    country: 'Malaysia',
    lon: 101.39,
    lat: 3.0,
    tz: 'Asia/Kuala_Lumpur',
    kind: 'pod',
    priority: 48,
    focusEn: 'ASEAN gateway for industrial chemicals, agri & biofuels.',
    focusId: 'Gerbang ASEAN untuk kimia industri, agrikultur & biofuel.',
    sampleDemand: '300 MT Carbon Black N330 CIF Port Klang T/T',
  },
  {
    id: 'hochiminh',
    name: 'HO CHI MINH',
    country: 'Vietnam',
    lon: 106.76,
    lat: 10.76,
    tz: 'Asia/Ho_Chi_Minh',
    kind: 'pod',
    priority: 56,
    focusEn: 'Manufacturing & industrial feedstock destination hub.',
    focusId: 'Tujuan bahan baku manufaktur & energi industri Vietnam.',
    sampleDemand: '250 MT Caustic Soda flakes CFR Ho Chi Minh LC',
  },
  {
    id: 'bangkok',
    name: 'LAEM CHABANG',
    country: 'Thailand',
    lon: 100.88,
    lat: 13.08,
    tz: 'Asia/Bangkok',
    kind: 'pod',
    priority: 46,
    focusEn: 'Thailand deep-sea gateway for carbon black, bulk & containers.',
    focusId: 'Pelabuhan laut dalam Thailand untuk carbon black, curah & kontainer.',
    sampleDemand: '200 MT Carbon Black N220 CIF Bangkok LC',
  },
  {
    id: 'manila',
    name: 'MANILA',
    country: 'Philippines',
    lon: 120.96,
    lat: 14.59,
    tz: 'Asia/Manila',
    kind: 'pod',
    priority: 60,
    focusEn: 'Philippines import hub for coal, agri & industrial chemical inputs.',
    focusId: 'Hub impor Filipina untuk energi, agrikultur & bahan kimia industri.',
    sampleDemand: '400 MT Caustic Soda pearls CIF Manila LC',
  },

  // East Asia
  {
    id: 'shanghai',
    name: 'SHANGHAI',
    country: 'China',
    lon: 121.47,
    lat: 31.23,
    tz: 'Asia/Shanghai',
    kind: 'pod',
    priority: 92,
    focusEn: 'East China gateway for copper cathode, minerals, energy & chemicals.',
    focusId: 'Gerbang Tiongkok Timur untuk katoda tembaga, mineral, energi & kimia.',
    sampleDemand: '200 MT Copper Cathode Grade A CIF Shanghai DLC',
  },
  {
    id: 'ningbo',
    name: 'NINGBO',
    country: 'China',
    lon: 121.85,
    lat: 29.87,
    tz: 'Asia/Shanghai',
    kind: 'pod',
    priority: 44,
    focusEn: 'Major bulk & container port for industrial metals & ores.',
    focusId: 'Pelabuhan curah & kontainer utama untuk logam & bijih industri.',
    sampleDemand: '500 MT Copper Cathode Grade A CFR Ningbo DLC',
  },
  {
    id: 'qingdao',
    name: 'QINGDAO',
    country: 'China',
    lon: 120.38,
    lat: 36.07,
    tz: 'Asia/Shanghai',
    kind: 'pod',
    priority: 66,
    focusEn: 'Northern China energy, mineral, rubber carbon & agri import hub.',
    focusId: 'Hub impor energi, mineral, carbon black & agrikultur Tiongkok Utara.',
    sampleDemand: '300 MT Carbon Black N330 CFR Qingdao LC',
  },
  {
    id: 'kaohsiung',
    name: 'KAOHSIUNG',
    country: 'Taiwan',
    lon: 120.28,
    lat: 22.62,
    tz: 'Asia/Taipei',
    kind: 'pod',
    priority: 50,
    focusEn: 'Industrial energy, coal & East Asia transshipment hub.',
    focusId: 'Hub energi industri, batubara & transshipment Asia Timur.',
    sampleDemand: '5000 MT Thermal Coal GAR 5000 CFR Kaohsiung LC',
  },
  {
    id: 'busan',
    name: 'BUSAN',
    country: 'South Korea',
    lon: 129.04,
    lat: 35.1,
    tz: 'Asia/Seoul',
    kind: 'pod',
    priority: 74,
    focusEn: 'Northeast Asia hub for activated carbon, biofuels, biomass & metals.',
    focusId: 'Hub Asia Timur Laut untuk karbon aktif, biofuel, biomassa & logam.',
    sampleDemand: '150 MT Activated Carbon coconut shell CIF Busan LC',
  },
  {
    id: 'tokyo',
    name: 'TOKYO',
    country: 'Japan',
    lon: 139.77,
    lat: 35.62,
    tz: 'Asia/Tokyo',
    kind: 'pod',
    priority: 90,
    focusEn: 'High-spec industrial energy, carbon materials & agri destination.',
    focusId: 'Tujuan energi industri, material karbon & agrikultur spesifikasi tinggi.',
    sampleDemand: '100 MT Activated Carbon high iodine CIF Tokyo LC',
  },

  // South Asia (including Tradevance OS core wedge port Mundra)
  {
    id: 'mundra',
    name: 'MUNDRA',
    country: 'India',
    lon: 69.7,
    lat: 22.74,
    tz: 'Asia/Kolkata',
    kind: 'pod',
    priority: 78,
    focusEn: 'Core Tradevance OS wedge port for sulphur, thermal coal & caustic soda.',
    focusId: 'Pelabuhan fokus utama Tradevance OS untuk belerang, batubara & soda kaustik.',
    sampleDemand: '1000 MT Granular Sulphur 99.5% CFR Mundra LC',
  },
  {
    id: 'mumbai',
    name: 'MUMBAI',
    country: 'India',
    lon: 72.95,
    lat: 18.95,
    tz: 'Asia/Kolkata',
    kind: 'pod',
    priority: 86,
    focusEn: 'Western India hub for energy, CPO/biofuels, coal & industrial chemicals.',
    focusId: 'Hub India Barat untuk energi, CPO/biofuel, batubara & kimia industri.',
    sampleDemand: '500 MT Caustic Soda pearls CFR Mumbai LC',
  },
  {
    id: 'chennai',
    name: 'CHENNAI',
    country: 'India',
    lon: 80.29,
    lat: 13.08,
    tz: 'Asia/Kolkata',
    kind: 'pod',
    priority: 64,
    focusEn: 'East Coast India port for coal, minerals & agricultural cargo.',
    focusId: 'Pelabuhan Pantai Timur India untuk batubara, mineral & agrikultur.',
    sampleDemand: '5000 MT Thermal Coal GAR 4600 CFR Chennai LC',
  },
  {
    id: 'colombo',
    name: 'COLOMBO',
    country: 'Sri Lanka',
    lon: 79.84,
    lat: 6.94,
    tz: 'Asia/Colombo',
    kind: 'pod',
    priority: 54,
    focusEn: 'Indian Ocean transshipment & agricultural gateway.',
    focusId: 'Gerbang transshipment & agrikultur Samudra Hindia.',
    sampleDemand: '200 MT Activated Carbon CIF Colombo LC',
  },
  {
    id: 'karachi',
    name: 'KARACHI',
    country: 'Pakistan',
    lon: 67.0,
    lat: 24.84,
    tz: 'Asia/Karachi',
    kind: 'pod',
    priority: 52,
    focusEn: 'South Asia bulk destination for energy, chemicals & edible oils.',
    focusId: 'Tujuan curah Asia Selatan untuk energi, kimia & minyak nabati.',
    sampleDemand: '500 MT CPO crude palm oil CFR Karachi LC',
  },

  // Middle East & Africa (including Tradevance OS core wedge ports Tanga & Lagos)
  {
    id: 'dubai',
    name: 'DUBAI (Jebel Ali)',
    country: 'UAE',
    lon: 55.02,
    lat: 25.01,
    tz: 'Asia/Dubai',
    kind: 'pod',
    priority: 88,
    focusEn: 'MENA premier hub for sulphur, shisha charcoal, energy & re-export.',
    focusId: 'Hub utama Timur Tengah untuk belerang, arang shisha, energi & re-ekspor.',
    sampleDemand: '500 MT Activated Carbon CIF Jebel Ali DLC',
  },
  {
    id: 'dammam',
    name: 'DAMMAM',
    country: 'Saudi Arabia',
    lon: 50.2,
    lat: 26.44,
    tz: 'Asia/Riyadh',
    kind: 'pod',
    priority: 49,
    focusEn: 'Gulf industrial, petroleum & charcoal import destination.',
    focusId: 'Pelabuhan industri, minyak bumi & impor arang Teluk.',
    sampleDemand: '300 MT Caustic Soda flakes CFR Dammam LC',
  },
  {
    id: 'jeddah',
    name: 'JEDDAH',
    country: 'Saudi Arabia',
    lon: 39.17,
    lat: 21.48,
    tz: 'Asia/Riyadh',
    kind: 'pod',
    priority: 68,
    focusEn: 'Red Sea gateway for coconut charcoal briquettes & agri.',
    focusId: 'Gerbang Laut Merah untuk briket arang kelapa & agrikultur.',
    sampleDemand: '150 MT Activated Carbon CIF Jeddah LC',
  },
  {
    id: 'portsaid',
    name: 'PORT SAID',
    country: 'Egypt',
    lon: 32.3,
    lat: 31.26,
    tz: 'Africa/Cairo',
    kind: 'pod',
    priority: 63,
    focusEn: 'Suez / Mediterranean corridor hub for Europe & MENA trade.',
    focusId: 'Hub koridor Suez / Mediterania menuju Eropa & MENA.',
    sampleDemand: '300 MT Caustic Soda pearls CIF Port Said LC',
  },
  {
    id: 'mombasa',
    name: 'MOMBASA',
    country: 'Kenya',
    lon: 39.66,
    lat: -4.05,
    tz: 'Africa/Nairobi',
    kind: 'pod',
    priority: 70,
    focusEn: 'East Africa gateway for sulphur, activated carbon, caustic soda & fertilizer inputs.',
    focusId: 'Gerbang Afrika Timur untuk belerang, karbon aktif, soda kaustik & bahan pupuk.',
    sampleDemand: '1000 MT Granular Sulphur 99.5% CFR Mombasa LC',
  },
  {
    id: 'tanga',
    name: 'TANGA',
    country: 'Tanzania',
    lon: 39.1,
    lat: -5.07,
    tz: 'Africa/Dar_es_Salaam',
    kind: 'pod',
    priority: 69,
    focusEn: 'Active Tradevance OS corridor for caustic soda, mining inputs & industrial salt.',
    focusId: 'Koridor aktif Tradevance OS untuk soda kaustik, bahan tambang & garam industri.',
    sampleDemand: '500 MT Caustic Soda pearls CIF Tanga Tanzania DLC',
  },
  {
    id: 'durban',
    name: 'DURBAN',
    country: 'South Africa',
    lon: 31.03,
    lat: -29.87,
    tz: 'Africa/Johannesburg',
    kind: 'pod',
    priority: 72,
    focusEn: 'Southern Africa bulk, energy & mining commodity import hub.',
    focusId: 'Hub impor komoditas curah, energi & pertambangan Afrika Selatan.',
    sampleDemand: '250 MT Activated Carbon gold recovery CIF Durban LC',
  },
  {
    id: 'lagos',
    name: 'LAGOS (Apapa)',
    country: 'Nigeria',
    lon: 3.36,
    lat: 6.44,
    tz: 'Africa/Lagos',
    kind: 'pod',
    priority: 71,
    focusEn: 'West Africa industrial chemicals, caustic soda & CPO expansion hub.',
    focusId: 'Hub ekspansi kimia industri, soda kaustik & CPO Afrika Barat.',
    sampleDemand: '500 MT Caustic Soda flakes CIF Lagos DLC',
  },

  // Europe
  {
    id: 'rotterdam',
    name: 'ROTTERDAM',
    country: 'Netherlands',
    lon: 4.48,
    lat: 51.92,
    tz: 'Europe/Amsterdam',
    kind: 'pod',
    priority: 92,
    focusEn: 'Europe premier hub for UCO/biofuels, copper cathode, biomass & activated carbon.',
    focusId: 'Hub utama Eropa untuk UCO/biofuel, katoda tembaga, biomassa & karbon aktif.',
    sampleDemand: '300 MT Used Cooking Oil ISCC CIF Rotterdam LC',
  },
  {
    id: 'hamburg',
    name: 'HAMBURG',
    country: 'Germany',
    lon: 9.99,
    lat: 53.55,
    tz: 'Europe/Berlin',
    kind: 'pod',
    priority: 68,
    focusEn: 'Central Europe destination for charcoal, spices, chemicals & minerals.',
    focusId: 'Tujuan Eropa Tengah untuk arang, rempah, kimia & mineral.',
    sampleDemand: '200 MT Activated Carbon CIF Hamburg LC',
  },
  {
    id: 'antwerp',
    name: 'ANTWERP',
    country: 'Belgium',
    lon: 4.4,
    lat: 51.22,
    tz: 'Europe/Brussels',
    kind: 'pod',
    priority: 45,
    focusEn: 'European chemical, metals & bulk cargo gateway.',
    focusId: 'Gerbang kargo kimia, logam & curah Eropa.',
    sampleDemand: '300 MT Caustic Soda pearls DDP Antwerp LC',
  },
  {
    id: 'marseille',
    name: 'MARSEILLE',
    country: 'France',
    lon: 5.36,
    lat: 43.3,
    tz: 'Europe/Paris',
    kind: 'pod',
    priority: 58,
    focusEn: 'Mediterranean gateway for energy, agri & industrial goods.',
    focusId: 'Gerbang Mediterania untuk energi, agrikultur & industri.',
    sampleDemand: '200 MT Used Cooking Oil ISCC CIF Marseille LC',
  },
  {
    id: 'istanbul',
    name: 'ISTANBUL',
    country: 'Türkiye',
    lon: 28.98,
    lat: 41.01,
    tz: 'Europe/Istanbul',
    kind: 'pod',
    priority: 67,
    focusEn: 'Eurasia bridge for charcoal, spices & industrial commodities.',
    focusId: 'Penghubung Eurasia untuk arang, rempah & komoditas industri.',
    sampleDemand: '300 MT Carbon Black N330 CIF Istanbul LC',
  },

  // Oceania
  {
    id: 'sydney',
    name: 'SYDNEY',
    country: 'Australia',
    lon: 151.21,
    lat: -33.87,
    tz: 'Australia/Sydney',
    kind: 'pod',
    priority: 85,
    focusEn: 'Eastern Australia hub for BBQ charcoal, water-treatment carbon & agri.',
    focusId: 'Hub Australia Timur untuk arang BBQ, karbon pengolahan air & agrikultur.',
    sampleDemand: '150 MT Activated Carbon coconut shell CIF Sydney T/T',
  },
  {
    id: 'melbourne',
    name: 'MELBOURNE',
    country: 'Australia',
    lon: 144.96,
    lat: -37.82,
    tz: 'Australia/Melbourne',
    kind: 'pod',
    priority: 55,
    focusEn: 'Industrial chemical & food commodity import destination.',
    focusId: 'Tujuan impor kimia industri & komoditas pangan Australia.',
    sampleDemand: '200 MT Caustic Soda pearls CIF Melbourne T/T',
  },
  {
    id: 'fremantle',
    name: 'FREMANTLE',
    country: 'Australia',
    lon: 115.74,
    lat: -32.06,
    tz: 'Australia/Perth',
    kind: 'pod',
    priority: 64,
    focusEn: 'Western Australia mining, gold-recovery carbon & Indian Ocean link.',
    focusId: 'Hub pertambangan, karbon recovery emas & jalur Samudra Hindia Australia Barat.',
    sampleDemand: '250 MT Activated Carbon gold recovery CIF Fremantle T/T',
  },

  // Americas
  {
    id: 'losangeles',
    name: 'LOS ANGELES',
    country: 'USA',
    lon: -118.24,
    lat: 33.74,
    tz: 'America/Los_Angeles',
    kind: 'pod',
    priority: 82,
    focusEn: 'US West Coast gateway for carbon, consumer charcoal & agri imports.',
    focusId: 'Gerbang Pantai Barat AS untuk karbon, arang & impor agrikultur.',
    sampleDemand: '200 MT Activated Carbon coconut shell CIF Los Angeles LC',
  },
  {
    id: 'houston',
    name: 'HOUSTON',
    country: 'USA',
    lon: -95.26,
    lat: 29.73,
    tz: 'America/Chicago',
    kind: 'pod',
    priority: 84,
    focusEn: 'Global energy, petroleum, petrochemical & activated carbon hub.',
    focusId: 'Hub global energi, minyak bumi, petrokimia & karbon aktif.',
    sampleDemand: '500 MT Activated Carbon specialty CIF Houston DLC',
  },
  {
    id: 'newyork',
    name: 'NEW YORK',
    country: 'USA',
    lon: -74.01,
    lat: 40.68,
    tz: 'America/New_York',
    kind: 'pod',
    priority: 84,
    focusEn: 'US East Coast gateway for coffee, cocoa, spices & carbon.',
    focusId: 'Gerbang Pantai Timur AS untuk kopi, kakao, rempah & karbon.',
    sampleDemand: '200 MT Activated Carbon CIF New York LC',
  },
  {
    id: 'santos',
    name: 'SANTOS',
    country: 'Brazil',
    lon: -46.3,
    lat: -23.96,
    tz: 'America/Sao_Paulo',
    kind: 'pod',
    priority: 75,
    focusEn: 'South America major bulk, fertilizer inputs & agricultural hub.',
    focusId: 'Hub perdagangan curah, bahan pupuk & agrikultur terbesar Amerika Selatan.',
    sampleDemand: '1000 MT Granular Sulphur 99.5% CFR Santos LC',
  },
  {
    id: 'panama',
    name: 'PANAMA',
    country: 'Panama',
    lon: -79.55,
    lat: 8.95,
    tz: 'America/Panama',
    kind: 'pod',
    priority: 62,
    focusEn: 'Strategic Atlantic–Pacific maritime transit chokepoint.',
    focusId: 'Jalur transit maritim strategis Atlantik–Pasifik.',
    sampleDemand: '300 MT Caustic Soda pearls CIF Panama LC',
  },
];

const PORT_MAP = new Map(PORTS.map((p) => [p.id, p]));

const ROUTES: RouteDef[] = [
  { fromId: 'jakarta', toId: 'singapore', divisions: ['chemicals', 'energy', 'biofuels', 'charcoal'], transitDays: '±3–5d', incoterms: 'FOB / CIF', estFreightUsd: 28 },
  { fromId: 'jakarta', toId: 'shanghai', divisions: ['energy', 'minerals', 'chemicals', 'charcoal'], transitDays: '±10–14d', incoterms: 'FOB / CFR', estFreightUsd: 36 },
  { fromId: 'jakarta', toId: 'tokyo', divisions: ['energy', 'charcoal', 'biofuels', 'chemicals'], transitDays: '±13–17d', incoterms: 'FOB / CIF', estFreightUsd: 46 },
  { fromId: 'jakarta', toId: 'busan', divisions: ['energy', 'charcoal', 'biofuels', 'chemicals'], transitDays: '±12–16d', incoterms: 'FOB / CIF', estFreightUsd: 41 },
  { fromId: 'jakarta', toId: 'mundra', divisions: ['chemicals', 'energy', 'minerals'], transitDays: '±14–18d', incoterms: 'FOB / CFR', estFreightUsd: 42 },
  { fromId: 'jakarta', toId: 'mumbai', divisions: ['energy', 'biofuels', 'chemicals', 'charcoal'], transitDays: '±12–16d', incoterms: 'FOB / CFR', estFreightUsd: 44 },
  { fromId: 'jakarta', toId: 'dubai', divisions: ['chemicals', 'charcoal', 'energy'], transitDays: '±17–23d', incoterms: 'FOB / CIF', estFreightUsd: 54 },
  { fromId: 'jakarta', toId: 'jeddah', divisions: ['charcoal', 'biofuels', 'chemicals'], transitDays: '±22–28d', incoterms: 'FOB / CIF', estFreightUsd: 68 },
  { fromId: 'jakarta', toId: 'rotterdam', divisions: ['biofuels', 'charcoal', 'minerals'], transitDays: '±28–40d', incoterms: 'FOB / CIF', estFreightUsd: 94 },
  { fromId: 'jakarta', toId: 'hamburg', divisions: ['charcoal', 'minerals', 'chemicals'], transitDays: '±34–42d', incoterms: 'FOB / CIF', estFreightUsd: 98 },
  { fromId: 'jakarta', toId: 'istanbul', divisions: ['charcoal', 'minerals', 'chemicals'], transitDays: '±28–35d', incoterms: 'FOB / CIF', estFreightUsd: 86 },
  { fromId: 'jakarta', toId: 'sydney', divisions: ['charcoal', 'chemicals'], transitDays: '±14–18d', incoterms: 'FOB / CIF', estFreightUsd: 58 },
  { fromId: 'jakarta', toId: 'fremantle', divisions: ['energy', 'minerals', 'chemicals'], transitDays: '±9–12d', incoterms: 'FOB / CFR', estFreightUsd: 45 },
  { fromId: 'jakarta', toId: 'durban', divisions: ['energy', 'charcoal', 'chemicals'], transitDays: '±18–24d', incoterms: 'FOB / CFR', estFreightUsd: 78 },
  { fromId: 'jakarta', toId: 'mombasa', divisions: ['energy', 'charcoal', 'chemicals'], transitDays: '±17–22d', incoterms: 'FOB / CIF', estFreightUsd: 76 },
  { fromId: 'jakarta', toId: 'lagos', divisions: ['chemicals', 'biofuels'], transitDays: '±30–36d', incoterms: 'FOB / CIF', estFreightUsd: 112 },
  { fromId: 'jakarta', toId: 'losangeles', divisions: ['charcoal', 'chemicals'], transitDays: '±26–34d', incoterms: 'FOB / CIF', estFreightUsd: 118 },
  { fromId: 'jakarta', toId: 'houston', divisions: ['energy', 'charcoal', 'chemicals'], transitDays: '±36–46d', incoterms: 'FOB / CIF', estFreightUsd: 138 },
  { fromId: 'jakarta', toId: 'santos', divisions: ['charcoal', 'minerals', 'chemicals'], transitDays: '±35–44d', incoterms: 'FOB / CIF', estFreightUsd: 132 },
  { fromId: 'dumai', toId: 'singapore', divisions: ['biofuels', 'energy'], transitDays: '±2–4d', incoterms: 'FOB / CFR', estFreightUsd: 22 },
  { fromId: 'dumai', toId: 'rotterdam', divisions: ['biofuels'], transitDays: '±28–36d', incoterms: 'FOB / CIF', estFreightUsd: 92 },
  { fromId: 'dumai', toId: 'mumbai', divisions: ['biofuels', 'energy'], transitDays: '±10–14d', incoterms: 'FOB / CFR', estFreightUsd: 40 },
  { fromId: 'belawan', toId: 'chennai', divisions: ['biofuels', 'charcoal'], transitDays: '±6–9d', incoterms: 'FOB / CIF', estFreightUsd: 32 },
  { fromId: 'belawan', toId: 'colombo', divisions: ['biofuels', 'charcoal'], transitDays: '±6–10d', incoterms: 'FOB / CIF', estFreightUsd: 34 },
  { fromId: 'belawan', toId: 'karachi', divisions: ['biofuels', 'energy', 'chemicals'], transitDays: '±11–15d', incoterms: 'FOB / CFR', estFreightUsd: 48 },
  { fromId: 'surabaya', toId: 'tanga', divisions: ['chemicals', 'minerals'], transitDays: '±22–26d', incoterms: 'FOB / CIF', estFreightUsd: 82 },
  { fromId: 'surabaya', toId: 'mombasa', divisions: ['chemicals', 'charcoal'], transitDays: '±20–24d', incoterms: 'FOB / CIF', estFreightUsd: 78 },
  { fromId: 'surabaya', toId: 'dubai', divisions: ['charcoal', 'chemicals'], transitDays: '±19–24d', incoterms: 'FOB / CIF', estFreightUsd: 56 },
  { fromId: 'surabaya', toId: 'jeddah', divisions: ['charcoal'], transitDays: '±23–29d', incoterms: 'FOB / CIF', estFreightUsd: 70 },
  { fromId: 'surabaya', toId: 'qingdao', divisions: ['charcoal', 'minerals', 'chemicals'], transitDays: '±12–16d', incoterms: 'FOB / CFR', estFreightUsd: 38 },
  { fromId: 'surabaya', toId: 'melbourne', divisions: ['charcoal', 'chemicals'], transitDays: '±13–17d', incoterms: 'FOB / CIF', estFreightUsd: 59 },
  { fromId: 'semarang', toId: 'portklang', divisions: ['charcoal', 'biofuels', 'chemicals'], transitDays: '±5–7d', incoterms: 'FOB / CIF', estFreightUsd: 29 },
  { fromId: 'palembang', toId: 'singapore', divisions: ['energy', 'biofuels'], transitDays: '±3–5d', incoterms: 'FOB / CFR', estFreightUsd: 24 },
  { fromId: 'balikpapan', toId: 'shanghai', divisions: ['energy', 'minerals'], transitDays: '±9–13d', incoterms: 'FOB / CFR', estFreightUsd: 34 },
  { fromId: 'balikpapan', toId: 'tokyo', divisions: ['energy'], transitDays: '±11–15d', incoterms: 'FOB / CFR', estFreightUsd: 42 },
  { fromId: 'balikpapan', toId: 'kaohsiung', divisions: ['energy'], transitDays: '±7–10d', incoterms: 'FOB / CFR', estFreightUsd: 30 },
  { fromId: 'banjarmasin', toId: 'chennai', divisions: ['energy', 'minerals'], transitDays: '±11–15d', incoterms: 'FOB / CFR', estFreightUsd: 39 },
  { fromId: 'morowali', toId: 'qingdao', divisions: ['minerals'], transitDays: '±11–15d', incoterms: 'FOB / CFR', estFreightUsd: 36 },
  { fromId: 'morowali', toId: 'ningbo', divisions: ['minerals'], transitDays: '±9–13d', incoterms: 'FOB / CFR', estFreightUsd: 33 },
  { fromId: 'makassar', toId: 'manila', divisions: ['energy', 'charcoal', 'chemicals'], transitDays: '±6–9d', incoterms: 'FOB / CIF', estFreightUsd: 31 },
  { fromId: 'makassar', toId: 'hochiminh', divisions: ['charcoal', 'minerals'], transitDays: '±7–10d', incoterms: 'FOB / CIF', estFreightUsd: 33 },
  { fromId: 'makassar', toId: 'sydney', divisions: ['charcoal'], transitDays: '±13–17d', incoterms: 'FOB / CIF', estFreightUsd: 55 },
  { fromId: 'bitung', toId: 'bangkok', divisions: ['charcoal', 'biofuels'], transitDays: '±8–11d', incoterms: 'FOB / CIF', estFreightUsd: 36 },
  { fromId: 'dubai', toId: 'mundra', divisions: ['chemicals', 'energy'], transitDays: '±3–5d', incoterms: 'CFR / CIF', estFreightUsd: 26 },
  { fromId: 'dubai', toId: 'tanga', divisions: ['chemicals', 'energy'], transitDays: '±10–14d', incoterms: 'CFR / CIF', estFreightUsd: 52 },
  { fromId: 'dubai', toId: 'dammam', divisions: ['energy', 'charcoal', 'chemicals'], transitDays: '±2–4d', incoterms: 'CFR / CIF', estFreightUsd: 21 },
  { fromId: 'singapore', toId: 'portsaid', divisions: ['energy', 'biofuels', 'chemicals'], transitDays: '±18–24d', incoterms: 'CIF / CFR', estFreightUsd: 72 },
  { fromId: 'portsaid', toId: 'marseille', divisions: ['energy', 'charcoal'], transitDays: '±5–8d', incoterms: 'CIF', estFreightUsd: 32 },
  { fromId: 'portsaid', toId: 'rotterdam', divisions: ['biofuels', 'charcoal', 'chemicals'], transitDays: '±9–13d', incoterms: 'CIF', estFreightUsd: 44 },
  { fromId: 'rotterdam', toId: 'newyork', divisions: ['biofuels', 'charcoal', 'chemicals'], transitDays: '±10–14d', incoterms: 'CIF', estFreightUsd: 64 },
  { fromId: 'rotterdam', toId: 'antwerp', divisions: ['minerals', 'biofuels', 'chemicals'], transitDays: '±1–2d', incoterms: 'DDP / CIF', estFreightUsd: 16 },
  { fromId: 'rotterdam', toId: 'lagos', divisions: ['chemicals', 'minerals'], transitDays: '±15–20d', incoterms: 'CIF / CFR', estFreightUsd: 88 },
  { fromId: 'losangeles', toId: 'panama', divisions: ['charcoal', 'energy'], transitDays: '±8–12d', incoterms: 'CIF', estFreightUsd: 49 },
  { fromId: 'panama', toId: 'houston', divisions: ['energy', 'minerals', 'chemicals'], transitDays: '±5–8d', incoterms: 'CIF', estFreightUsd: 38 },
];

const REGIONS = [
  { id: 'all', label: 'ALL', lon: -106, lat: 4, zoom: 1.0 },
  { id: 'id', label: 'ID', lon: -113, lat: 3.5, zoom: 2.8 },
  { id: 'asia', label: 'ASIA', lon: -108, lat: -18, zoom: 1.65 },
  { id: 'me', label: 'ME·AF', lon: -48, lat: -10, zoom: 1.55 },
  { id: 'eu', label: 'EU', lon: -12, lat: -46, zoom: 1.9 },
  { id: 'am', label: 'AM', lon: 84, lat: -18, zoom: 1.45 },
  { id: 'au', label: 'AU', lon: -134, lat: 24, zoom: 1.85 },
] as const;

const POL_COUNT = PORTS.filter((p) => p.kind !== 'pod').length;
const POD_COUNT = PORTS.filter((p) => p.kind === 'pod').length;

const topology = worldAtlas as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const landGeo = feature(topology, topology.objects.land);
const bordersGeo = mesh(topology, topology.objects.countries, (a, b) => a !== b);
const graticuleGeo = geoGraticule10();

const TRADE_ARCS = ROUTES.map((route, idx) => {
  const from = PORT_MAP.get(route.fromId);
  const to = PORT_MAP.get(route.toId);
  if (!from || !to) return null;
  const interp = geoInterpolate([from.lon, from.lat], [to.lon, to.lat]);
  const coords: [number, number][] = [];
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    coords.push(interp(i / segs) as [number, number]);
  }
  return {
    ...route,
    from,
    to,
    coords,
    geo: { type: 'LineString' as const, coordinates: coords },
    isPrimary: from.id === 'jakarta',
    speed: 0.14 + (idx % 5) * 0.038,
    phase: (idx * 0.13) % 1,
  };
}).filter((a): a is NonNullable<typeof a> => a !== null);

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 3.6;

function formatLocalPortTime(tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(new Date());
  } catch {
    return 'UTC';
  }
}

function detectLanguage(): 'en' | 'id' {
  if (typeof document === 'undefined') return 'en';
  const htmlLang = (document.documentElement.lang || '').toLowerCase();
  const stored = (localStorage.getItem('tradevance-lang') || '').toLowerCase();
  return htmlLang.startsWith('id') || stored.startsWith('id') ? 'id' : 'en';
}

export interface TradeGlobe3DProps {
  className?: string;
  onSelectPort?: (port: GlobePort | null) => void;
  onUseCorridor?: (sampleDemand: string, port: GlobePort) => void;
}

export default function TradeGlobe3D({
  className = '',
  onSelectPort,
  onUseCorridor,
}: TradeGlobe3DProps) {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [lang, setLang] = useState<'en' | 'id'>(detectLanguage);
  const [selectedPort, setSelectedPort] = useState<GlobePort | null>(null);
  const [hoveredTip, setHoveredTip] = useState<{ port: GlobePort; x: number; y: number } | null>(null);
  const [activeRegion, setActiveRegion] = useState<string>('all');
  const [activeDivision, setActiveDivision] = useState<DivisionKey>('all');
  const [zoomLabel, setZoomLabel] = useState<string>('1.0×');
  const [localClock, setLocalClock] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keep globe bilingual UI synced with <html lang> changed by LanguageSwitcher
  useEffect(() => {
    const updateLang = () => setLang(detectLanguage());
    updateLang();
    const obs = new MutationObserver(updateLang);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-locale'] });
    window.addEventListener('storage', updateLang);
    return () => {
      obs.disconnect();
      window.removeEventListener('storage', updateLang);
    };
  }, []);

  useEffect(() => {
    onSelectPort?.(selectedPort);
    if (selectedPort) {
      trackGlobePortSelect(
        selectedPort.id,
        selectedPort.name,
        selectedPort.kind,
        cameraRef.current.division
      );
    }
  }, [selectedPort, onSelectPort]);

  // Real-time ticking local port clock while a port intelligence card is open
  useEffect(() => {
    if (!selectedPort) {
      setLocalClock('');
      return;
    }
    const update = () => setLocalClock(formatLocalPortTime(selectedPort.tz));
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, [selectedPort]);

  const cameraRef = useRef({
    targetLon: -106,
    targetLat: 4,
    targetZoom: 1.0,
    autoSpin: true,
    selectedId: null as string | null,
    division: 'all' as DivisionKey,
  });

  useEffect(() => {
    cameraRef.current.selectedId = selectedPort?.id || null;
  }, [selectedPort]);

  useEffect(() => {
    cameraRef.current.division = activeDivision;
  }, [activeDivision]);

  const linkedRoutes = useMemo(() => {
    if (!selectedPort) return [];
    return TRADE_ARCS.filter((arc) => {
      const touchesPort = arc.from.id === selectedPort.id || arc.to.id === selectedPort.id;
      const matchesDiv = activeDivision === 'all' || arc.divisions.includes(activeDivision);
      return touchesPort && matchesDiv;
    }).map((arc) => {
      const peer = arc.from.id === selectedPort.id ? arc.to : arc.from;
      return {
        peer,
        transitDays: arc.transitDays,
        incoterms: arc.incoterms,
        estFreightUsd: arc.estFreightUsd,
      };
    });
  }, [selectedPort, activeDivision]);

  const activeRouteCount = useMemo(() => {
    if (activeDivision === 'all') return TRADE_ARCS.length;
    return TRADE_ARCS.filter((a) => a.divisions.includes(activeDivision)).length;
  }, [activeDivision]);

  const filteredPorts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PORTS.slice(0, 10);
    return PORTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.focusEn.toLowerCase().includes(q) ||
        p.focusId.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [searchQuery]);

  const focusPort = (port: GlobePort, zoomLevel?: number) => {
    setSelectedPort(port);
    setHoveredTip(null);
    setSearchOpen(false);
    setSearchQuery('');
    cameraRef.current.targetLon = -port.lon;
    cameraRef.current.targetLat = -port.lat;
    if (zoomLevel !== undefined) {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomLevel));
      cameraRef.current.targetZoom = next;
      setZoomLabel(`${next.toFixed(1)}×`);
    }
    cameraRef.current.autoSpin = false;
  };

  const jumpRegion = (r: (typeof REGIONS)[number]) => {
    setActiveRegion(r.id);
    cameraRef.current.targetLon = r.lon;
    cameraRef.current.targetLat = r.lat;
    cameraRef.current.targetZoom = r.zoom;
    cameraRef.current.autoSpin = r.id === 'all' && !cameraRef.current.selectedId;
    setZoomLabel(`${r.zoom.toFixed(1)}×`);
  };

  const adjustZoom = (delta: number) => {
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cameraRef.current.targetZoom + delta));
    cameraRef.current.targetZoom = next;
    cameraRef.current.autoSpin = next <= 1.05 && activeRegion === 'all' && !cameraRef.current.selectedId;
    setZoomLabel(`${next.toFixed(1)}×`);
  };

  const resetView = () => {
    setSelectedPort(null);
    setHoveredTip(null);
    setActiveRegion('all');
    setActiveDivision('all');
    setSearchOpen(false);
    cameraRef.current.targetLon = -106;
    cameraRef.current.targetLat = 4;
    cameraRef.current.targetZoom = 1.0;
    cameraRef.current.autoSpin = true;
    setZoomLabel('1.0×');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rotLon = -106;
    let rotLat = 4;
    let zoom = 1.0;
    let velLon = 0;
    let velLat = 0;
    let dragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;
    const startTime = performance.now();

    const projection = geoOrthographic().clipAngle(90).precision(0.6);
    const path = geoPath(projection, ctx);

    let lastRenderedPorts: { port: GlobePort; x: number; y: number }[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const pw = parent?.clientWidth || 480;
      const isNarrow = window.innerWidth < 640;
      const size = isNarrow ? Math.min(Math.max(280, pw - 8), 380) : Math.min(pw, 560);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return size;
    };

    let logicalSize = resize();
    let drawNowRef = (_now: number) => {};
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      logicalSize = resize();
      drawNowRef(performance.now());
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const isFront = (lon: number, lat: number) => {
      const rad = Math.PI / 180;
      const lam = lon * rad;
      const phi = lat * rad;
      const lam0 = -rotLon * rad;
      const phi0 = -rotLat * rad;
      const cosc =
        Math.sin(phi0) * Math.sin(phi) +
        Math.cos(phi0) * Math.cos(phi) * Math.cos(lam - lam0);
      return cosc > 0.04;
    };

    const drawFrame = (now: number) => {
      const elapsed = Math.max(0, (now - startTime) * 0.001);
      // Match Tradevance OS Tailwind `dark` class
      const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');
      const cam = cameraRef.current;
      const divFilter = cam.division;
      const size = logicalSize;
      const cx = size / 2;
      const cy = size / 2;
      const baseRadius = size * 0.4;
      const radius = baseRadius * zoom;

      zoom += (cam.targetZoom - zoom) * 0.11;

      if (!dragging) {
        if (cam.autoSpin && !reducedMotion && !cam.selectedId) {
          cam.targetLon -= 0.1;
          rotLon = cam.targetLon;
          rotLat += (cam.targetLat - rotLat) * 0.08;
        } else {
          const dLon = ((cam.targetLon - rotLon + 540) % 360) - 180;
          if (Math.abs(velLon) > 0.01 || Math.abs(velLat) > 0.01) {
            rotLon += velLon;
            rotLat = Math.max(-62, Math.min(62, rotLat + velLat));
            cam.targetLon = rotLon;
            cam.targetLat = rotLat;
            velLon *= 0.9;
            velLat *= 0.9;
          } else {
            rotLon += dLon * 0.085;
            rotLat += (cam.targetLat - rotLat) * 0.085;
          }
        }
      }

      projection.scale(radius).translate([cx, cy]).rotate([rotLon, rotLat, 0]);
      ctx.clearRect(0, 0, size, size);

      // 1. Ambient outer atmospheric halo (Champagne Gold + Obsidian Navy)
      const haloR = Math.min(size * 0.5, baseRadius * 1.24);
      const halo = ctx.createRadialGradient(cx, cy, baseRadius * 0.65, cx, cy, haloR);
      if (isDark) {
        halo.addColorStop(0, 'rgba(216, 182, 92, 0.22)');
        halo.addColorStop(0.5, 'rgba(24, 52, 104, 0.26)');
        halo.addColorStop(1, 'rgba(5, 8, 15, 0)');
      } else {
        halo.addColorStop(0, 'rgba(15, 29, 58, 0.22)');
        halo.addColorStop(0.52, 'rgba(216, 182, 92, 0.18)');
        halo.addColorStop(1, 'rgba(216, 182, 92, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Clip zoomed globe smoothly inside circular viewport lens
      const viewR = baseRadius * 1.1;
      ctx.save();
      if (zoom > 1.08) {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(viewR, radius), 0, Math.PI * 2);
        ctx.clip();
      }

      // 2. Dotted compass ring (unzoomed)
      if (zoom < 1.16) {
        ctx.save();
        ctx.strokeStyle = isDark ? 'rgba(232, 204, 124, 0.24)' : 'rgba(138, 95, 12, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 1.11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Obsidian Navy 3D Ocean Sphere
      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.3,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      if (isDark) {
        oceanGrad.addColorStop(0, '#162b50');
        oceanGrad.addColorStop(0.54, '#0a1428');
        oceanGrad.addColorStop(1, '#05080f');
      } else {
        oceanGrad.addColorStop(0, '#1f3b6a');
        oceanGrad.addColorStop(0.56, '#0f2244');
        oceanGrad.addColorStop(1, '#060f20');
      }
      ctx.fillStyle = oceanGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Clip map interior to sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // 4. Graticule
      ctx.beginPath();
      path(graticuleGeo);
      ctx.strokeStyle = 'rgba(160, 196, 240, 0.095)';
      ctx.lineWidth = 0.55;
      ctx.stroke();

      // 5. Real-world landmass brushed Champagne Gold fill
      const landGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      landGrad.addColorStop(0, 'rgba(235, 208, 130, 0.42)');
      landGrad.addColorStop(0.5, 'rgba(216, 182, 92, 0.31)');
      landGrad.addColorStop(1, 'rgba(156, 121, 34, 0.24)');
      ctx.beginPath();
      path(landGeo);
      ctx.fillStyle = landGrad;
      ctx.fill();

      // 6. Subtle country borders
      ctx.beginPath();
      path(bordersGeo);
      ctx.strokeStyle = 'rgba(240, 219, 155, 0.24)';
      ctx.lineWidth = 0.55;
      ctx.stroke();

      // 7. Crisp Champagne Gold coastline outlines
      ctx.beginPath();
      path(landGeo);
      ctx.strokeStyle = 'rgba(236, 210, 132, 0.94)';
      ctx.lineWidth = zoom > 1.8 ? 1.15 : 0.95;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 8. Great-circle maritime routes
      const selId = cam.selectedId;
      const activePortIds = new Set<string>();
      for (let i = 0; i < TRADE_ARCS.length; i++) {
        const arc = TRADE_ARCS[i];
        const matchesDiv = divFilter === 'all' || arc.divisions.includes(divFilter);
        if (matchesDiv) {
          activePortIds.add(arc.from.id);
          activePortIds.add(arc.to.id);
        }
        const connected = selId ? arc.from.id === selId || arc.to.id === selId : true;
        const highlighted = matchesDiv && connected;

        ctx.beginPath();
        path(arc.geo);
        if (!matchesDiv) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
          ctx.lineWidth = 0.45;
        } else if (selId && connected) {
          ctx.strokeStyle =
            divFilter !== 'all'
              ? DIVISION_STROKE[divFilter].line
              : 'rgba(245, 224, 152, 0.96)';
          ctx.lineWidth = 2.1;
        } else if (selId && !connected) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
          ctx.lineWidth = 0.55;
        } else if (divFilter !== 'all') {
          ctx.strokeStyle = DIVISION_STROKE[divFilter].line;
          ctx.lineWidth = 1.45;
        } else {
          ctx.strokeStyle = arc.isPrimary
            ? 'rgba(232, 204, 124, 0.62)'
            : 'rgba(56, 189, 248, 0.34)';
          ctx.lineWidth = arc.isPrimary ? 1.2 : 0.82;
        }
        ctx.stroke();

        // Moving cargo telemetry pulse packets
        const showPulse =
          !reducedMotion &&
          highlighted &&
          (Boolean(selId) || divFilter !== 'all' || arc.isPrimary || i % 2 === 0);
        if (showPulse) {
          const rawT = elapsed * arc.speed + arc.phase;
          const t = ((rawT % 1) + 1) % 1;
          const idx = Math.max(
            0,
            Math.min(arc.coords.length - 1, Math.floor(t * (arc.coords.length - 1)))
          );
          const pt = arc.coords[idx];
          if (pt && isFront(pt[0], pt[1])) {
            const xy = projection(pt);
            if (xy) {
              const pulseR = selId || divFilter !== 'all' ? 7.2 : 5.8;
              const g = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], pulseR);
              g.addColorStop(0, 'rgba(255, 252, 238, 1)');
              g.addColorStop(
                0.45,
                divFilter !== 'all'
                  ? DIVISION_STROKE[divFilter].glow
                  : selId || arc.isPrimary
                  ? 'rgba(216, 182, 92, 0.88)'
                  : 'rgba(56, 189, 248, 0.72)'
              );
              g.addColorStop(1, 'rgba(216, 182, 92, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(xy[0], xy[1], pulseR, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      ctx.restore(); // sphere clip

      // 9. Port markers
      const visiblePorts: { port: GlobePort; x: number; y: number; active: boolean }[] = [];
      for (const port of PORTS) {
        if (!isFront(port.lon, port.lat)) continue;
        const xy = projection([port.lon, port.lat]);
        if (!xy) continue;
        const [x, y] = xy;
        if (Math.hypot(x - cx, y - cy) > Math.min(viewR, radius) - 2) continue;
        const active = divFilter === 'all' || activePortIds.has(port.id) || port.id === selId;
        visiblePorts.push({ port, x, y, active });
      }
      lastRenderedPorts = visiblePorts.map(({ port, x, y }) => ({ port, x, y }));

      for (const { port, x, y, active } of visiblePorts) {
        const isSel = port.id === selId;
        ctx.save();
        if (!active) ctx.globalAlpha = 0.24;
        if (port.kind === 'hq' || isSel) {
          const pulse = reducedMotion ? 0.35 : (((elapsed * 0.85) % 1) + 1) % 1;
          ctx.strokeStyle = isSel
            ? `rgba(245, 224, 152, ${(1 - pulse) * 0.95})`
            : `rgba(216, 182, 92, ${(1 - pulse) * 0.9})`;
          ctx.lineWidth = isSel ? 2.1 : 1.5;
          ctx.beginPath();
          ctx.arc(x, y, 5 + pulse * 19, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = isSel ? '#ffffff' : '#fff8dc';
          ctx.beginPath();
          ctx.arc(x, y, isSel ? 5.2 : 4.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (port.kind === 'pol') {
          ctx.fillStyle = '#d8b65c';
          ctx.beginPath();
          ctx.arc(x, y, zoom > 1.8 ? 3.8 : 2.75, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(5, 8, 15, 0.8)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(x, y, zoom > 1.8 ? 3.3 : 2.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(5, 8, 15, 0.65)';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 10. Adaptive collision-free monospace labels
      visiblePorts.sort((a, b) => {
        if (a.port.id === selId) return -1;
        if (b.port.id === selId) return 1;
        if (a.active !== b.active) return a.active ? -1 : 1;
        return b.port.priority - a.port.priority;
      });
      const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
      for (const { port, x, y, active } of visiblePorts) {
        if (!active && !port.id.includes('jakarta')) continue;
        if (zoom < 1.5 && port.priority < 56 && size < 440) continue;
        const isSel = port.id === selId;
        ctx.font =
          port.kind === 'hq' || isSel
            ? '700 9.5px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
            : zoom > 1.9
            ? '600 8.6px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
            : '600 7.9px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
        const tw = ctx.measureText(port.name).width;
        const padX = isSel || port.kind === 'hq' ? 10 : 6;
        const h = isSel || port.kind === 'hq' ? 14.5 : 12;
        const box = { x1: x + 6, y1: y - h / 2, x2: x + 6 + tw + padX, y2: y + h / 2 };

        const collides = placedBoxes.some(
          (b) => !(box.x2 + 2 < b.x1 || box.x1 > b.x2 + 2 || box.y2 + 1 < b.y1 || box.y1 > b.y2 + 1)
        );
        if (collides && !isSel) continue;
        if (box.x2 > size - 4 || box.x1 < 4 || box.y1 < 4 || box.y2 > size - 4) continue;

        placedBoxes.push(box);
        ctx.fillStyle = isSel
          ? 'rgba(216, 182, 92, 0.96)'
          : port.kind === 'hq'
          ? 'rgba(5, 8, 15, 0.88)'
          : 'rgba(5, 8, 15, 0.74)';
        ctx.fillRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1);
        ctx.fillStyle = isSel
          ? '#05080f'
          : port.kind === 'hq'
          ? '#ebd082'
          : port.kind === 'pol'
          ? '#fde68a'
          : '#e0f2fe';
        ctx.fillText(port.name, box.x1 + (isSel || port.kind === 'hq' ? 5 : 3), y + 3);
      }

      ctx.restore(); // viewport clip

      // 11. Outer Fresnel rim
      ctx.strokeStyle = isDark ? 'rgba(216, 182, 92, 0.5)' : 'rgba(216, 182, 92, 0.62)';
      ctx.lineWidth = zoom > 1.08 ? 1.8 : 1.35;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(viewR, radius), 0, Math.PI * 2);
      ctx.stroke();

      // 12. Tilted 3D Orbital Telemetry Rings (unzoomed hero ambience)
      if (zoom < 1.25) {
        const drawOrbitRing = (
          rx: number,
          ry: number,
          tilt: number,
          speed: number,
          color: string,
          satColor: string
        ) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tilt);
          ctx.strokeStyle = color;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (!reducedMotion) {
            const ang = elapsed * speed;
            const sx = Math.cos(ang) * rx;
            const sy = Math.sin(ang) * ry;
            const sGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 7);
            sGlow.addColorStop(0, 'rgba(255, 250, 224, 1)');
            sGlow.addColorStop(0.45, satColor);
            sGlow.addColorStop(1, 'rgba(216, 182, 92, 0)');
            ctx.fillStyle = sGlow;
            ctx.beginPath();
            ctx.arc(sx, sy, 7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        };
        drawOrbitRing(
          baseRadius * 1.22,
          baseRadius * 0.34,
          -0.34,
          0.42,
          isDark ? 'rgba(216, 182, 92, 0.22)' : 'rgba(138, 95, 12, 0.28)',
          'rgba(216, 182, 92, 0.85)'
        );
        drawOrbitRing(
          baseRadius * 1.16,
          baseRadius * 0.25,
          0.56,
          -0.31,
          isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(15, 32, 68, 0.22)',
          'rgba(56, 189, 248, 0.78)'
        );
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let prevPinchDist: number | null = null;
    let pinchHappened = false;
    let lastTapAt = 0;
    let lastZoomHudText = '1.0×';

    const syncZoomHud = (val: number) => {
      const txt = `${val.toFixed(1)}×`;
      if (txt !== lastZoomHudText) {
        lastZoomHudText = txt;
        setZoomLabel(txt);
      }
    };

    const getPinchDist = () => {
      const pts = Array.from(pointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') e.preventDefault();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture?.(e.pointerId);
      cameraRef.current.autoSpin = false;

      if (pointers.size === 1) {
        dragging = true;
        pinchHappened = false;
        prevPinchDist = null;
        dragDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        velLon = 0;
        velLat = 0;
      } else if (pointers.size >= 2) {
        dragging = false;
        pinchHappened = true;
        velLon = 0;
        velLat = 0;
        prevPinchDist = getPinchDist();
        setHoveredTip(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Two-finger pinch-to-zoom
      if (pointers.size >= 2) {
        if (e.cancelable) e.preventDefault();
        const dist = getPinchDist();
        if (dist !== null && prevPinchDist !== null && prevPinchDist > 8) {
          const ratio = dist / prevPinchDist;
          const next = Math.max(
            MIN_ZOOM,
            Math.min(MAX_ZOOM, cameraRef.current.targetZoom * ratio)
          );
          cameraRef.current.targetZoom = next;
          cameraRef.current.autoSpin = false;
          syncZoomHud(next);
        }
        prevPinchDist = dist;
        return;
      }

      if (!dragging) {
        if (e.pointerType === 'mouse') {
          const rect = canvas.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          let hit: { port: GlobePort; x: number; y: number } | null = null;
          let minDist = 14;
          for (const p of lastRenderedPorts) {
            const d = Math.hypot(p.x - mx, p.y - my);
            if (d < minDist) {
              minDist = d;
              hit = p;
            }
          }
          canvas.style.cursor = hit ? 'pointer' : 'grab';
          if (hit && hit.port.id !== cameraRef.current.selectedId) {
            const wrapRect = canvas.parentElement?.getBoundingClientRect();
            const offsetX = wrapRect ? rect.left - wrapRect.left + hit.x : hit.x;
            const offsetY = wrapRect ? rect.top - wrapRect.top + hit.y : hit.y;
            setHoveredTip({ port: hit.port, x: offsetX, y: offsetY });
          } else {
            setHoveredTip(null);
          }
        }
        return;
      }

      setHoveredTip(null);
      if (e.pointerType === 'touch' && e.cancelable) e.preventDefault();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      const sens = (e.pointerType === 'touch' ? 0.44 : 0.34) / Math.max(1, zoom * 0.85);
      velLon = dx * sens;
      velLat = -dy * sens;
      rotLon += velLon;
      rotLat = Math.max(-62, Math.min(62, rotLat + velLat));
      cameraRef.current.targetLon = rotLon;
      cameraRef.current.targetLat = rotLat;
    };

    const onPointerUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      canvas.releasePointerCapture?.(e.pointerId);

      if (pointers.size >= 2) {
        prevPinchDist = getPinchDist();
        return;
      }
      if (pointers.size === 1) {
        const rem = Array.from(pointers.values())[0];
        lastX = rem.x;
        lastY = rem.y;
        dragging = true;
        prevPinchDist = null;
        return;
      }

      dragging = false;
      prevPinchDist = null;

      if (!pinchHappened && dragDist < 8) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const tapRadius = e.pointerType === 'touch' ? 24 : 16;
        let closest: { port: GlobePort; d: number } | null = null;
        for (const p of lastRenderedPorts) {
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d < tapRadius && (!closest || d < closest.d)) {
            closest = { port: p.port, d };
          }
        }
        if (closest) {
          setSelectedPort(closest.port);
          setHoveredTip(null);
          cameraRef.current.targetLon = -closest.port.lon;
          cameraRef.current.targetLat = -closest.port.lat;
          cameraRef.current.autoSpin = false;
          lastTapAt = 0;
        } else {
          const now = Date.now();
          if (now - lastTapAt < 300) {
            const next = cameraRef.current.targetZoom > 1.4 ? 1.0 : 2.2;
            cameraRef.current.targetZoom = next;
            cameraRef.current.autoSpin = next <= 1.05 && !cameraRef.current.selectedId;
            syncZoomHud(next);
            lastTapAt = 0;
          } else {
            lastTapAt = now;
          }
        }
      }
      pinchHappened = false;
    };

    const onPointerLeave = () => {
      if (!dragging) setHoveredTip(null);
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.3 : -0.3;
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cameraRef.current.targetZoom + delta));
      cameraRef.current.targetZoom = next;
      cameraRef.current.autoSpin = false;
      syncZoomHud(next);
    };

    const preventGesture = (ev: Event) => ev.preventDefault();

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('gesturestart', preventGesture, { passive: false });
    canvas.addEventListener('gesturechange', preventGesture, { passive: false });

    drawNowRef = drawFrame;
    drawFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('gesturestart', preventGesture);
      canvas.removeEventListener('gesturechange', preventGesture);
    };
  }, []);

  const shortPortName = selectedPort ? selectedPort.name.replace(/\s*\(.*?\)/, '') : '';

  const handlePrimaryCta = () => {
    if (!selectedPort) return;
    const role = selectedPort.kind === 'pod' ? 'Buyer' : 'Seller';
    trackGlobeCta(
      role === 'Buyer' ? 'launch_rfq' : 'register_supply',
      selectedPort.name,
      role
    );
    const params = new URLSearchParams({
      mode: 'signup',
      role,
      port: `${selectedPort.name}, ${selectedPort.country}`,
    });
    if (activeDivision !== 'all') params.set('division', activeDivision);
    navigate(`/login?${params.toString()}`);
  };

  return (
    <div className={`${styles.wrapper} ${className}`} data-no-translate="true">
      <div className={styles.canvasWrap}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          aria-label="Interactive zoomable 3D Earth trade corridor map with real coastlines, division filters, local port clock, freight estimates, and global B2B hubs"
        />

        {!selectedPort && (
          <div className={styles.hintBadge}>
            {lang === 'en' ? 'Drag · Pinch · Tap Port' : 'Geser · Cubit · Ketuk Port'}
          </div>
        )}

        {hoveredTip && !selectedPort && (
          <div
            className={styles.hoverTip}
            style={{ left: `${hoveredTip.x}px`, top: `${hoveredTip.y}px` }}
          >
            {hoveredTip.port.name}
            <span className={styles.hoverTipSub}>
              {hoveredTip.port.country} · {hoveredTip.port.kind.toUpperCase()}
            </span>
          </div>
        )}

        {selectedPort && (
          <div className={styles.portCard} id="globe-port-detail-card" role="status">
            <div className={styles.portCardHead}>
              <div className="min-w-0">
                <div className={styles.portBadgeRow}>
                  <span className={`${styles.portKind} ${styles[`kind_${selectedPort.kind}`]}`}>
                    {selectedPort.kind === 'hq'
                      ? 'HQ · POL'
                      : selectedPort.kind === 'pol'
                      ? 'LOADING PORT'
                      : 'DESTINATION HUB'}
                  </span>
                  {localClock && (
                    <span className={styles.portClock} id="globe-port-local-clock">
                      <Clock size={10} />
                      {localClock}
                    </span>
                  )}
                </div>
                <div className={styles.portName}>{selectedPort.name}</div>
                <div className={styles.portMeta}>
                  {selectedPort.country} · {linkedRoutes.length}{' '}
                  {lang === 'en' ? 'corridors shown' : 'rute ditampilkan'}
                </div>
              </div>
              <button
                type="button"
                className={styles.closePort}
                onClick={() => setSelectedPort(null)}
                aria-label="Close port details"
              >
                <X size={13} />
              </button>
            </div>

            <div className={styles.portFocus}>
              {lang === 'en' ? selectedPort.focusEn : selectedPort.focusId}
            </div>

            {linkedRoutes.length > 0 && (
              <div className={styles.corridorBox} id="globe-port-transit-list">
                <div className={styles.corridorHead}>
                  <span>
                    {lang === 'en'
                      ? 'Indicative Transit & Freight'
                      : 'Transit & Ongkos Indikatif'}
                  </span>
                  <span>{lang === 'en' ? 'Tap to jump' : 'Ketuk rute'}</span>
                </div>
                {linkedRoutes.slice(0, 4).map((r) => (
                  <button
                    key={r.peer.id}
                    type="button"
                    className={styles.corridorRow}
                    onClick={() => focusPort(r.peer)}
                  >
                    <span className={styles.corridorTarget}>
                      → {r.peer.name.replace(/\s*\(.*?\)/, '')}
                    </span>
                    <span className={styles.corridorMeta}>
                      {r.transitDays}
                      {r.estFreightUsd ? ` · ~$${r.estFreightUsd}/MT` : ''} · {r.incoterms}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className={styles.portNote}>
              {lang === 'en'
                ? 'Indicative sea transit & freight model — subject to carrier schedule, contract & KYB verification.'
                : 'Estimasi pelayaran & ongkos indikatif — tunduk pada jadwal kapal, kontrak & verifikasi KYB.'}
            </div>

            <div className={styles.portActions}>
              <button
                type="button"
                onClick={handlePrimaryCta}
                className={styles.portCta}
                id="globe-port-inquire-cta"
              >
                {selectedPort.kind === 'pod'
                  ? lang === 'en'
                    ? `Launch RFQ · ${shortPortName}`
                    : `Ajukan RFQ · ${shortPortName}`
                  : lang === 'en'
                  ? `Register Supply · ${shortPortName}`
                  : `Daftar Pasokan · ${shortPortName}`}
                <ArrowRight size={12} />
              </button>
              {onUseCorridor && (
                <button
                  type="button"
                  onClick={() => {
                    trackGlobeCta('prefill_ai_intake', selectedPort.name);
                    onUseCorridor(selectedPort.sampleDemand, selectedPort);
                  }}
                  className={styles.portSecondaryCta}
                  title={lang === 'en' ? 'Load corridor demand into AI Intake' : 'Muat rute ke AI Intake'}
                >
                  <Sparkles size={11} />
                  {lang === 'en' ? 'AI Intake' : 'AI Intake'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Expandable Port Search Bar */}
      {searchOpen && (
        <div className={styles.searchWrap}>
          <div className={styles.searchInputRow}>
            <Search size={13} className="opacity-70 shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Search port, country, or commodity (e.g. Mundra, CPO, Lagos)...'
                  : 'Cari pelabuhan, negara, atau komoditas (mis. Mundra, CPO, Lagos)...'
              }
              className={styles.searchInput}
            />
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
              }}
              aria-label="Close port search"
              className="opacity-70 hover:opacity-100"
            >
              <X size={13} />
            </button>
          </div>
          <div className={styles.searchResults}>
            {filteredPorts.length === 0 ? (
              <div className="px-3 py-2 text-[11px] opacity-60">
                {lang === 'en' ? 'No matching ports.' : 'Pelabuhan tidak ditemukan.'}
              </div>
            ) : (
              filteredPorts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.searchItem}
                  onClick={() => focusPort(p, 2.0)}
                >
                  <span className="truncate font-medium">{p.name}</span>
                  <span className={styles.searchItemCountry}>
                    {p.country} · {p.kind.toUpperCase()}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Commodity Division Route Filter */}
      <div className={styles.divisionBar} aria-label="Filter trade routes by commodity division">
        {DIVISION_FILTERS.map((d) => (
          <button
            key={d.id}
            type="button"
            id={`globe-filter-${d.id}`}
            onClick={() => {
              setActiveDivision(d.id);
              trackGlobeFilter(d.id);
            }}
            className={`${styles.divPill} ${activeDivision === d.id ? styles.divPillActive : ''}`}
          >
            {d.dotColor && (
              <span className={styles.divDot} style={{ backgroundColor: d.dotColor }} />
            )}
            {lang === 'en' ? d.labelEn : d.labelId}
          </button>
        ))}
      </div>

      {/* Interactive Region Jump + Port Search + Zoom Controls */}
      <div className={styles.controlsBar} aria-label="3D Earth navigation and zoom controls">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            id={`globe-region-${r.id}`}
            onClick={() => jumpRegion(r)}
            className={`${styles.ctrlBtn} ${activeRegion === r.id ? styles.ctrlBtnActive : ''}`}
          >
            {r.label}
          </button>
        ))}

        <span className={styles.zoomGroup}>
          <button
            type="button"
            id="globe-search-toggle"
            className={styles.zoomIconBtn}
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search ports"
            title={lang === 'en' ? 'Find port' : 'Cari pelabuhan'}
          >
            <Search size={12} />
          </button>
          <button
            type="button"
            id="globe-zoom-out"
            className={styles.zoomIconBtn}
            onClick={() => adjustZoom(-0.45)}
            aria-label="Zoom out globe"
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <span className={styles.zoomReadout}>{zoomLabel}</span>
          <button
            type="button"
            id="globe-zoom-in"
            className={styles.zoomIconBtn}
            onClick={() => adjustZoom(0.45)}
            aria-label="Zoom in globe"
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            id="globe-zoom-reset"
            className={styles.zoomIconBtn}
            onClick={resetView}
            aria-label="Reset globe view"
            title="Reset"
          >
            <RotateCcw size={12} />
          </button>
        </span>
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.dotPol} />
          POL (ID) · {POL_COUNT}
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dotPod} />
          POD Hubs · {POD_COUNT}
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dotActive} />
          {activeRouteCount} {lang === 'en' ? 'Routes' : 'Rute'}
        </span>
      </div>
    </div>
  );
}
