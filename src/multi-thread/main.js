const { Worker } = require('worker_threads');
const os = require('os');

// Fonction utilitaire pour diviser la chaîne en N morceaux
const chunkString = (str, numChunks) => {
    const chunkSize = Math.ceil(str.length / numChunks);
    const chunks = [];
    for (let i = 0; i < str.length; i += chunkSize) {
        chunks.push(str.slice(i, i + chunkSize));
    }
    return chunks;
};

const isInsideMultithreaded = (s, alphabet) => {
    return new Promise((resolve) => {
        // 1. Initialisation
        const numThreads = os.cpus().length; // Utilise tous les cœurs disponibles (K)
        const alphabetSet = Array.from(new Set(alphabet)); // O(N) : Set pour lookups O(1), converti en Array pour le transfert
        const chunks = chunkString(s, numThreads);

        let workersFinished = 0;
        let result = true;

        const checkWorkerResult = (workerResult) => {
            workersFinished++;
            if (workerResult === false) {
                // Arrêt immédiat si un thread trouve un caractère invalide
                result = false;
                // Important: arrêter les autres workers s'ils sont encore en cours (optimisation)
                // (Non implémenté ici pour la concision, mais crucial en production)
            }
            
            // Si tous les workers ont fini ou si on a déjà trouvé "false"
            if (workersFinished === chunks.length) {
                resolve(result);
            }
        };

        // 2. Création et lancement des workers
        chunks.forEach(chunk => {
            if (result === false) return; // Ne pas démarrer si on sait déjà que c'est faux
            
            const worker = new Worker('./worker.js');

            // Envoyer la sous-chaîne et l'alphabet Set
            worker.postMessage({ chunk, alphabetSet });

            // Écouter le résultat du worker
            worker.on('message', checkWorkerResult);
            
            worker.on('error', (err) => {
                console.error("Worker error:", err);
                // Gérer l'erreur comme un échec
                checkWorkerResult(false);
            });
        });
        
        // Cas où la chaîne est vide
        if (chunks.length === 0) resolve(true);
    });
};

// --- Exemple d'utilisation ---
const s1 = 'azerty';
const alphabet1 = 'abcdefghijklmnopqrstuvwxyz'; // Vrai
const s2 = 'd';
const alphabet2 = 'abc'; // Faux

isInsideMultithreaded(s1, alphabet1).then(res => console.log(`'${s1}' inside '${alphabet1}': ${res}`));
isInsideMultithreaded(s2, alphabet2).then(res => console.log(`'${s2}' inside '${alphabet2}': ${res}`));
