/* ============================================================================
   RADIO MASBET — Grille horaire (un DOSSIER Bunny par tranche)
   ----------------------------------------------------------------------------
   TU N'AS PLUS À LISTER LES MORCEAUX UN PAR UN.
   Chaque tranche pointe vers un DOSSIER Bunny ; tu déposes un fichier audio
   dans le dossier et il passe automatiquement à la radio (sous ~5 min).

   COMMENT AJOUTER UN MORCEAU :
   1) Ouvre le dossier de la tranche sur Bunny (ex. radyo/reveil).
   2) Dépose ton fichier (MP3 / AAC / M4A, idéalement 128 kbps).
   3) C'est tout — rien à modifier ici.

   NOM DU FICHIER = ce qui s'affiche :
   - "Artiste - Titre.mp3"  → artiste « Artiste », titre « Titre »
   - "Titre.mp3"            → titre « Titre » (sans artiste)
   (Les tirets du bas « _ » deviennent des espaces.)

   POUR CHAQUE TRANCHE, le champ "dossier" = le chemin du dossier Bunny
   (après le préfixe BUNNY_BASE réglé dans Cloudflare, ex. "radyo/").
   Ex. dossier:"reveil"  →  dossier Bunny  radyo/reveil.
   Tu peux renommer, changer les heures, ajouter ou retirer des tranches.

   (La liste réelle des fichiers est lue par la fonction Cloudflare /api/radyo,
   qui garde la clé Bunny côté serveur. Rien de secret ici.)
   ========================================================================== */

window.RADIO_GRILLE = {

  /* Fonction Cloudflare qui liste les dossiers Bunny. Laisse tel quel. */
  api: "/api/radyo",

  /* Ne pas changer : sert à synchroniser tous les auditeurs. */
  epoch: "2026-01-01T00:00:00Z",

  /* Pochette par défaut (logo). Laisse tel quel. */
  defautPochette: "radio-masbet.png",

  /* ---- Les tranches horaires (la grille) ---- */
  /* Heures locales d'Haïti, 24h. h1..h2 = de h1:00 inclus à h2:00 exclu. */
  blocs: [

    { id:"reveil",   nomHt:"Revèy",    nomFr:"Réveil",      h1:5,  h2:9,  dossier:"reveil"   },
    { id:"matine",   nomHt:"Maten",    nomFr:"Matinée",     h1:9,  h2:12, dossier:"matine"   },
    { id:"midi",     nomHt:"Midi",     nomFr:"Midi",        h1:12, h2:14, dossier:"midi"     },
    { id:"apremidi", nomHt:"Apremidi", nomFr:"Après-midi",  h1:14, h2:18, dossier:"apremidi" },
    { id:"soire",    nomHt:"Aswè",     nomFr:"Soirée",      h1:18, h2:21, dossier:"soire"    },
    { id:"nwit",     nomHt:"Nwit",     nomFr:"Nuit",        h1:21, h2:24, dossier:"nwit"     },
    { id:"noktin",   nomHt:"Nokturn",  nomFr:"Nocturne",    h1:0,  h2:5,  dossier:"noktin"   }

  ]

  /* Astuce : tu peux aussi, pour une tranche, forcer une liste à la main au
     lieu d'un dossier, en mettant  pistes:[{u:"…",t:"…",a:"…"}]  à la place
     de  dossier:"…".  Les deux façons fonctionnent. */
};
