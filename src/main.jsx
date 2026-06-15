import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BarChart3, ExternalLink, RefreshCw, Settings } from "lucide-react";
import "./styles.css";

const productCategories = ["Doohickey", "Gadget", "Gizmo", "Widget"];

const metabaseSiteUrl =
  import.meta.env.VITE_METABASE_SITE_URL || "http://localhost:3000";

const dashboardId = Number(import.meta.env.VITE_METABASE_DASHBOARD_ID || "1");

const metabaseSecretKey =
  import.meta.env.VITE_METABASE_SECRET_KEY ||
  "858688b7fa1ea8498eaf761656045002260b45824dda9cd407ccd3db7d7bc20f";

function defineMetabaseConfig(config) {
  window.metabaseConfig = config;
}

function base64UrlEncode(value) {
  const bytes =
    typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

async function createMetabaseToken(selectedCategories) {
  const header = {
    alg: "HS256",
    typ: "JWT",
  };
  const payload = {
    resource: { dashboard: dashboardId },
    params: {
      product_category: selectedCategories,
    },
    exp: Math.round(Date.now() / 1000) + 10 * 60,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(metabaseSecretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput),
  );

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

function useMetabaseEmbedding(selectedCategories) {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("Generating token");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    defineMetabaseConfig({
      theme: {
        preset: "light",
      },
      isGuest: true,
      instanceUrl: metabaseSiteUrl,
    });
  }, []);

  useEffect(() => {
    const scriptId = "metabase-embed-script";

    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.defer = true;
      script.src = `${metabaseSiteUrl}/app/embed.js`;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function generateToken() {
      setStatus("Generating token");

      try {
        const nextToken = await createMetabaseToken(selectedCategories);

        if (isMounted) {
          setToken(nextToken);
          setStatus("Ready");
        }
      } catch (error) {
        if (isMounted) {
          setStatus(error instanceof Error ? error.message : "Token generation failed");
        }
      }
    }

    generateToken();

    return () => {
      isMounted = false;
    };
  }, [nonce, selectedCategories]);

  return {
    token,
    status,
    refreshToken: () => setNonce((value) => value + 1),
  };
}

function MetabaseEmbedSample() {
  const [selectedCategories, setSelectedCategories] = useState(productCategories);
  const categoryParam = useMemo(
    () => selectedCategories.join(","),
    [selectedCategories],
  );
  const { token, status, refreshToken } = useMetabaseEmbedding(selectedCategories);
  const embedKey = useMemo(
    () => `${dashboardId}-${categoryParam}-${token.slice(-12)}`,
    [categoryParam, token],
  );

  function toggleCategory(category) {
    setSelectedCategories((currentCategories) => {
      if (currentCategories.includes(category)) {
        return currentCategories.filter((currentCategory) => currentCategory !== category);
      }

      return [...currentCategories, category];
    });
  }

  function selectAllCategories() {
    setSelectedCategories(productCategories);
  }

  return (
    <section className="embed-shell" aria-label="Metabase embedding preview">
      <div className="embed-toolbar">
        <div>
          <span className="eyebrow">Sample Surface</span>
          <h2>Metabase dashboard embed</h2>
        </div>
        <div className="tool-actions">
          <button
            type="button"
            onClick={refreshToken}
            title="Generate a fresh token"
            aria-label="Generate a fresh token"
          >
            <RefreshCw size={18} />
          </button>
          <a href={metabaseSiteUrl} target="_blank" rel="noreferrer" title="Open Metabase">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>

      <div className="category-panel" aria-label="Product category filter">
        <div>
          <span className="eyebrow">Product Category</span>
          <strong>{selectedCategories.length || "No"} selected</strong>
        </div>
        <div className="category-actions">
          <button type="button" onClick={selectAllCategories}>
            Select all
          </button>
          {productCategories.map((category) => (
            <label key={category} className="category-option">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => toggleCategory(category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="embed-frame">
        {token ? (
          <metabase-dashboard
            key={embedKey}
            token={token}
            with-title="false"
            with-downloads="true"
          />
        ) : (
          <div className="embed-loading">{status}</div>
        )}
      </div>
    </section>
  );
}

function App() {
  return (
    <main className="app">
      <aside className="sidebar" aria-label="Application navigation">
        <div className="brand">
          <div className="brand-mark">
            <BarChart3 size={24} />
          </div>
          <div>
            <strong>Embed Lab</strong>
            <span>React + Metabase</span>
          </div>
        </div>

        <nav>
          <a className="active" href="#dashboard">
            <BarChart3 size={18} />
            Dashboard
          </a>
          <a href="#config">
            <Settings size={18} />
            Embed Config
          </a>
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Development Client</span>
            <h1>Metabase embedding test app</h1>
          </div>
          <div className="status-pill">Local React App</div>
        </header>

        <section className="config-grid" id="config">
          <div className="metric-card">
            <span>Metabase URL</span>
            <strong>{metabaseSiteUrl}</strong>
          </div>
          <div className="metric-card">
            <span>Dashboard ID</span>
            <strong>{dashboardId}</strong>
          </div>
          <div className="metric-card">
            <span>Embed source</span>
            <strong>Modular embedding</strong>
          </div>
        </section>

        <MetabaseEmbedSample />
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
