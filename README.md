<p align="center">
  <img src="/doc/images/exemple.jpg" alt="Exemple d'affichage" width="400"/>
</p>

# Rugby TV — Intégration HACS pour Home Assistant
[![PayPal](https://img.shields.io/badge/paypal-me-blue.svg?style=for-the-badge&color=purple&logo=paypal&logoColor=ccc&link=https%3A%2F%2Fpaypal.me%2Fhlaissus%2F5)](https://paypal.me/hlaissus/5)
[![GitHub Release](https://img.shields.io/github/v/release/developpeurbox/hass-rugby-tv?style=for-the-badge&color=blue)](https://github.com/developpeurbox/hass-rugby-tv/releases)
[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=for-the-badge&color=blue)](https://github.com/hacs/integration)
[![Community Forum](https://img.shields.io/badge/community-forum-brightgreen.svg?style=for-the-badge&color=pink)](https://forum.hacf.fr/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=for-the-badge)](https://github.com/developpeurbox/hass-rugby-tv/blob/main/LICENSE)

![Téléchargements](https://img.shields.io/github/downloads/developpeurbox/hass-rugby-tv/total?label=T%C3%A9l%C3%A9chargements)
[![HACS Action](https://github.com/developpeurbox/hass-rugby-tv/actions/workflows/hacs.yml/badge.svg?style=for-the-badge)](https://github.com/developpeurbox/hass-rugby-tv/actions/workflows/hacs.yml)
[![HACS Action](https://github.com/developpeurbox/hass-rugby-tv/actions/workflows/hassfest.yml/badge.svg?style=for-the-badge)](https://github.com/developpeurbox/hass-rugby-tv/actions/workflows/hassfest.yml)

Intégration personnalisée pour Home Assistant permettant de suivre le **prochain match** de vos clubs de TOP 14 et PRO D2 préférés, à partir des fiches club officielles de la LNR (`top14.lnr.fr` / `prod2.lnr.fr`).

> 🎴 La carte Lovelace `rugby-tv-game-card` est **incluse** dans l'intégration : aucune installation séparée n'est nécessaire.

## ✨ Caractéristiques

- 📅 Suivi multi-clubs : un sensor par club (TOP 14 + PRO D2).
- 🏉 Infos complètes : adversaire, domicile/extérieur, journée, date, heure, diffuseur(s) TV, logos.
- ⚙️ Configuration via l'interface Home Assistant (une équipe par entrée, ajoutez l'intégration autant de fois que nécessaire).
- 🎴 Carte Lovelace incluse, prête à l'emploi.
- 🔗 Lien direct vers la feuille de match officielle.

## 📦 Installation

### 🏗️ Via HACS (recommandée)

1. Ouvrez **HACS** dans Home Assistant.
2. Allez dans **Intégrations**.
3. Recherchez **Rugby TV**.
4. Sélectionnez l'intégration puis cliquez sur **Télécharger**.
5. **Redémarrez Home Assistant**.

### 🏗️ Dépôt personnalisé (si Rugby TV n'apparaît pas dans HACS)

Si l'intégration n'est pas encore disponible dans la liste des intégrations HACS :

1. Ouvrez **HACS** puis **Intégrations**.
2. Cliquez sur les **3 points** en haut à droite → **Dépôts personnalisés**.
3. Ajoutez : [https://github.com/developpeurbox/hass-rugby-tv](https://github.com/developpeurbox/hass-rugby-tv)
4. Sélectionnez la catégorie **Intégration**.
5. Cliquez sur **Ajouter**, puis recherchez **Rugby TV** et téléchargez l'intégration.
6. **Redémarrez Home Assistant**.

### 🏗️ Installation manuelle

1. Téléchargez le dossier `custom_components/rugby_tv/` de ce dépôt.
2. Copiez-le dans le dossier `custom_components/` de votre instance Home Assistant.
3. **Redémarrez Home Assistant**.

## ⚙️ Configuration

> [!IMPORTANT]
> ### Configuration Rapide
> Cliquez sur le bouton ci-dessous pour démarrer la configuration automatiquement :
>
> [![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=rugby_tv)

### Configuration Manuelle

1. Allez dans **Configuration** → **Appareils et Services**
2. Cliquez sur **+ Ajouter une intégration**
3. Cherchez "**Rugby TV**"
4. Choisissez votre équipe : les équipes se saisissent depuis l'UI au moment de l'ajout de l'intégration.

## 🎴 Carte Lovelace

La carte est **embarquée** dans l'intégration (`custom_components/rugby_tv/www/`) et **enregistrée automatiquement** comme ressource du tableau de bord au démarrage de Home Assistant : il n'y a rien d'autre à installer.

> [!WARNING]
> N'installez pas en plus le dépôt `ha-rugby-tv-game-card` : la carte serait chargée deux fois. Si vous l'aviez déjà installé, supprimez-le de HACS ainsi que sa ressource dans **Paramètres → Tableaux de bord → Ressources**.

Ajoutez-la ensuite à votre dashboard (**Ajouter une carte** → **Rugby TV Game Card**). Toutes les options sont disponibles dans l'éditeur graphique. Le sélecteur de sensor liste tous les sensors de l'intégration Rugby TV, **même s'ils ont été renommés**.

```yaml
type: custom:rugby-tv-game-card
entity: sensor.rugby_toulouse
footer_bg: "rgba(0,0,0,0.6)"
footer_color: "#e63946"
```

| Option | Valeurs | Défaut | Description |
|---|---|---|---|
| `entity` | entity_id | — | Sensor Rugby TV à afficher (obligatoire) |
| `mode` | `full` / `mini` | `full` | `mini` affiche uniquement le match, le jour et la chaîne sur une ligne |
| `mini_show_time` | `true` / `false` | `true` | Affiche l'heure en mode mini |
| `scale` | `40` à `150` | `100` | Taille de la carte en %, pratique pour réduire sur smartphone |
| `theme` | `dark` / `light` / `auto` | `dark` | `auto` suit le thème Home Assistant (clair/sombre dynamique) |
| `background` | couleur CSS ou variable | selon le thème | Remplace le fond de la carte, ex. `#ffffff` ou `var(--card-background-color)` |
| `channel_color` | couleur CSS ou variable | selon le thème | Couleur de la chaîne TV et du type de match (compétition) |
| `footer_bg` | couleur CSS | selon le thème | Fond du bandeau de date |
| `footer_color` | couleur CSS | selon le thème | Couleur du texte du bandeau de date |

> [!NOTE]
> L'éditeur graphique limite la taille à 120 % ; le YAML accepte jusqu'à 150 %.
> Un clic sur la carte (complète ou mini) ouvre la feuille de match, si elle est disponible.

Exemple : carte mini, réduite à 80 % et qui suit le thème de Home Assistant :
<p align="center">
  <img src="/doc/images/mini.jpg" alt="Exemple d'affichage" width="400"/>
</p>
```yaml
type: custom:rugby-tv-game-card
entity: sensor.rugby_toulouse
mode: mini
scale: 80
theme: auto
```

Pour afficher tous vos matchs :

```yaml
type: custom:auto-entities
card:
  type: entities
filter:
  include:
    - options:
        type: custom:rugby-tv-game-card
      entity_id: sensor.rugby_*
      sort:
        method: attribute
        attribute: datetime
```

### 🔔 Notification

Voir les [**Rugby TV blueprints**](https://github.com/developpeurbox/hass-rugby-tv/blob/main/blueprints/readme.md) pour recevoir un rappel sur votre téléphone le matin du match à 08:00.

## 🔁 Rafraîchissement

Les données sont mises à jour automatiquement **toutes les 6 heures**. Un rafraîchissement manuel est possible depuis l'UI de l'intégration.

## 🏟️ Clubs suivis

Le fichier [`custom_components/rugby_tv/clubs.json`](custom_components/rugby_tv/clubs.json) liste les clubs TOP 14 et PRO D2 suivis.

## ⚠️ Note importante sur le scraping

Cette intégration s'appuie sur la structure HTML actuelle des pages club `top14.lnr.fr` / `prod2.lnr.fr` (repérage du bloc "Prochain match", des logos `cdn.lnr.fr/club/<slug>/photo/logo.*`, du/des diffuseur(s) `assets.lnr.fr/*` et de l'heure au format `HHhMM`). Si la LNR fait évoluer la structure de ses pages, seules les expressions régulières de `coordinator.py` sont à corriger — activez les logs `debug` du composant `rugby_tv` en cas de sensor vide ou d'erreur :

```yaml
logger:
  default: warning
  logs:
    custom_components.rugby_tv: debug
```

## 💬 **Communauté & Support**
🗣️ **Forum Home Assistant** : [Discuter ici](https://forum.hacf.fr/t/carte-lovelace-integration-rugby-tv-le-programme-tv-arrive-dans-home-assistant/84193)

## 🔧 Attributs disponibles par sensor
  <details>
    <summary> Attributs </summary>
  
  
  | Attribut          | Description                                          |
  | ------------------ | ----------------------------------------------------- |
  | `state`             | Nom du diffuseur TV principal (ex: Canal +), "Non renseigné" si aucun diffuseur, ou "Aucun match" |
  | `team`              | Nom complet du club suivi                              |
  | `logoTeam`          | URL du logo du club suivi                              |
  | `competition`       | "TOP 14" ou "PRO D2"                                   |
  | `journee`           | Journée du championnat (ex: J4)                        |
  | `domicile`          | Équipe à domicile                                       |
  | `logoDomicile`      | Logo de l'équipe à domicile                             |
  | `exterieur`         | Équipe à l'extérieur                                    |
  | `logoExterieur`     | Logo de l'équipe à l'extérieur                          |
  | `situation`         | `dom` ou `ext` selon le rôle du club suivi              |
  | `date` / `date_fr`  | Date brute (JJ/MM/AAAA) / date en français              |
  | `datetime` / `datetime_fin` | Horodatage ISO du coup d'envoi / fin estimée   |
  | `display`           | `true` si le match est dans le futur                    |
  | `heure`             | Heure du coup d'envoi (HH:MM)                           |
  | `diffuseur1` / `logoDiffuseur1` | Nom / logo du 1er diffuseur TV              |
  | `diffuseur2` / `logoDiffuseur2` | Nom / logo du 2e diffuseur TV (s'il y en a un) |
  | `game`              | Texte "Domicile - Extérieur"                             |
  | `lien_match`        | URL de la feuille de match LNR                          |
  | `slug`              | Identifiant du club suivi                               |
  | `scraped_at`        | Date/heure du dernier scraping (ex: 2026-10-04 17:02:15) |
  </details>
