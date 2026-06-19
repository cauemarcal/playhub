const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, 'promocoes_geral.json');
const outputPath = path.join(__dirname, 'main-catalog-data.js');

try {
    const rawData = fs.readFileSync(inputPath, 'utf8');
    const gamesHelper = JSON.parse(rawData);

    const newGames = gamesHelper.map((game, index) => {
        // Determine Category
        let category = 'outros';
        const titleLower = game.name ? game.name.toLowerCase() : '';
        const genreString = (game.genres || []).join(' ').toLowerCase();
        // Also check specifications genre
        const specGenre = game.specifications && game.specifications.genre ? game.specifications.genre.toLowerCase() : '';
        const combinedGenre = genreString + ' ' + specGenre + ' ' + titleLower;

        if (combinedGenre.includes('terror') || combinedGenre.includes('resident evil') || combinedGenre.includes('evil') || combinedGenre.includes('dark pictures') || combinedGenre.includes('hello neighbor') || combinedGenre.includes('until dawn') || combinedGenre.includes('outlast') || combinedGenre.includes('alien') || combinedGenre.includes('days gone') || combinedGenre.includes('dying light') || combinedGenre.includes('left 4 dead')) {
            category = 'terror';
        } else if (combinedGenre.includes('luta') || combinedGenre.includes('fighter') || combinedGenre.includes('mortal kombat') || combinedGenre.includes('street fighter') || combinedGenre.includes('tekken') || combinedGenre.includes('injustice') || combinedGenre.includes('ufc') || combinedGenre.includes('wwe') || combinedGenre.includes('dragon ball')) {
            category = 'luta';
        } else if (combinedGenre.includes('esporte') || combinedGenre.includes('corrida') || combinedGenre.includes('futebol') || combinedGenre.includes('fifa') || combinedGenre.includes('nba') || combinedGenre.includes('pes ') || combinedGenre.includes('efootball') || combinedGenre.includes('gran turismo') || combinedGenre.includes('need for speed') || combinedGenre.includes('f1 ') || combinedGenre.includes('ride ') || combinedGenre.includes('moto gp') || combinedGenre.includes('tony hawk') || combinedGenre.includes('crew') || combinedGenre.includes('cars')) {
            category = 'esporte';
        } else if (combinedGenre.includes('infantil') || combinedGenre.includes('lego') || combinedGenre.includes('family') || combinedGenre.includes('minecraft') || combinedGenre.includes('crash') || combinedGenre.includes('spyro') || combinedGenre.includes('sonic') || combinedGenre.includes('ratchet') || combinedGenre.includes('knack') || combinedGenre.includes('littlebigplanet') || combinedGenre.includes('rayman') || combinedGenre.includes('overcooked') || combinedGenre.includes('plants vs zombies')) {
            category = 'infantil';
        } else if (combinedGenre.includes('tiro') || combinedGenre.includes('call of duty') || combinedGenre.includes('battlefield') || combinedGenre.includes('far cry') || combinedGenre.includes('sniper') || combinedGenre.includes('ghost recon') || combinedGenre.includes('rainbow six') || combinedGenre.includes('doom') || combinedGenre.includes('wolfenstein') || combinedGenre.includes('borderlands') || combinedGenre.includes('division') || combinedGenre.includes('metro')) {
            category = 'acao'; // Mapping shooting to action for consistency with main.js logic or adding new category
        } else if (combinedGenre.includes('aventura') || combinedGenre.includes('assassins creed') || combinedGenre.includes('god of war') || combinedGenre.includes('spider') || combinedGenre.includes('last of us') || combinedGenre.includes('horizon') || combinedGenre.includes('uncharted') || combinedGenre.includes('red dead') || combinedGenre.includes('watch dogs') || combinedGenre.includes('gta') || combinedGenre.includes('grand theft auto') || combinedGenre.includes('mafia') || combinedGenre.includes('tomb raider')) {
            category = 'aventura';
        } else if (combinedGenre.includes('rpg')) {
            category = 'rpg';
        } else if (combinedGenre.includes('acao') || combinedGenre.includes('ação')) {
            category = 'acao';
        }

        // Determine Platform
        let platform = 'PS4';
        if (game.specifications && game.specifications.platform && game.specifications.platform.toLowerCase().includes('ps5')) {
            platform = 'PS5';
        } else if (titleLower.includes('ps5')) {
            platform = 'PS5';
        }

        // Prices directly from the JSON fields `valor` (Primary) and `Valor` (Secondary)
        // Ensure they are numbers
        // Pricing Logic
        function calculateNewPrice(price) {
            if (!price) return 0;

            // Apply Increase
            let newPrice = price;
            if (price <= 20) {
                newPrice += 35;
            } else if (price <= 100) {
                newPrice += 40;
            } else if (price <= 200) {
                newPrice += 35;
            } else {
                newPrice += 25;
            }

            // Apply Rounding Logic
            let integerPart = Math.floor(newPrice);
            let lastDigit = integerPart % 10;
            let finalPrice;

            if (lastDigit === 0) {
                // 50 -> 49.90
                finalPrice = (integerPart - 1) + 0.90;
            } else if (lastDigit >= 1 && lastDigit <= 5) {
                // 1..5 -> x4.90
                finalPrice = (Math.floor(integerPart / 10) * 10) + 4.90;
            } else {
                // 6..9 -> x9.90
                finalPrice = (Math.floor(integerPart / 10) * 10) + 9.90;
            }

            return parseFloat(finalPrice.toFixed(2));
        }

        let primaryPrice = typeof game.valor === 'number' ? game.valor : 0;
        let secondaryPrice = typeof game.Valor === 'number' ? game.Valor : 0;

        let newPrimaryPrice = calculateNewPrice(primaryPrice);
        let newSecondaryPrice = calculateNewPrice(secondaryPrice);

        // Ensure minimum difference
        if (newPrimaryPrice - newSecondaryPrice < 5) {
            // "Faça com que a secundária tenha pelo menos R$10,00 de diferença da primária"
            // We decrease secondary price to be 10 less than primary
            newSecondaryPrice = parseFloat((newPrimaryPrice - 10).toFixed(2));
        }

        return {
            id: String(index + 1),
            title: game.name,
            platform: platform,
            image_url: game.image,
            description: game.fullDescription || game.description,
            category: category,
            primaryAccount: {
                pixPrice: newPrimaryPrice,
                installmentPrice: newPrimaryPrice
            },
            secondaryAccount: {
                pixPrice: newSecondaryPrice,
                installmentPrice: newSecondaryPrice
            }
        };
    });

    const fileContent = `window.mainCatalog = ${JSON.stringify(newGames, null, 2)};`;

    fs.writeFileSync(outputPath, fileContent);
    console.log(`Successfully converted ${newGames.length} games to ${outputPath}`);

} catch (error) {
    console.error('Error converting data:', error);
}
