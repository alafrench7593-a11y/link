# IRLY — « Dubaï, on réserve quand ? » (Reel 24 s, 9:16, 1080×1920, 30 i/s)

Fichier : `examples/irly_dubai_on_reserve_quand_24s.mp4`. Brief : IRLY-Dubai-Reel.pdf.
Personnages et décors dessinés en code (`film.js`), sans reprise d'images de la référence @phuket.easy.

- Voix ElevenLabs : Sami = Hugo, pote endormi = Leon, pote sérieux = Gaspard, narratrice = Agathe. IRLY prononcé « early ».
- `audio/build_audio.py` place les répliques, calcule l'ouverture des bouches (`audio/env.json`) et synthétise les ambiances (pluie, aéroport, court, resto, plage, terrasse) et une petite boucle de guitare à partir de la notification IRLY.
- Sous-titres blancs sur cartouche noir, mot accentué en jaune, au-dessus des commandes Instagram.
- Fin : « Rejoins IRLY » + « getirly.fr » (domaine du brief ; à vérifier, le site utilisé jusqu'ici est getirly.com).

Rendu : `node tools/motion-reel/render.mjs --film irly-sami --format 9x16 --fps 30 --video-only`, puis `sfx.mjs irly-sami` et `mix.mjs irly-sami`.
