import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.join(__dirname, 'promocoes_80-off.json');
const gamesDumpPath = path.join(__dirname, 'games_dump_complete.json');
const outputPath = path.join(__dirname, 'promo-80-off-data.js');

try {
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    const jsonData = JSON.parse(rawData);

    // Load rich descriptions
    const gamesDumpRaw = fs.readFileSync(gamesDumpPath, 'utf8');
    const gamesDump = JSON.parse(gamesDumpRaw);

    const richDescriptionMap = {};

    gamesDump.forEach(game => {
        if (!game.title) return;
        // Normalize keys
        const cleanKey = game.title.toUpperCase()
            .replace(/\s*-\s*PS4/g, '')
            .replace(/\s*PARA\s*PS4/g, '')
            .replace(/\s*PS4/g, '')
            .trim();

        if (game.description) {
            richDescriptionMap[cleanKey] = game.description;
        }
    });

    const mappedData = jsonData.map((item, index) => {
        let category = 'others';
        const titleUpper = item.name.toUpperCase();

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

        // Determine platform from name
        let platform = 'PS4';
        if (titleUpper.includes('PS5')) platform = 'PS5';
        if (titleUpper.includes('PS4') && titleUpper.includes('PS5')) platform = 'PS4 / PS5';

        // Match Rich Description
        const cleanName = titleUpper
            .replace(/\s*-\s*PS4/g, '')
            .replace(/\s*PARA\s*PS4/g, '')
            .replace(/\s*PS4/g, '')
            .trim();

        let richDesc = richDescriptionMap[cleanName]; // Exact match first

        if (!richDesc) {
            // Try searching keys
            const foundKey = Object.keys(richDescriptionMap).find(k => k.includes(cleanName) || cleanName.includes(k));
            if (foundKey) richDesc = richDescriptionMap[foundKey];
        }

        const fallbackDesc = `Jogo ${item.name} original. Garantia vitalícia. Suporte dedicado.`;

        const isPrimary = item.type === 'Primária';
        const basePrice = Number(item.priceValue);
        const finalPrice = (isPrimary ? (basePrice + 40) : (basePrice + 30)) + 0.90;

        return {
            id: `80off-${index + 1}`,
            title: item.name,
            image_url: item.image,
            platform: platform,
            account_type: isPrimary ? 'primary' : 'secondary',
            price: finalPrice,
            original_price: (item.priceValue * 10).toFixed(2),
            category: category,
            description: richDesc || fallbackDesc
        };
    });

    const fileContent = `window.promo80Off = ${JSON.stringify(mappedData, null, 2)};`;
    fs.writeFileSync(outputPath, fileContent);
    console.log('Successfully updated promo-80-off-data.js with Rich Data');

} catch (err) {
    console.error('Error processing JSON:', err);
}
