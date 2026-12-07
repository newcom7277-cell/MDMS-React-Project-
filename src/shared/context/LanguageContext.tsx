import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "en" | "hi";

const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.dashboard": "Dashboard",
    "nav.myMeters": "My Meters",
    "nav.consumption": "Consumption",
    "nav.myBills": "My Bills",
    "nav.myPayments": "My Payments",
    "nav.notifications": "Notifications",
    "nav.alerts": "Alerts",
    "nav.profileSecurity": "Profile & Security",
    "nav.zoneDashboard": "Zone Dashboard",
    "nav.meters": "Meters",
    "nav.customers": "Customers",
    "nav.reportsCsv": "Reports & CSV",
    "nav.zoneSettings": "Zone Settings",
    "nav.enterpriseOverview": "Enterprise Overview",
    "nav.zonesMap": "Zones & Map",
    "nav.usersRoles": "Users & Roles",
    "nav.auditLogs": "Audit Logs",
    "nav.enterpriseSettings": "Enterprise Settings",
    "nav.reports": "Reports",
    "common.logout": "Logout",
    "common.whiteTheme": "White",
    "common.blackTheme": "Black",
  },
  hi: {
    "nav.dashboard": "डैशबोर्ड",
    "nav.myMeters": "मेरे मीटर",
    "nav.consumption": "खपत",
    "nav.myBills": "मेरे बिल",
    "nav.myPayments": "मेरे भुगतान",
    "nav.notifications": "सूचनाएं",
    "nav.alerts": "अलर्ट",
    "nav.profileSecurity": "प्रोफ़ाइल और सुरक्षा",
    "nav.zoneDashboard": "ज़ोन डैशबोर्ड",
    "nav.meters": "मीटर",
    "nav.customers": "ग्राहक",
    "nav.reportsCsv": "रिपोर्ट और CSV",
    "nav.zoneSettings": "ज़ोन सेटिंग्स",
    "nav.enterpriseOverview": "एंटरप्राइज़ अवलोकन",
    "nav.zonesMap": "ज़ोन और मानचित्र",
    "nav.usersRoles": "उपयोगकर्ता और भूमिकाएं",
    "nav.auditLogs": "ऑडिट लॉग",
    "nav.enterpriseSettings": "एंटरप्राइज़ सेटिंग्स",
    "nav.reports": "रिपोर्ट",
    "common.logout": "लॉगआउट",
    "common.whiteTheme": "सफ़ेद",
    "common.blackTheme": "काला",
  },
};

// Full-page English -> Hindi phrase dictionary for automatic DOM translation
const phraseMap: Record<string, string> = {
  "Dashboard": "डैशबोर्ड",
  "My Meters": "मेरे मीटर",
  "Consumption": "खपत",
  "My Bills": "मेरे बिल",
  "My Payments": "मेरे भुगतान",
  "Notifications": "सूचनाएं",
  "Alerts": "अलर्ट",
  "Profile & Security": "प्रोफ़ाइल और सुरक्षा",
  "Zone Dashboard": "ज़ोन डैशबोर्ड",
  "Meters": "मीटर",
  "Customers": "ग्राहक",
  "Reports & CSV": "रिपोर्ट और CSV",
  "Zone Settings": "ज़ोन सेटिंग्स",
  "Enterprise Overview": "एंटरप्राइज़ अवलोकन",
  "Zones & Map": "ज़ोन और मानचित्र",
  "Users & Roles": "उपयोगकर्ता और भूमिकाएं",
  "Audit Logs": "ऑडिट लॉग",
  "Enterprise Settings": "एंटरप्राइज़ सेटिंग्स",
  "Reports": "रिपोर्ट",
  "Logout": "लॉगआउट",
  "Smart Grid Portal": "स्मार्ट ग्रिड पोर्टल",
  "Customer Portal": "ग्राहक पोर्टल",
  "Enterprise Admin": "एंटरप्राइज़ एडमिन",
  "Total Meters": "कुल मीटर",
  "Total Customers": "कुल ग्राहक",
  "Current Month Bill": "वर्तमान माह का बिल",
  "Outstanding Balance": "बकाया राशि",
  "Last Payment": "अंतिम भुगतान",
  "Primary Meter": "प्राथमिक मीटर",
  "Meter ID": "मीटर आईडी",
  "Latest Reading": "नवीनतम रीडिंग",
  "Tariff": "टैरिफ",
  "Last Reading Date": "अंतिम रीडिंग तिथि",
  "Electricity Consumption Analytics": "बिजली खपत विश्लेषण",
  "Active": "सक्रिय",
  "Deactivated": "निष्क्रिय",
  "Paid": "भुगतान किया गया",
  "Pending": "लंबित",
  "Overdue": "अतिदेय",
  "Acknowledged": "स्वीकृत",
  "Resolved": "समाधान किया गया",
  "Search": "खोजें",
  "Cancel": "रद्द करें",
  "Save": "सहेजें",
  "Delete": "हटाएं",
  "Add Customer": "ग्राहक जोड़ें",
  "Add Meter": "मीटर जोड़ें",
  "Add Zone": "ज़ोन जोड़ें",
  "Zone Customers": "ज़ोन ग्राहक",
  "Zone Alert & Threshold Settings": "ज़ोन अलर्ट और थ्रेशोल्ड सेटिंग्स",
  "Save Zone Settings": "ज़ोन सेटिंग्स सहेजें",
  "All Severities": "सभी गंभीरताएं",
  "All Statuses": "सभी स्थितियां",
  "Acknowledge": "स्वीकार करें",
  "Resolve": "समाधान करें",
  "No alerts found": "कोई अलर्ट नहीं मिला",
  "Loading...": "लोड हो रहा है...",
  "Mark all as read": "सभी को पढ़ा हुआ चिह्नित करें",
  "Total Payments": "कुल भुगतान",
  "Successful Payments": "सफल भुगतान",
  "Total Amount Paid": "कुल भुगतान राशि",
  "Payment History": "भुगतान इतिहास",
  "All Payment Methods": "सभी भुगतान विधियां",
  "Reset Filters": "फ़िल्टर रीसेट करें",
  "From Date": "आरंभ तिथि",
  "To Date": "समाप्ति तिथि",
  "View and track your electricity bill payment history.": "अपने बिजली बिल भुगतान इतिहास को देखें और ट्रैक करें।",
  "All payment transactions": "सभी भुगतान लेनदेन",
  "Payments completed successfully": "भुगतान सफलतापूर्वक पूर्ण हुए",
  "Total successful payment amount": "कुल सफल भुगतान राशि",
  "Search and filter your transactions.": "अपने लेनदेन खोजें और फ़िल्टर करें।",
  "Recent Bills": "हाल के बिल",
  "Recent Alerts": "हाल के अलर्ट",
  "View All Bills": "सभी बिल देखें",
  "View All Alerts": "सभी अलर्ट देखें",
  "All dues cleared": "सभी बकाया चुकाए गए",
};

const originalTextMap = new WeakMap<Text, string>();

function applyDomTranslation(lang: Language) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    if (textNode.parentElement?.closest("aside")) continue;
    const raw = textNode.nodeValue;
    if (!raw || !raw.trim()) continue;

    if (lang === "hi") {
      if (!originalTextMap.has(textNode)) {
        originalTextMap.set(textNode, raw);
      }
      const trimmed = raw.trim();
      if (phraseMap[trimmed]) {
        textNode.nodeValue = raw.replace(trimmed, phraseMap[trimmed]);
      }
    } else {
      const orig = originalTextMap.get(textNode);
      if (orig !== undefined) {
        textNode.nodeValue = orig;
      }
    }
  }
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("mdms_lang");
    return saved === "hi" ? "hi" : "en";
  });

  useEffect(() => {
    localStorage.setItem("mdms_lang", language);
    document.documentElement.lang = language;
    applyDomTranslation(language);

    if (language !== "hi") return;

    const observer = new MutationObserver(() => {
      applyDomTranslation("hi");
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "hi" : "en"));
  };

  const t = (key: string): string => {
    return translations[language][key] ?? translations.en[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
};
