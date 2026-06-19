const fs = require('fs');

const inputFile = 'promocoes_80-off.json';
const outputFile = 'promo-80-off-data.js';

const rawData = fs.readFileSync(inputFile, 'utf8');
const games = JSON.parse(rawData);

function calculatePrice(priceValue) {
    let newPrice;
    if (priceValue <= 9) {
        newPrice = priceValue + 10;
    } else {
        newPrice = priceValue + 15;
    }
    // Round down to integer and add 0.90
    return Math.floor(newPrice) + 0.90;
}

function getPlatform(name) {
    if (name.toUpperCase().includes('PS5')) return 'PS5';
    return 'PS4';
}

function getCategory(name) {
    const n = name.toUpperCase();
    if (n.includes('FIFA') || n.includes('NBA') || n.includes('PES') || n.includes('F1 20') || n.includes('GRAN TURISMO') || n.includes('RIDE') || n.includes('UFC') || n.includes('MADDEN') || n.includes('SKATE') || n.includes('NHL') || n.includes('FOOTBALL')) return 'sports';
    if (n.includes('LEGO')) return 'lego';
    if (n.includes('RESIDENT EVIL') || n.includes('SILENT HILL') || n.includes('OUTLAST') || n.includes('EVIL WITHIN') || n.includes('UNTIL DAWN') || n.includes('LITTLE NIGHTMARES') || n.includes('FIVE NIGHTS')) return 'terror';
    if (n.includes('MORTAL KOMBAT') || n.includes('INJUSTICE') || n.includes('STREET FIGHTER') || n.includes('TEKKEN') || n.includes('DRAGON BALL') || n.includes('NARUTO')) return 'fight';
    if (n.includes('CALL OF DUTY') || n.includes('BATTLEFIELD') || n.includes('FAR CRY') || n.includes('RAINBOW SIX') || n.includes('SNIPER') || n.includes('DOOM') || n.includes('WOLFENSTEIN') || n.includes('METRO') || n.includes('BORDERLANDS')) return 'shooting';
    if (n.includes('GOD OF WAR') || n.includes('ASSASSINS CREED') || n.includes('SPIDER') || n.includes('UNCHARTED') || n.includes('TOMB RAIDER') || n.includes('RED DEAD') || n.includes('GTA') || n.includes('LAST OF US') || n.includes('HORIZON') || n.includes('BATMAN') || n.includes('METAL GEAR') || n.includes('WATCH DOGS')) return 'action';

    return 'others';
}

const processedGames = games.map((game, index) => {
    return {
        id: (index + 1).toString(),
        title: game.name,
        image_url: game.image,
        platform: getPlatform(game.name),
        account_type: game.type.toLowerCase() === 'primária' ? 'primary' : 'secondary',
        price: calculatePrice(game.priceValue),
        original_price: game.priceValue, // Keeping for reference if needed
        category: getCategory(game.name)
    };
});

const fileContent = `window.promo90Off = ${JSON.stringify(processedGames, null, 2)};`;

fs.writeFileSync(outputFile, fileContent);
console.log(`Successfully generated ${outputFile} with ${processedGames.length} games.`);
