
const newTranslations2 = {
  id: {
    "Command Center": "Pusat Komando",
    "My Workspace": "Ruang Kerja Saya",
    "Trade Ecosystem": "Ekosistem Perdagangan",
    "Verification": "Verifikasi",
    "Buyers": "Pembeli",
    "Suppliers": "Pemasok",
    "Products": "Produk",
    "Trade Network": "Jaringan Perdagangan",
    "Opportunities": "Peluang",
    "Contracts": "Kontrak",
    "Intelligence": "Kecerdasan Data",
    "AI Trade Copilot": "AI Trade Copilot",
    "Market Intelligence": "Kecerdasan Pasar",
    "Search anything...": "Cari apa saja...",
    "Sign Out": "Keluar"
  },
  zh: {
    "Command Center": "指挥中心",
    "My Workspace": "我的工作区",
    "Trade Ecosystem": "贸易生态系统",
    "Verification": "验证",
    "Buyers": "买家",
    "Suppliers": "供应商",
    "Products": "产品",
    "Trade Network": "贸易网络",
    "Opportunities": "商机",
    "Contracts": "合同",
    "Intelligence": "情报",
    "AI Trade Copilot": "AI 贸易助手",
    "Market Intelligence": "市场情报",
    "Search anything...": "搜索任何内容...",
    "Sign Out": "登出"
  },
  es: {
    "Command Center": "Centro de Mando",
    "My Workspace": "Mi Espacio de Trabajo",
    "Trade Ecosystem": "Ecosistema Comercial",
    "Verification": "Verificación",
    "Buyers": "Compradores",
    "Suppliers": "Proveedores",
    "Products": "Productos",
    "Trade Network": "Red Comercial",
    "Opportunities": "Oportunidades",
    "Contracts": "Contratos",
    "Intelligence": "Inteligencia",
    "AI Trade Copilot": "Copiloto Comercial de IA",
    "Market Intelligence": "Inteligencia de Mercado",
    "Search anything...": "Buscar cualquier cosa...",
    "Sign Out": "Cerrar sesión"
  },
  fr: {
    "Command Center": "Centre de Commandement",
    "My Workspace": "Mon Espace de Travail",
    "Trade Ecosystem": "Écosystème Commercial",
    "Verification": "Vérification",
    "Buyers": "Acheteurs",
    "Suppliers": "Fournisseurs",
    "Products": "Produits",
    "Trade Network": "Réseau Commercial",
    "Opportunities": "Opportunités",
    "Contracts": "Contrats",
    "Intelligence": "Intelligence",
    "AI Trade Copilot": "Copilote Commercial IA",
    "Market Intelligence": "Intelligence de Marché",
    "Search anything...": "Rechercher...",
    "Sign Out": "Se déconnecter"
  },
  ar: {
    "Command Center": "مركز القيادة",
    "My Workspace": "مساحة العمل الخاصة بي",
    "Trade Ecosystem": "نظام التجارة البيئي",
    "Verification": "التحقق",
    "Buyers": "المشترين",
    "Suppliers": "الموردين",
    "Products": "المنتجات",
    "Trade Network": "شبكة التجارة",
    "Opportunities": "الفرص",
    "Contracts": "العقود",
    "Intelligence": "الذكاء",
    "AI Trade Copilot": "مساعد الذكاء الاصطناعي",
    "Market Intelligence": "ذكاء السوق",
    "Search anything...": "ابحث عن أي شيء...",
    "Sign Out": "تسجيل خروج"
  },
  ja: {
    "Command Center": "コマンドセンター",
    "My Workspace": "マイワークスペース",
    "Trade Ecosystem": "取引エコシステム",
    "Verification": "検証",
    "Buyers": "バイヤー",
    "Suppliers": "サプライヤー",
    "Products": "製品",
    "Trade Network": "取引ネットワーク",
    "Opportunities": "機会",
    "Contracts": "契約",
    "Intelligence": "インテリジェンス",
    "AI Trade Copilot": "AI 取引コパイロット",
    "Market Intelligence": "市場インテリジェンス",
    "Search anything...": "何かを検索...",
    "Sign Out": "サインアウト"
  },
  ko: {
    "Command Center": "지휘 센터",
    "My Workspace": "내 작업 공간",
    "Trade Ecosystem": "무역 생태계",
    "Verification": "확인",
    "Buyers": "구매자",
    "Suppliers": "공급업체",
    "Products": "제품",
    "Trade Network": "무역 네트워크",
    "Opportunities": "기회",
    "Contracts": "계약",
    "Intelligence": "인텔리전스",
    "AI Trade Copilot": "AI 무역 부조종사",
    "Market Intelligence": "시장 인텔리전스",
    "Search anything...": "검색...",
    "Sign Out": "로그아웃"
  },
  pt: {
    "Command Center": "Centro de Comando",
    "My Workspace": "Meu Espaço de Trabalho",
    "Trade Ecosystem": "Ecossistema Comercial",
    "Verification": "Verificação",
    "Buyers": "Compradores",
    "Suppliers": "Fornecedores",
    "Products": "Produtos",
    "Trade Network": "Rede Comercial",
    "Opportunities": "Oportunidades",
    "Contracts": "Contratos",
    "Intelligence": "Inteligência",
    "AI Trade Copilot": "Copiloto Comercial de IA",
    "Market Intelligence": "Inteligência de Mercado",
    "Search anything...": "Pesquisar...",
    "Sign Out": "Sair"
  },
  ru: {
    "Command Center": "Командный центр",
    "My Workspace": "Моя рабочая область",
    "Trade Ecosystem": "Торговая экосистема",
    "Verification": "Верификация",
    "Buyers": "Покупатели",
    "Suppliers": "Поставщики",
    "Products": "Товары",
    "Trade Network": "Торговая сеть",
    "Opportunities": "Возможности",
    "Contracts": "Контракты",
    "Intelligence": "Интеллект",
    "AI Trade Copilot": "ИИ Торговый Помощник",
    "Market Intelligence": "Анализ рынка",
    "Search anything...": "Искать что угодно...",
    "Sign Out": "Выйти"
  }
};

const fs = require('fs');
const file = 'src/i18n.ts';
let content = fs.readFileSync(file, 'utf8');

const appendString = `
const newTranslations2 = ${JSON.stringify(newTranslations2, null, 2)};
Object.keys(PUBLIC_STATIC).forEach(lang => {
  if (newTranslations2[lang]) {
    Object.assign(PUBLIC_STATIC[lang], newTranslations2[lang]);
  }
});
`;

if (!content.includes('newTranslations2')) {
  fs.writeFileSync(file, content + '\n' + appendString);
  console.log("Successfully appended newTranslations2 to i18n.ts");
} else {
  const baseContent = content.split('const newTranslations2 =')[0];
  fs.writeFileSync(file, baseContent + appendString);
  console.log("Successfully replaced newTranslations2 in i18n.ts");
}
