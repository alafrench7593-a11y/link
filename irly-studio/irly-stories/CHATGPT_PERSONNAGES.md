# IRLY Stories : script ChatGPT pour générer les personnages

À coller dans ChatGPT, un message à la fois, **dans la même conversation** (il garde ainsi les personnages en mémoire).
Après chaque image : **télécharger en pleine taille** (pas de capture d'écran) puis l'envoyer par mail ou dans le Drive.
Le nom du fichier est indiqué sous chaque étape.

Images à joindre au message 0 :
- Style Skalzy : https://github.com/alafrench7593-a11y/link/raw/claude/brave-goldberg-7ryq6d/irly-studio/irly-stories/refs/style_ref_skalzy.png
- Nino actuel : https://github.com/alafrench7593-a11y/link/raw/claude/brave-goldberg-7ryq6d/irly-studio/irly-stories/ep03_phuket/art/sheet_full.png
- Inès actuelle : https://github.com/alafrench7593-a11y/link/raw/claude/brave-goldberg-7ryq6d/irly-studio/irly-stories/ep03_phuket/art/sheet_femme.png

---

## Message 0 : les règles (à envoyer une seule fois, avec les 3 images)

```
Tu es mon illustrateur pour une série de vidéos TikTok animées, « IRLY Stories ».
Je vais te demander plusieurs planches de personnages. Respecte TOUJOURS ces règles :

STYLE (copie celui de la 1re image jointe) :
- dessin animé 2D vectoriel, traits de contour épais brun-noir, épaisseur constante
- couleurs plates, AUCUN dégradé, AUCUNE texture, pas d'ombre portée au sol
- grands yeux ronds expressifs avec pupilles noires, tête légèrement grande, proportions adultes
- mains simples et arrondies, expressions très lisibles (comique, façon sitcom)

FORMAT TECHNIQUE (très important, mes images sont découpées automatiquement) :
- fond BLANC PUR uni (#FFFFFF), rien d'autre : pas de décor, pas de sol, pas de cadre
- format vertical 9:16, la plus grande résolution possible
- chaque personnage EN PIED, de la tête aux pieds, rien de coupé par le bord
- personnages bien SÉPARÉS par du blanc : aucun ne touche ou ne chevauche un autre
- pas de bras collé au corps qui enferme du blanc si possible
- AUCUN texte, AUCUN logo, AUCUNE marque, aucun écran lisible sur les téléphones
- même échelle pour tous les personnages d'une même planche

PERSONNAGES PRINCIPAUX (garde-les IDENTIQUES d'une planche à l'autre) :
- NINO : Français de 30 ans, cheveux bruns ondulés en bataille, barbe de 3 jours, peau claire,
  polo vert olive, short beige, baskets blanches, sacoche noire en bandoulière (2e image jointe).
- INÈS : Française de 26 ans, peau claire avec taches de rousseur, cheveux châtains en queue de cheval haute,
  t-shirt corail, short en jean clair, baskets blanches, petite sacoche camel en bandoulière (3e image jointe).

Réponds juste « OK » si c'est compris. Ne génère rien pour l'instant.
```

---

## Message 1 : fiche de référence de NINO
Fichier : `nino_ref.png`
```
Génère la fiche de référence de NINO : 6 vues en pied sur fond blanc, grille 2 colonnes × 3 lignes :
1. face, neutre, bras le long du corps
2. trois-quarts, souriant
3. profil, qui marche
4. de dos
5. gros plan visage : 4 expressions (choqué, blasé, content, mort de rire), en 2×2
6. face, téléphone en main, regarde l'écran
```

## Message 2 : fiche de référence d'INÈS
Fichier : `ines_ref.png`
```
Même chose pour INÈS : 6 vues en pied sur fond blanc, grille 2 × 3 :
1. face, neutre  2. trois-quarts, souriante  3. profil, qui marche  4. de dos
5. gros plan visage : 4 expressions (choquée, blasée, contente, morte de rire), en 2×2
6. face, téléphone en main, regarde l'écran
```

## Message 3 : NINO, poses d'émotions (réutilisables dans tous les épisodes)
Fichier : `nino_poses_A.png`
```
Planche de NINO, 6 poses en pied, grille 2 × 3, fond blanc :
1. choqué, regarde son téléphone, bouche ouverte
2. blasé, épaules tombantes, téléphone à la main
3. fait un selfie bras tendu, sourire forcé, seul
4. surpris et plein d'espoir en regardant son téléphone
5. mort de rire, lève un verre
6. salue de la main en souriant, sac à dos sur une épaule
```

## Message 4 : NINO, poses d'action
Fichier : `nino_poses_B.png`
```
Planche de NINO, 6 poses en pied, grille 2 × 3, fond blanc :
1. assis sur un tabouret en bois, MacBook gris sur les genoux, air fatigué
2. tire une valise argentée, téléphone dans l'autre main
3. allongé sur le côté, dort (vue de profil), sans lit ni décor
4. court en riant
5. tient une planche de surf debout à côté de lui
6. pouce levé, clin d'œil
```

## Message 5 : INÈS, poses d'émotions
Fichier : `ines_poses_A.png`
```
Planche d'INÈS, 6 poses en pied, grille 2 × 3, fond blanc :
1. choquée, regarde son téléphone, bouche ouverte, tient une valise argentée
2. blasée, assise en tailleur, téléphone à la main
3. fait un selfie bras tendu, sourire forcé, seule
4. surprise et pleine d'espoir en regardant son téléphone
5. morte de rire, lève une noix de coco avec une paille
6. salue de la main en souriant
```

## Message 6 : INÈS, poses d'action
Fichier : `ines_poses_B.png`
```
Planche d'INÈS, 6 poses en pied, grille 2 × 3, fond blanc :
1. court en tenue de sport (t-shirt corail, legging noir), écouteurs
2. assise sur un tabouret avec un ordinateur portable
3. danse en riant
4. tient une planche de surf
5. pouce levé, clin d'œil
6. range son téléphone dans sa poche avec un petit sourire satisfait
```

## Message 7 : les amis et figurants (bandes de potes)
Fichier : `figurants_A.png`
```
Planche de 6 personnages secondaires DIFFÉRENTS, même style, en pied, souriants, fond blanc, grille 2 × 3.
Varie les origines, coiffures et tenues d'été (jeunes adultes de 22 à 35 ans, look voyage) :
1. fille blonde, chignon, chemise en lin blanche, short en jean, rit
2. fille aux cheveux bouclés foncés, robe jaune, fait coucou
3. fille rousse aux cheveux courts, crop top vert, pantalon large blanc, boisson à la main
4. garçon métis, moustache, chemise hawaïenne rouge, fait coucou
5. garçon aux cheveux roux bouclés, t-shirt blanc, casque de scooter sous le bras, pouce levé
6. garçon noir, barbe courte, débardeur bleu, lunettes de soleil, rit
```

## Message 8 : animaux et objets (gags)
Fichier : `extras.png`
```
Planche de 6 éléments, même style, fond blanc, grille 2 × 3, bien séparés :
1. un gecko vert cartoon debout, bras croisés, vexé et jaloux
2. le même gecko qui fait coucou, content
3. un livreur en scooter avec un gros sac isotherme vert (aucun logo)
4. une valise argentée seule
5. un MacBook gris ouvert vu de trois-quarts (écran vide)
6. un smartphone noir vu de face (écran vide)
```

---

## Pour un nouvel épisode (modèle)
```
Nouvel épisode : [titre]. Planche de [NINO / INÈS], 6 poses en pied, grille 2 × 3, fond blanc,
mêmes règles que d'habitude :
1. ...
2. ...
(une pose par moment-clé du script : accroche, galère, découverte de l'app, joie, chute)
```

## Si ChatGPT dérive
- Il change le visage ou les habits : « Reprends exactement NINO de la fiche nino_ref, même visage et mêmes vêtements. »
- Il ajoute un décor ou du texte : « Refais-la sur fond blanc pur, sans aucun texte ni décor. »
- Des personnages se touchent ou sont coupés : « Plus d'espace blanc entre les personnages, tous entiers dans le cadre. »
- Le style devient réaliste ou 3D : « Reviens au style 2D à contours épais et couleurs plates de la 1re image. »

## Ce que j'en fais ensuite
Je découpe chaque personnage automatiquement, je l'anime sur des décors (aéroport, plage, villa…), puis j'ajoute la voix off, les sous-titres karaoké, les écrans de l'app et la carte de fin IRLY.
Priorité : messages 1, 2, 3, 5 et 7. Les autres sont un bonus.
