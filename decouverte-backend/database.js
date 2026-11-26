//Importer le module better-sqlite3
const betterSqlite = require("better-sqlite3")

//Création d'une constante pour la base de données
const db = new betterSqlite("investetvous.db")

//Création d'une fonciton pour fermer une connexion admin
function closeDatabase() {
    db.close();
}

//Création d'une nouvelle table contacts 
db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
        -- Chaque contact aura son propre numéro entier qui sera unique, attribué automatique
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        -- Le nom et les autres champs seront sous format texte et seront obligatoires (à part la date)
        nom TEXT NOT NULL,

        prenom TEXT NOT NULL,

        email TEXT NOT NULL,

        telephone TEXT NOT NULL,

        objet TEXT NOT NULL,

        date TEXT,

        message TEXT NOT NULL,

        -- Date et heure de création générées automatiquement
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP

    );
`);

//Création d'une nouvelle table administrateurs
db.exec(`
    CREATE TABLE IF NOT EXISTS administrateurs (
        -- Chaque administrateur aura son propre numéro entier qui sera unique
        -- Les données administrateurs seront conservées dans la même base que les contacts

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        identifiant TEXT NOT NULL UNIQUE,

        mot_de_passe TEXT NOT NULL

    );
`);

//Préparer l'enregistrement d'un contact dans la base de données
const insertContact = db.prepare(`
    INSERT INTO contacts (
        nom,
        prenom,
        email,
        telephone,
        objet,
        date,
        message
    )
    
    VALUES (
        @nom,
        @prenom,
        @email,
        @telephone,
        @objet,
        @date,
        @message
    )
`);

// Création d'une requête préparée permettant de récupérer tous les contacts, triés du plus récent au plus ancien
const recupContact = db.prepare(`
    
    SELECT * FROM contacts
    ORDER BY created_at DESC

`);

// Création d'une requête préparée permettant de rechercher un contact par son id.
const recupContactParId = db.prepare(`
    
    SELECT * FROM contacts
    WHERE id = @id

`);

// Création d'une requête préparée permettant de modifier le statut du contact et en le selectionnant grâce à son id.
const modifStatutContact = db.prepare(`
    
    UPDATE contacts
    SET statut = @statut
    WHERE id = @id

`);

// Récupérer les informations des colonnes
const colonnes = db.prepare("PRAGMA table_info(contacts)").all();

// Vérifier si la colonne "statut" existe déjà
const colonneExiste = colonnes.some(colonne => colonne.name === "statut");

// Si elle n'existe pas, on l'ajoute
if (!colonneExiste) {
  db.exec("ALTER TABLE contacts ADD COLUMN statut TEXT NOT NULL DEFAULT 'nouvelle';");
  console.log("Colonne 'statut' ajoutée avec succès !");
} else {
  console.log("La colonne 'statut' existe déjà.");
}

//Préparer une requête d'insertion dans la bdd pour créer un compte admin
const insertAdministrateur = db.prepare(`
    
    -- Insérer un indentifiant et un mot de passe 
    INSERT INTO administrateurs (identifiant, mot_de_passe)
    VALUES (@identifiant, @mot_de_passe)
`);

//Permet à un autre fichier JavaScript d'importer la connexion avec require()
module.exports = {
    db,
    insertContact,
    recupContact,
    recupContactParId,
    modifStatutContact, 
    insertAdministrateur, 
    closeDatabase
};

/*Première insertion 
insertContact.run({
    nom: "Dupont",
    prenom: "Jean",
    email: "jean.dupont@gmail.com",
    telephone: "0612345678",
    objet: "Bilan patrimonial",
    date: null,
    message: "Je souhaite réaliser un bilan patrimonial."
}); */

/* Tests de fonctionnement avant rattachement à l'API Express

// Préparer la modification d'un contact
const updateContact = db.prepare(`
    UPDATE contacts
    SET objet = @objet
    WHERE id = @id
`);

updateContact.run({
    objet: "Conseil en investissement",
    id: 1
});

// Préparer la suppression d'un contact 
const deleteContact = db.prepare(`
    DELETE FROM contacts
    WHERE id = @id;    
`);

deleteContact.run({
    id: 1
});

// Préparer une requête pour récupérer tous les contacts
const selectContacts = db.prepare(`
    SELECT * FROM contacts
`);

// Récupérer et afficher tous les contacts
const contacts = selectContacts.all();

console.log(contacts);*/