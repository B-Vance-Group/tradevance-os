
const dict4 = {
  id: {
    "Solutions": "Solusi",
    "Resources": "Sumber Daya",
    "Company": "Perusahaan",
    "Sign In": "Masuk",
    "Create Account": "Buat Akun",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "PLATFORM PERDAGANGAN GLOBAL BERBASIS AI",
    "Smart Contract Executed": "Kontrak Pintar Dieksekusi",
    "Tradevance OS Protocol": "Protokol OS Tradevance",
    "Verified": "Terverifikasi",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "Jaringan Perdagangan Global AI"
  },
  zh: {
    "Solutions": "解决方案",
    "Resources": "资源",
    "Company": "公司",
    "Sign In": "登录",
    "Create Account": "创建帐户",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "AI 原生全球贸易平台",
    "Smart Contract Executed": "智能合约已执行",
    "Tradevance OS Protocol": "Tradevance OS 协议",
    "Verified": "已验证",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "AI 全球贸易网络"
  },
  es: {
    "Solutions": "Soluciones",
    "Resources": "Recursos",
    "Company": "Empresa",
    "Sign In": "Iniciar Sesión",
    "Create Account": "Crear Cuenta",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "PLATAFORMA COMERCIAL GLOBAL NATIVA DE IA",
    "Smart Contract Executed": "Contrato Inteligente Ejecutado",
    "Tradevance OS Protocol": "Protocolo OS Tradevance",
    "Verified": "Verificado",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "Red de Comercio Global de IA"
  },
  fr: {
    "Solutions": "Solutions",
    "Resources": "Ressources",
    "Company": "Entreprise",
    "Sign In": "Se Connecter",
    "Create Account": "Créer un Compte",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "PLATEFORME COMMERCIALE MONDIALE NATIVE D'IA",
    "Smart Contract Executed": "Contrat Intelligent Exécuté",
    "Tradevance OS Protocol": "Protocole OS Tradevance",
    "Verified": "Vérifié",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "Réseau de Commerce Mondial IA"
  },
  ar: {
    "Solutions": "الحلول",
    "Resources": "الموارد",
    "Company": "الشركة",
    "Sign In": "تسجيل الدخول",
    "Create Account": "إنشاء حساب",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "منصة التجارة العالمية القائمة على الذكاء الاصطناعي",
    "Smart Contract Executed": "تم تنفيذ العقد الذكي",
    "Tradevance OS Protocol": "بروتوكول نظام Tradevance",
    "Verified": "موثق",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "شبكة التجارة العالمية بالذكاء الاصطناعي"
  },
  ja: {
    "Solutions": "ソリューション",
    "Resources": "リソース",
    "Company": "会社",
    "Sign In": "サインイン",
    "Create Account": "アカウント作成",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "AIネイティブのグローバル取引プラットフォーム",
    "Smart Contract Executed": "スマートコントラクト実行済み",
    "Tradevance OS Protocol": "Tradevance OSプロトコル",
    "Verified": "検証済み",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "AIグローバルトレードネットワーク"
  },
  ko: {
    "Solutions": "솔루션",
    "Resources": "리소스",
    "Company": "회사",
    "Sign In": "로그인",
    "Create Account": "계정 생성",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "AI 네이티브 글로벌 무역 플랫폼",
    "Smart Contract Executed": "스마트 계약 실행됨",
    "Tradevance OS Protocol": "Tradevance OS 프로토콜",
    "Verified": "확인됨",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "AI 글로벌 무역 네트워크"
  },
  pt: {
    "Solutions": "Soluções",
    "Resources": "Recursos",
    "Company": "Empresa",
    "Sign In": "Entrar",
    "Create Account": "Criar Conta",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "PLATAFORMA DE COMÉRCIO GLOBAL NATIVA DE IA",
    "Smart Contract Executed": "Contrato Inteligente Executado",
    "Tradevance OS Protocol": "Protocolo OS Tradevance",
    "Verified": "Verificado",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "Rede Global de Comércio IA"
  },
  ru: {
    "Solutions": "Решения",
    "Resources": "Ресурсы",
    "Company": "Компания",
    "Sign In": "Войти",
    "Create Account": "Создать аккаунт",
    "AI-NATIVE GLOBAL TRADE PLATFORM": "ГЛОБАЛЬНАЯ ТОРГОВАЯ ПЛАТФОРМА НА БАЗЕ ИИ",
    "Smart Contract Executed": "Смарт-контракт выполнен",
    "Tradevance OS Protocol": "Протокол Tradevance OS",
    "Verified": "Верифицировано",
    "TRADEVANCE": "TRADEVANCE",
    "AI Global Trade Network": "ИИ Глобальная торговая сеть"
  }
};

const fs = require('fs');
const file = 'src/i18n.ts';
let content = fs.readFileSync(file, 'utf8');

const appendString = `
const newTranslations4 = ${JSON.stringify(dict4, null, 2)};
Object.keys(PUBLIC_STATIC).forEach(lang => {
  if (newTranslations4[lang]) {
    Object.assign(PUBLIC_STATIC[lang], newTranslations4[lang]);
  }
});
`;

if (!content.includes('newTranslations4')) {
  fs.writeFileSync(file, content + '\n' + appendString);
  console.log("Successfully appended newTranslations4 to i18n.ts");
} else {
  const baseContent = content.split('const newTranslations4 =')[0];
  fs.writeFileSync(file, baseContent + appendString);
  console.log("Successfully replaced newTranslations4 in i18n.ts");
}
