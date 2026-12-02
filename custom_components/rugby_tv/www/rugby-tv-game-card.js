/* ========================================================
   Rugby TV Game Card
   Carte Lovelace pour les sensors de l'intégration rugby_tv
   (TOP 14 / PRO D2 — https://github.com/developpeurbox/hass-rugby-tv)
   ======================================================== */

const RUGBY_TV_GAME_CARD_VERSION = "v0.1.0";

/* Domaine de l'intégration (celui du manifest.json). Sert à retrouver
   les sensors rugby_tv dans l'éditeur, quel que soit leur nom. */
const RUGBY_TV_DOMAIN = "rugby_tv";

/* Échappement HTML de toute valeur issue d'une entité ou de la config. */
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

/* URL d'image : http(s) ou chemin local absolu uniquement, sinon vide. */
const safeImg = (v) => {
  const u = String(v ?? "").trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(u) ? u : "";
};

/* Lien externe : http(s) uniquement, sinon vide. */
const safeLink = (v) => {
  const u = String(v ?? "").trim();
  return /^https?:\/\//i.test(u) ? u : "";
};

/* Thèmes : toutes les couleurs passent par des variables CSS --fc-*.
   - dark  : rendu historique (sombre)
   - light : version claire
   - auto  : suit le thème Home Assistant (clair/sombre dynamique) */
const RUGBY_THEMES = {
  dark: {
    bg: "#1e1e2e", text: "#e0e0f0", strong: "#ffffff",
    soft: "rgba(255,255,255,.55)", faint: "rgba(255,255,255,.4)",
    border: "rgba(255,255,255,.07)", shadow: "rgba(0,0,0,.7)",
    footerBg: "rgba(0,0,0,0.45)", footerColor: "#e63946",
  },
  light: {
    bg: "#f4f5f9", text: "#1e1e2e", strong: "#14141f",
    soft: "rgba(0,0,0,.65)", faint: "rgba(0,0,0,.5)",
    border: "rgba(0,0,0,.08)", shadow: "rgba(0,0,0,.25)",
    footerBg: "rgba(0,0,0,0.06)", footerColor: "#c1121f",
  },
  auto: {
    bg: "var(--ha-card-background, var(--card-background-color, #1e1e2e))",
    text: "var(--primary-text-color, #e0e0f0)",
    strong: "var(--primary-text-color, #ffffff)",
    soft: "var(--secondary-text-color, rgba(255,255,255,.55))",
    faint: "var(--secondary-text-color, rgba(255,255,255,.4))",
    border: "var(--divider-color, rgba(255,255,255,.07))",
    shadow: "rgba(0,0,0,.35)",
    footerBg: "var(--secondary-background-color, rgba(0,0,0,0.2))",
    footerColor: "var(--primary-color, #e63946)",
  },
};

class RugbyTvGameCard extends HTMLElement {

  constructor() {
    super();
    this._uid = "rugbytv-" + Math.random().toString(36).slice(2, 9);
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Vous devez définir une entité.");
    this._config = config;
    console.info(`%c RUGBY-TV-GAME-CARD %c ${RUGBY_TV_GAME_CARD_VERSION} `, "color:#e63946;background:#1e1e2e;font-weight:700;padding:2px 4px;border-radius:4px 0 0 4px", "color:#1e1e2e;background:#e63946;font-weight:700;padding:2px 4px;border-radius:0 4px 4px 0");
    if (this._hass) this.hass = this._hass;
  }

  /* Applique thème, fond, taille, chaîne et bandeau via variables CSS. */
  _applyStyleVars() {
    const c = this._config;
    const t = RUGBY_THEMES[c.theme] || RUGBY_THEMES.dark;
    const set = (k, v) => this.style.setProperty(k, v);

    set("--fc-bg",      c.background || t.bg);   // couleur CSS ou var(--ma-variable)
    set("--fc-text",    t.text);
    set("--fc-strong",  t.strong);
    set("--fc-soft",    t.soft);
    set("--fc-faint",   t.faint);
    set("--fc-border",  t.border);
    set("--fc-shadow",  t.shadow);
    set("--fc-channel", c.channel_color || t.faint);   // chaîne + type de match

    set("--rugby-footer-bg",    c.footer_bg    || t.footerBg);
    set("--rugby-footer-color", c.footer_color || t.footerColor);

    const scale = Math.min(150, Math.max(40, Number(c.scale) || 100));
    set("--fc-zoom", String(scale / 100));
  }

  _css(uid) {
    return `
      #${uid} .rug-card {
        position: relative;
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        zoom: var(--fc-zoom, 1);
      }
      #${uid} .rug-top { position: relative; padding: 18px 16px 14px; }
      #${uid} .rug-body { position: relative; z-index: 1; }
      #${uid} .rug-empty {
        display: flex; flex-direction: column; align-items: center; gap: 10px;
      }
      #${uid} .rug-game { text-align: center; margin-bottom: 20px; }
      #${uid} .rug-game-name {
        font-weight: 700; color: var(--fc-text); font-size: 16px; display: block;
      }
      #${uid} .rug-game-competition {
        font-size: 12px; color: var(--fc-channel); display: block;
        margin-top: 3px; font-style: italic;
      }
      #${uid} .teams {
        display: flex; justify-content: center; align-items: center;
        gap: clamp(20px, 8%, 64px);
      }
      #${uid} .team-block {
        display: flex; flex-direction: column; align-items: center;
        gap: 6px; width: 80px; flex: 0 0 auto;
      }
      #${uid} .team-logo-wrap {
        position: relative; width: 72px; height: 72px;
        display: flex; align-items: center; justify-content: center;
      }
      #${uid} .team-logo-ghost {
        position: absolute; top: 50%; left: 50%;
        width: 170px; height: 170px; transform: translate(-50%, -50%);
        object-fit: contain; opacity: .15;
        filter: grayscale(40%) blur(1px); pointer-events: none; z-index: 0;
      }
      #${uid} .team-logo {
        position: relative; z-index: 1; width: 72px; height: 72px;
        object-fit: contain; filter: drop-shadow(0 4px 14px var(--fc-shadow));
      }
      #${uid} .team-name {
        font-size: 11px; color: var(--fc-soft); text-align: center; line-height: 1.2;
      }
      #${uid} .rug-empty .team-name { font-size: 13px; font-weight: 600; }
      #${uid} .no-match-msg {
        font-size: 11px; color: var(--fc-faint); text-align: center; font-style: italic;
      }
      #${uid} .center { text-align: center; flex: 0 0 auto; min-width: 96px; }
      #${uid} .channel-zone {
        display: flex; flex-direction: column; align-items: center; gap: 4px; margin-bottom: 6px;
      }
      #${uid} .channel-row {
        display: flex; align-items: center; justify-content: center; gap: 6px;
      }
      #${uid} .channel-logo { max-width: 72px; max-height: 28px; object-fit: contain; }
      #${uid} .chaine { font-size: 12px; color: var(--fc-channel); }
      #${uid} .heure { font-size: 28px; font-weight: 800; color: var(--fc-strong); }
      #${uid} .rug-footer {
        background: var(--rugby-footer-bg);
        border-top: 1px solid var(--fc-border);
        padding: 9px 16px 11px;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
        color: var(--rugby-footer-color);
        font-size: 16px; font-weight: 600; letter-spacing: .3px;
      }
      #${uid} .rug-card.has-link { cursor: pointer; }
      #${uid} .rug-card.has-link:hover .rug-footer {
        background: color-mix(in srgb, var(--rugby-footer-bg) 80%, #fff 8%);
      }
      #${uid} .rug-link-hint {
        font-size: 11px; font-weight: 500; opacity: .65; letter-spacing: 0;
      }

      /* ---------- Mode mini ---------- */
      #${uid} .mini-row {
        display: flex; align-items: center; gap: 10px; padding: 10px 14px;
      }
      #${uid} .mini-logos { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
      #${uid} .mini-logo {
        width: 30px; height: 30px; object-fit: contain;
        filter: drop-shadow(0 2px 5px var(--fc-shadow));
      }
      #${uid} .mini-teams {
        flex: 1 1 0; min-width: 0;
        display: flex; flex-direction: column; gap: 1px;
      }
      #${uid} .mini-name {
        font-size: 13px; font-weight: 600; color: var(--fc-text);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      #${uid} .mini-when {
        flex: 0 0 auto; max-width: 60%; text-align: right;
        display: flex; flex-direction: column; gap: 1px;
      }
      #${uid} .mini-date  { font-size: 12px; font-weight: 600; color: var(--rugby-footer-color); }
      #${uid} .mini-line {
        display: flex; align-items: baseline; justify-content: flex-end;
        gap: 6px; min-width: 0;
      }
      #${uid} .mini-chaine {
        font-size: 11px; color: var(--fc-channel);
        min-width: 0; white-space: nowrap;
        overflow: hidden; text-overflow: ellipsis;
      }
      #${uid} .mini-heure { flex: 0 0 auto; font-size: 15px; font-weight: 800; color: var(--fc-strong); }
      #${uid} .mini-none  { font-size: 12px; font-style: italic; color: var(--fc-faint); }
    `;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;

    const state = hass.states[this._config.entity];
    if (!state) {
      this.innerHTML = `<ha-card style="padding:16px;color:red">Entité introuvable : ${esc(this._config.entity)}</ha-card>`;
      return;
    }

    this._applyStyleVars();

    const b    = state.attributes;
    const uid  = this._uid;
    const mini = this._config.mode === "mini";

    const now = new Date();
    const fin = b.datetime_fin ? new Date(b.datetime_fin.replace(" ", "T")) : null;
    const pasDeMatch = (fin && fin < now) || (!b.domicile && !b.exterieur);

    /* ha-card porte le fond, le bord et les coins : un seul cadre,
       quelle que soit la taille choisie. */
    const wrap = (inner) => `
      <ha-card style="background: var(--fc-bg); border: 1px solid var(--fc-border); overflow: hidden;">
        <style>${this._css(uid)}</style>
        <div id="${uid}">${inner}</div>
      </ha-card>
    `;

    /* ---------- Aucun match ---------- */
    if (pasDeMatch) {
      const logoTeam = safeImg(b.logoTeam);
      const teamName = b.team || "";

      if (mini) {
        this.innerHTML = wrap(`
          <div class="rug-card">
            <div class="mini-row">
              ${logoTeam ? `<div class="mini-logos"><img class="mini-logo" src="${esc(logoTeam)}"></div>` : ""}
              <div class="mini-teams">
                ${teamName ? `<span class="mini-name">${esc(teamName)}</span>` : ""}
                <span class="mini-none">Aucun match prévu</span>
              </div>
            </div>
          </div>
        `);
        return;
      }

      this.innerHTML = wrap(`
        <div class="rug-card">
          <div class="rug-top">
            <div class="rug-body">
              <div class="rug-empty">
                <div class="team-logo-wrap">
                  ${logoTeam ? `<img class="team-logo-ghost" src="${esc(logoTeam)}">` : ""}
                  ${logoTeam
                    ? `<img class="team-logo" src="${esc(logoTeam)}">`
                    : `<div style="width:72px;height:72px"></div>`}
                </div>
                ${teamName ? `<span class="team-name">${esc(teamName)}</span>` : ""}
                <span class="no-match-msg">Aucun match prévu prochainement</span>
              </div>
            </div>
          </div>
        </div>
      `);
      return;
    }

    /* ---------- Match ---------- */
    const logoDom     = safeImg(b.logoDomicile);
    const logoExt     = safeImg(b.logoExterieur);
    const gameName    = b.game          || "";
    const competition = [b.competition, b.journee].filter(Boolean).join(" · ");
    const diffuseur1  = b.diffuseur1    || "";
    const logoDiff1   = safeImg(b.logoDiffuseur1);
    const diffuseur2  = b.diffuseur2    || "";
    const logoDiff2   = safeImg(b.logoDiffuseur2);
    const heure       = b.heure         || "";
    const date        = b.date_fr || b.date || "";
    const lienMatch   = safeLink(b.lien_match);
    const linkClass   = lienMatch ? "has-link" : "";

    if (mini) {
      const showTime = this._config.mini_show_time !== false;
      const chaines  = [diffuseur1, diffuseur2].filter(Boolean).join(" / ");
      this.innerHTML = wrap(`
        <div class="rug-card ${linkClass}">
          <div class="mini-row">
            <div class="mini-logos">
              ${logoDom ? `<img class="mini-logo" src="${esc(logoDom)}">` : ""}
              ${logoExt ? `<img class="mini-logo" src="${esc(logoExt)}">` : ""}
            </div>
            <div class="mini-teams">
              <span class="mini-name">${esc(b.domicile)}</span>
              <span class="mini-name">${esc(b.exterieur)}</span>
            </div>
            <div class="mini-when">
              ${date ? `<span class="mini-date">${esc(date)}</span>` : ""}
              ${chaines || (showTime && heure) ? `
                <div class="mini-line">
                  ${chaines ? `<span class="mini-chaine">${esc(chaines)}</span>` : ""}
                  ${showTime && heure ? `<span class="mini-heure">${esc(heure)}</span>` : ""}
                </div>` : ""}
            </div>
          </div>
        </div>
      `);
    } else {
      this.innerHTML = wrap(`
        <div class="rug-card ${linkClass}">
          <div class="rug-top">
            <div class="rug-body">
              <div class="rug-game">
                <span class="rug-game-name">${esc(gameName)}</span>
                ${competition ? `<span class="rug-game-competition">${esc(competition)}</span>` : ""}
              </div>
              <div class="teams">
                <div class="team-block">
                  <div class="team-logo-wrap">
                    ${logoDom ? `<img class="team-logo-ghost" src="${esc(logoDom)}">` : ""}
                    ${logoDom
                      ? `<img class="team-logo" src="${esc(logoDom)}">`
                      : `<div style="width:72px;height:72px"></div>`}
                  </div>
                  <span class="team-name">${esc(b.domicile)}</span>
                </div>
                <div class="center">
                  ${diffuseur1 ? `
                    <div class="channel-zone">
                      <div class="channel-row">
                        ${logoDiff1 ? `<img class="channel-logo" src="${esc(logoDiff1)}">` : ""}
                        <div class="chaine">${esc(diffuseur1)}</div>
                      </div>
                      ${diffuseur2 ? `
                        <div class="channel-row">
                          ${logoDiff2 ? `<img class="channel-logo" src="${esc(logoDiff2)}">` : ""}
                          <div class="chaine">${esc(diffuseur2)}</div>
                        </div>
                      ` : ""}
                    </div>
                  ` : `<div class="chaine">${esc(state.state)}</div>`}
                  <div class="heure">${esc(heure)}</div>
                </div>
                <div class="team-block">
                  <div class="team-logo-wrap">
                    ${logoExt ? `<img class="team-logo-ghost" src="${esc(logoExt)}">` : ""}
                    ${logoExt
                      ? `<img class="team-logo" src="${esc(logoExt)}">`
                      : `<div style="width:72px;height:72px"></div>`}
                  </div>
                  <span class="team-name">${esc(b.exterieur)}</span>
                </div>
              </div>
            </div>
          </div>
          ${date ? `
            <div class="rug-footer">
              <span>${esc(date)}</span>
              ${lienMatch ? `<span class="rug-link-hint">Feuille de match ↗</span>` : ""}
            </div>
          ` : ""}
        </div>
      `);
    }

    /* Clic : ouvre la feuille de match (carte complète et mini). */
    if (lienMatch) {
      const cardEl = this.querySelector(`#${uid} .rug-card`);
      if (cardEl) {
        cardEl.addEventListener("click", () => {
          window.open(lienMatch, "_blank", "noopener,noreferrer");
        });
      }
    }
  }

  static getConfigElement() {
    return document.createElement("rugby-tv-game-card-editor");
  }

  static getStubConfig() {
    return { entity: "" };
  }

  getCardSize() { return this._config?.mode === "mini" ? 1 : 3; }
}

if (!customElements.get("rugby-tv-game-card")) {
  customElements.define("rugby-tv-game-card", RugbyTvGameCard);
}

/* Déclare la carte dans le sélecteur de cartes de Lovelace. */
window.customCards = window.customCards || [];
window.customCards.push({
  type: "rugby-tv-game-card",
  name: "Rugby TV Game Card",
  description: "Prochain match d'un club de rugby (intégration rugby_tv).",
});

/* ========================================================
   ÉDITEUR GRAPHIQUE
   ======================================================== */

class RugbyTvGameCardEditor extends HTMLElement {

  constructor() {
    super();
    this._config = {};
    this._hass   = null;
    this._built  = false;
    this.attachShadow({ mode: "open" });
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._render();
  }

  setConfig(config) {
    const entityChanged = (config?.entity || "") !== (this._config?.entity || "");
    this._config = config || {};
    if (!this._built || entityChanged) this._render();
  }

  /* Retrouve les sensors de l'intégration rugby_tv SANS se baser sur leur nom :
     on utilise la plateforme du registre d'entités (hass.entities[id].platform).
     Repli si le registre n'est pas disponible : signature des attributs. */
  _rugbyEntities() {
    const h   = this._hass;
    const reg = h.entities || {};
    const hasRegistry = Object.values(reg).some((e) => e && e.platform);

    const ids = Object.keys(h.states).filter((id) => {
      if (!id.startsWith("sensor.")) return false;
      if (hasRegistry) return reg[id]?.platform === RUGBY_TV_DOMAIN;
      const a = h.states[id].attributes || {};
      return "team" in a && "logoTeam" in a && "scraped_at" in a && "slug" in a;
    });

    /* L'entité déjà configurée reste toujours sélectionnable. */
    const current = this._config?.entity;
    if (current && !ids.includes(current)) ids.push(current);

    return ids.sort();
  }

  _render() {
    if (!this._hass) return;
    this._built = true;

    const entities = this._rugbyEntities();

    const c            = this._config || {};
    const current      = c.entity        || "";
    const theme        = c.theme         || "dark";
    const mode         = c.mode          || "full";
    const scale        = Number(c.scale) || 100;
    const background   = c.background    || "";
    const channelColor = c.channel_color  || "";
    const footerBg     = c.footer_bg      || "rgba(0,0,0,0.45)";
    const footerColor  = c.footer_color   || "#e63946";
    const showTime     = c.mini_show_time !== false;

    const toHex = (v, fallback = "#000000") =>
      /^#[0-9a-f]{6}$/i.test(v || "") ? v : fallback;

    this.shadowRoot.innerHTML = `
      <style>
        .editor        { padding: 16px; display: flex; flex-direction: column; gap: 14px; }
        .field         { display: flex; flex-direction: column; gap: 4px; }
        label          { font-size: 13px; color: var(--primary-text-color, #fff); }
        select, input[type="text"] {
          width: 100%; padding: 8px 10px; border-radius: 8px;
          border: 1px solid rgba(255,255,255,.2);
          background: var(--card-background-color, #1e1e2e);
          color: var(--primary-text-color, #fff);
          font-size: 14px; cursor: pointer; box-sizing: border-box;
        }
        .color-row     { display: flex; align-items: center; gap: 10px; }
        input[type="color"] {
          width: 40px; height: 36px; border: none; border-radius: 8px;
          cursor: pointer; padding: 2px; background: transparent; flex-shrink: 0;
        }
        input[type="text"] { flex: 1; }
        input[type="range"] { flex: 1; }
        .check-row { display: flex; align-items: center; gap: 8px; }
        .hint { font-size: 11px; color: rgba(255,255,255,.35); }
        .scale-val { min-width: 44px; text-align: right; font-size: 13px; color: var(--primary-text-color, #fff); }
      </style>

      <div class="editor">

        <div class="field">
          <label>Sensor Rugby TV</label>
          <select id="entity-select">
            <option value="">-- Choisir un sensor --</option>
            ${entities.map(e => `<option value="${esc(e)}" ${e === current ? "selected" : ""}>${esc(e)}</option>`).join("")}
          </select>
        </div>

        <div class="field">
          <label>Affichage</label>
          <select id="mode-select">
            <option value="full" ${mode !== "mini" ? "selected" : ""}>Complet</option>
            <option value="mini" ${mode === "mini" ? "selected" : ""}>Mini (match + jour)</option>
          </select>
        </div>

        <div class="field" id="mini-time-field" style="${mode === "mini" ? "" : "display:none"}">
          <div class="check-row">
            <input type="checkbox" id="mini-time" ${showTime ? "checked" : ""}>
            <label for="mini-time">Afficher l'heure en mode mini</label>
          </div>
        </div>

        <div class="field">
          <label>Taille</label>
          <div class="color-row">
            <input type="range" id="scale-range" min="40" max="120" step="5" value="${esc(scale)}">
            <span class="scale-val" id="scale-val">${esc(scale)} %</span>
          </div>
          <span class="hint">100 % = taille d'origine. Essaie 70–80 % sur smartphone.</span>
        </div>

        <div class="field">
          <label>Thème</label>
          <select id="theme-select">
            <option value="dark"  ${theme === "dark"  ? "selected" : ""}>Sombre</option>
            <option value="light" ${theme === "light" ? "selected" : ""}>Clair</option>
            <option value="auto"  ${theme === "auto"  ? "selected" : ""}>Dynamique (suit le thème Home Assistant)</option>
          </select>
        </div>

        <div class="field">
          <label>Fond de la carte (optionnel)</label>
          <div class="color-row">
            <input type="color" id="bg-picker" value="${esc(toHex(background, "#1e1e2e"))}">
            <input type="text"  id="bg-text"   value="${esc(background)}" placeholder="ex: #ffffff ou var(--card-background-color)">
          </div>
          <span class="hint">Remplace le fond du thème. Accepte #hex, rgb(), rgba() ou une variable CSS. Vide = fond du thème.</span>
        </div>

        <div class="field">
          <label>Couleur de la chaîne et du type de match</label>
          <div class="color-row">
            <input type="color" id="channel-picker" value="${esc(toHex(channelColor, "#9a9aa8"))}">
            <input type="text"  id="channel-text"   value="${esc(channelColor)}" placeholder="ex: #9a9aa8 ou var(--secondary-text-color)">
          </div>
          <span class="hint">Chaîne TV et compétition (carte complète). Vide = couleur du thème.</span>
        </div>

        <div class="field">
          <label>Couleur de fond du bandeau</label>
          <div class="color-row">
            <input type="color" id="footer-bg-picker" value="${esc(toHex(c.footer_bg ? footerBg : "", "#000000"))}">
            <input type="text"  id="footer-bg-text"   value="${esc(c.footer_bg || "")}" placeholder="ex: #1a1a2e ou rgba(0,0,0,0.5)">
          </div>
          <span class="hint">Vide = couleur du thème.</span>
        </div>

        <div class="field">
          <label>Couleur du texte du bandeau</label>
          <div class="color-row">
            <input type="color" id="footer-color-picker" value="${esc(toHex(footerColor, "#e63946"))}">
            <input type="text"  id="footer-color-text"   value="${esc(c.footer_color || "")}" placeholder="ex: #e63946">
          </div>
          <span class="hint">Vide = couleur du thème.</span>
        </div>

      </div>
    `;

    const $ = (id) => this.shadowRoot.getElementById(id);

    /* Applique un patch à la config ; une valeur vide supprime la clé. */
    const update = (patch) => {
      const next = { ...this._config, ...patch };
      for (const k of Object.keys(patch)) {
        if (patch[k] === "" || patch[k] == null) delete next[k];
      }
      this._config = next;
      this.dispatchEvent(new CustomEvent("config-changed", {
        bubbles: true, composed: true,
        detail: { config: this._config },
      }));
    };

    $("entity-select").addEventListener("change", (ev) => {
      if (!ev.target.value) return;
      update({ entity: ev.target.value });
    });

    $("mode-select").addEventListener("change", (ev) => {
      const v = ev.target.value;
      $("mini-time-field").style.display = v === "mini" ? "" : "none";
      update({ mode: v === "mini" ? "mini" : "" });
    });

    $("mini-time").addEventListener("change", (ev) => {
      update({ mini_show_time: ev.target.checked ? "" : false });
    });

    $("scale-range").addEventListener("input", (ev) => {
      $("scale-val").textContent = `${ev.target.value} %`;
    });
    $("scale-range").addEventListener("change", (ev) => {
      const v = Number(ev.target.value);
      update({ scale: v === 100 ? "" : v });
    });

    $("theme-select").addEventListener("change", (ev) => {
      update({ theme: ev.target.value === "dark" ? "" : ev.target.value });
    });

    /* Paires sélecteur de couleur + champ texte. */
    const bindColor = (pickerId, textId, key) => {
      $(pickerId).addEventListener("input", (ev) => {
        $(textId).value = ev.target.value;
        update({ [key]: ev.target.value });
      });
      $(textId).addEventListener("change", (ev) => {
        update({ [key]: ev.target.value.trim() });
      });
    };
    bindColor("bg-picker",           "bg-text",           "background");
    bindColor("channel-picker",      "channel-text",      "channel_color");
    bindColor("footer-bg-picker",    "footer-bg-text",    "footer_bg");
    bindColor("footer-color-picker", "footer-color-text", "footer_color");
  }
}

if (!customElements.get("rugby-tv-game-card-editor")) {
  customElements.define("rugby-tv-game-card-editor", RugbyTvGameCardEditor);
}
