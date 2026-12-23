namespace historia {
    // borra todos los textos de Historia que estén en pantalla
    export function clearAllText() {
        for (const bubble of getAllBubbles()) {
            bubble.destroy();
        }
    }

    export function getAllBubbles() {
        const all: Bubble[] = [];
        for (const sprite of game.currentScene().allSprites) {
            if (sprite instanceof Bubble) {
                all.push(sprite);
            }
        }
        return all;
    }
}
