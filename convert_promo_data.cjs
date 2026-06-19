const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, 'promocoes_80-off.json');
const catalogPath = path.join(__dirname, 'featured_full_data.json');
const outputPath = path.join(__dirname, 'promo-80-off-data.js');

try {
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    const promoGames = JSON.parse(rawData);

    const rawCatalog = fs.readFileSync(catalogPath, 'utf8');
    const catalogGames = JSON.parse(rawCatalog);

    // Normalize function for titles
    const normalize = (str) => {
        return str.toLowerCase()
            .replace(/[^a-z0-9]/g, '')
            .replace(/para ps4/g, '')
            .replace(/para ps5/g, '')
            .replace(/ps4/g, '')
            .replace(/ps5/g, '')
            .replace(/midia digital/g, '');
    };

    const mappedData = promoGames.map((item, index) => {
        let category = 'others';
        const titleUpper = item.name.toUpperCase();

        // Improved categorization
        if (titleUpper.includes('FIFA') || titleUpper.includes('NBA') || titleUpper.includes('F1') || titleUpper.includes('GRAN TURISMO') || titleUpper.includes('RIDE') || titleUpper.includes('PES') || titleUpper.includes('EFOOTBALL') || titleUpper.includes('UFC') || titleUpper.includes('MADDEN') || titleUpper.includes('NHL') || titleUpper.includes('WWE')) {
            category = 'sports';
        } else if (titleUpper.includes('LEGO') || titleUpper.includes('MINECRAFT') || titleUpper.includes('SONIC') || titleUpper.includes('CRASH') || titleUpper.includes('SPYRO') || titleUpper.includes('RAYMAN') || titleUpper.includes('LITTLEBIGPLANET') || titleUpper.includes('RATCHET') || titleUpper.includes('KNACK') || titleUpper.includes('OVERCOOKED') || titleUpper.includes('PLANTS VS ZOMBIES')) {
            category = 'lego';
        } else if (titleUpper.includes('RESIDENT EVIL') || titleUpper.includes('OUTLAST') || titleUpper.includes('EVIL WITHIN') || titleUpper.includes('ALIEN') || titleUpper.includes('DEAD SPACE') || titleUpper.includes('UNTIL DAWN') || titleUpper.includes('LAST OF US') || titleUpper.includes('DYING LIGHT') || titleUpper.includes('DAYS GONE')) {
            category = 'terror';
        } else if (titleUpper.includes('GOD OF WAR') || titleUpper.includes('ASSASSINS CREED') || titleUpper.includes('GTA') || titleUpper.includes('GRAND THEFT AUTO') || titleUpper.includes('RED DEAD') || titleUpper.includes('UNCHARTED') || titleUpper.includes('HORIZON') || titleUpper.includes('SPIDER-MAN') || titleUpper.includes('BATMAN') || titleUpper.includes('WITCHER') || titleUpper.includes('CYBERPUNK') || titleUpper.includes('FAR CRY') || titleUpper.includes('WATCH DOGS') || titleUpper.includes('TOMB RAIDER') || titleUpper.includes('SHADOW OF THE COLOSSUS') || titleUpper.includes('MAFIA') || titleUpper.includes('YAKUZA') || titleUpper.includes('DARK SOULS') || titleUpper.includes('BLOODBORNE') || titleUpper.includes('SEKIRO') || titleUpper.includes('ELDEN RING') || titleUpper.includes('GHOST OF TSUSHIMA')) {
            category = 'action';
        } else if (titleUpper.includes('MORTAL KOMBAT') || titleUpper.includes('STREET FIGHTER') || titleUpper.includes('TEKKEN') || titleUpper.includes('INJUSTICE') || titleUpper.includes('DRAGON BALL') || titleUpper.includes('NARUTO') || titleUpper.includes('ONE PUNCH') || titleUpper.includes('MY HERO') || titleUpper.includes('DEMON SLAYER') || titleUpper.includes('JUMP FORCE') || titleUpper.includes('GUILTY GEAR') || titleUpper.includes('SOULCALIBUR')) {
            category = 'fight';
        } else if (titleUpper.includes('CALL OF DUTY') || titleUpper.includes('BATTLEFIELD') || titleUpper.includes('RAINBOW SIX') || titleUpper.includes('DOOM') || titleUpper.includes('WOLFENSTEIN') || titleUpper.includes('FAR CRY') || titleUpper.includes('METRO') || titleUpper.includes('BORDERLANDS') || titleUpper.includes('DESTINY') || titleUpper.includes('OVERWATCH') || titleUpper.includes('PUBG') || titleUpper.includes('APEX') || titleUpper.includes('FORTNITE') || titleUpper.includes('VALORANT') || titleUpper.includes('CS:GO')) {
            category = 'shooting';
        }

        // Determine platform
        let platform = 'PS4';
        if (titleUpper.includes('PS5')) platform = 'PS5';
        if (titleUpper.includes('PS4') && titleUpper.includes('PS5')) platform = 'PS4 / PS5';

        // Find better description
        const promoNormTitle = normalize(item.name);
        const matchedGame = catalogGames.find(g => normalize(g.title).includes(promoNormTitle) || promoNormTitle.includes(normalize(g.title)));

        let description = `Jogo ${item.name} original. Garantia vitalícia. Suporte dedicado.`;
        if (matchedGame && matchedGame.description) {
            description = matchedGame.description;
        }

        // Pricing Logic
        let rawPrice = item.priceValue;
        let finalPrice = rawPrice + 30;

        // Apply .90 ending
        finalPrice = Math.floor(finalPrice) + 0.90;

        const originalPrice = finalPrice * 5; // High original price for 80% discount look
        const discountPercentage = Math.round(((originalPrice - finalPrice) / originalPrice) * 100);

        return {
            id: `80off-${index + 1}`,
            title: item.name,
            image_url: item.image,
            platform: platform,
            account_type: item.type === 'Primária' ? 'primary' : 'secondary',
            price: finalPrice,
            original_price: originalPrice.toFixed(2),
            discount_percentage: discountPercentage,
            category: category,
            description: description
        };
    });

    const fileContent = `window.promo80Off = ${JSON.stringify(mappedData, null, 2)};`;
    fs.writeFileSync(outputPath, fileContent);
    console.log('Successfully updated promo-80-off-data.js with descriptions');

} catch (err) {
    console.error('Error processing JSON:', err);
}
