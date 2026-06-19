const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, 'promocoes_primaria_25.json');
const outputPath = path.join(__dirname, 'promo-2games-data-v2.js');

try {
    const rawData = fs.readFileSync(inputPath, 'utf8');
    const gamesHelper = JSON.parse(rawData);

    const newGames = gamesHelper.map((game, index) => {
        // Determine Category
        let category = 'others';
        const titleLower = game.name ? game.name.toLowerCase() : '';

        if (titleLower.includes('terror') || titleLower.includes('resident evil') || titleLower.includes('evil') || titleLower.includes('dark pictures') || titleLower.includes('hello neighbor') || titleLower.includes('until dawn') || titleLower.includes('outlast') || titleLower.includes('alien') || titleLower.includes('days gone') || titleLower.includes('dying light') || titleLower.includes('left 4 dead')) {
            category = 'terror';
        } else if (titleLower.includes('luta') || titleLower.includes('fighter') || titleLower.includes('mortal kombat') || titleLower.includes('street fighter') || titleLower.includes('tekken') || titleLower.includes('injustice') || titleLower.includes('ufc') || titleLower.includes('wwe') || titleLower.includes('dragon ball')) {
            category = 'fight';
        } else if (titleLower.includes('esporte') || titleLower.includes('corrida') || titleLower.includes('futebol') || titleLower.includes('fifa') || titleLower.includes('nba') || titleLower.includes('pes ') || titleLower.includes('efootball') || titleLower.includes('gran turismo') || titleLower.includes('need for speed') || titleLower.includes('f1 ') || titleLower.includes('ride ') || titleLower.includes('moto gp') || titleLower.includes('tony hawk') || titleLower.includes('crew') || titleLower.includes('cars')) {
            category = 'sports';
        } else if (titleLower.includes('infantil') || titleLower.includes('lego') || titleLower.includes('family') || titleLower.includes('minecraft') || titleLower.includes('crash') || titleLower.includes('spyro') || titleLower.includes('sonic') || titleLower.includes('ratchet') || titleLower.includes('knack') || titleLower.includes('littlebigplanet') || titleLower.includes('rayman') || titleLower.includes('overcooked') || titleLower.includes('plants vs zombies')) {
            category = 'lego';
        } else if (titleLower.includes('tiro') || titleLower.includes('call of duty') || titleLower.includes('battlefield') || titleLower.includes('far cry') || titleLower.includes('sniper') || titleLower.includes('ghost recon') || titleLower.includes('rainbow six') || titleLower.includes('doom') || titleLower.includes('wolfenstein') || titleLower.includes('borderlands') || titleLower.includes('division') || titleLower.includes('metro')) {
            category = 'shooting';
        } else if (titleLower.includes('aventura') || titleLower.includes('acao') || titleLower.includes('ação') || titleLower.includes('assassins creed') || titleLower.includes('god of war') || titleLower.includes('spider') || titleLower.includes('last of us') || titleLower.includes('horizon') || titleLower.includes('uncharted') || titleLower.includes('red dead') || titleLower.includes('watch dogs') || titleLower.includes('gta') || titleLower.includes('grand theft auto') || titleLower.includes('mafia') || titleLower.includes('tomb raider')) {
            category = 'action';
        }

        // Determine Platform
        let platform = 'PS4';
        if (titleLower.includes('ps5')) {
            platform = 'PS5';
        }

        // Map account type
        let accountType = 'primary'; // Default for this file since it's promocoes_primaria

        return {
            id: String(index + 1),
            title: game.name,
            image_url: game.image,
            platform: platform,
            account_type: accountType,
            price: game.priceValue, // Use numerical value
            cost: game.priceValue, // Used for bundle price calculation
            quantity_required: 2,
            category: category
        };
    });

    const fileContent = `window.promo2Games = ${JSON.stringify(newGames, null, 2)};`;

    fs.writeFileSync(outputPath, fileContent);
    console.log(`Successfully converted ${newGames.length} games to ${outputPath}`);

} catch (error) {
    console.error('Error converting data:', error);
}
