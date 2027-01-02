import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { translate } from "../i18n";
const Context = createContext(null);
export function AppProvider({ children }) {
  const [user, setUser] = useState(null),
    [stores, setStores] = useState([]),
    [storeId, setStoreId] = useState(localStorage.getItem("cp_store") || ""),
    [loading, setLoading] = useState(true),
    [dark, setDark] = useState(localStorage.getItem("cp_theme") === "dark"),
    [language, setLanguageState] = useState(
      localStorage.getItem("cp_language") === "ar" ? "ar" : "en",
    );
  const setLanguage = (next) => {
    const value = next === "ar" ? "ar" : "en";
    setLanguageState(value);
    localStorage.setItem("cp_language", value);
  };
  const t = (key) => translate(language, key);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("cp_theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.language = language;
  }, [language]);
  useEffect(() => {
    const token = localStorage.getItem("cp_token");
    if (!token) {
      setLoading(false);
      return;
    }
    Promise.all([api.get("/auth/me"), api.get("/stores")])
      .then(([u, s]) => {
        setUser(u.data);
        setStores(s.data);
        if (!storeId && s.data[0]) setStoreId(String(s.data[0].id));
      })
      .catch(() => {
        localStorage.removeItem("cp_token");
      })
      .finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const r = await api.post("/auth/login", { email, password });
    localStorage.setItem("cp_token", r.data.token);
    setUser(r.data.user);
    setStores(r.data.stores);
    if (r.data.stores[0]) {
      setStoreId(String(r.data.stores[0].id));
      localStorage.setItem("cp_store", String(r.data.stores[0].id));
    }
  };
  const logout = () => {
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_store");
    setUser(null);
    setStores([]);
    setStoreId("");
  };
  const selectStore = (id) => {
    setStoreId(String(id));
    localStorage.setItem("cp_store", String(id));
  };
  const isDemo =
    String(user?.email || "").toLowerCase() === "demo@commercepulse.dev" || user?.isDemo === true;
  const value = useMemo(
    () => ({
      user,
      stores,
      storeId,
      loading,
      dark,
      setDark,
      language,
      setLanguage,
      t,
      login,
      logout,
      selectStore,
      setUser,
      setStores,
      isDemo,
    }),
    [user, stores, storeId, loading, dark, language, isDemo],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useApp = () => useContext(Context);
