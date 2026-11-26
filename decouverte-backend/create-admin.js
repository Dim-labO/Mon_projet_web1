//Création du script de création de compte 

require("dotenv").config();

// Imports
const { insertAdministrateur, closeDatabase } = require("./database");
const bcrypt = require("bcryptjs");

const saltRounds = 12;

async function main() {
    try {
        // Récupérer les variables
        const identifiant = process.env.ADMIN_IDENTIFIANT;
        const motDePasse = process.env.ADMIN_MOT_DE_PASSE;

        // Vérifier leur présence
        if (!identifiant || !motDePasse) {
            throw new Error("Identifiant ou mot de passe manquant.");
        }

        // Hacher le mot de passe
        const hashPassword = await bcrypt.hash(motDePasse, saltRounds);

        // Enregistrer dans SQLite

        insertAdministrateur.run({
            identifiant: identifiant,
            mot_de_passe: hashPassword
        });
        console.log("Administrateur créé avec succès !");

    } 
    catch (erreur) {

        console.error("Erreur lors de la création :", erreur);
    }
     
    finally {
      
        // Fermer la connexion SQLite
        closeDatabase();
    } 
}

main();
