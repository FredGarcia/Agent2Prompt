-- Nettoyage des données de démonstration de ABCDE-3620 : retire exactement ce que charge
-- ABCDE-3620-2/demo/donnees.sql, dans l'ordre inverse de son chargement. Données fictives.
delete from ligne_commande where id in (1, 2, 3);
delete from commande where id in (1, 2);
