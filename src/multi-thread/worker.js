const { parentPort } = require('worker_threads');

// Le thread worker reçoit les données du thread principal
parentPort.on('message', ({ chunk, alphabetSet }) => {
    // Créer le Set directement ici ou le recevoir, mais la réception est plus simple
    // Pour la simplicité, on le reconstruit à partir d'un Array reçu (Set n'est pas transférable)
    const set = new Set(alphabetSet);
    
    // Vérification O(M/K)
    for (const char of chunk) {
        if (!set.has(char)) {
            // Si un caractère n'est pas trouvé, on arrête et on notifie le thread principal
            parentPort.postMessage(false);
            return;
        }
    }
    
    // Si tout le chunk est valide, on notifie le thread principal
    parentPort.postMessage(true);
});