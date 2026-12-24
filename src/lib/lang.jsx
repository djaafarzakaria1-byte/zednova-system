import { createContext, useContext, useEffect, useState } from "react";

const LangContext = createContext({
  lang: "ar",
  isEn: false,
  setLang() {},
  tr: (ar) => ar,
});

const STORAGE_KEY = "zednova_lang";

export function LangProvider({ children }) {
  const [lang, setLangState] = useState("ar");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ar") setLangState(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "en" ? "ltr" : "rtl";
    return () => {
      root.lang = "ar";
      root.dir = "rtl";
    };
  }, [lang]);

  function setLang(next) {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const isEn = lang === "en";

  return (
    <LangContext.Provider value={{ lang, isEn, setLang, tr: (ar, en) => (isEn ? en : ar) }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export function LangToggle({ tone = "light" }) {
  const { lang, setLang } = useLang();
  const shell =
    tone === "dark" ? "border-white/25 bg-white/10 backdrop-blur" : "border-border bg-white";
  const active = tone === "dark" ? "bg-white text-[#2A0F45]" : "bg-primary text-white";
  const idle = tone === "dark" ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground";

  return (
    <div className={`inline-flex items-center gap-1 rounded-full border p-1 ${shell}`} dir="ltr">
      <button
        type="button"
        onClick={() => setLang("ar")}
        className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold transition ${lang === "ar" ? active : idle}`}
      >
        العربية
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold transition ${lang === "en" ? active : idle}`}
      >
        English
      </button>
    </div>
  );
}