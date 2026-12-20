# mathieu-birthday-arcade
Une arcade rétro de Noël pour souhaiter un joyeux anniversaire à Mathieu.

Le site est statique et ne requiert ni compte, ni serveur applicatif, ni dépendance. Pour le lancer localement, exécuter `python -m http.server 8000` dans ce dossier, puis ouvrir `http://localhost:8000/`. Les progrès sont enregistrés dans le stockage local du navigateur ; « Rejouer depuis le début » les efface sur cet appareil.

Les illustrations et les sons synthétisés sont originaux. Les noms d'œuvres et de personnages sont utilisés comme références ; aucune photo n'est incluse. Le son reste coupé jusqu'à activation volontaire.

Dans la mission, protège 12 cibles avant que 4 décorations ne soient volées. La partie démarre à la demande ; un mode tranquille et une pause sont disponibles. Le secret débloqué reste accessible depuis la borne sur cet appareil.

Tests unitaires : `node --test game.test.mjs`.
