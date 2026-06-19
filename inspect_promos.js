import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'public', 'promocoes_psn.json');

try {
    const rawData = fs.readFileSync(filePath, 'utf8');
    const promotions = JSON.parse(rawData);

    const unos = promotions.filter(p => p.nome && p.nome.toLowerCase().includes("uno"));

    console.log("UNO games:");
    unos.forEach(g => {
        console.log(`- ${g.nome} | Original: ${g.preco_original} | Atual: ${g.preco_atual}`);
    });

    const sims = promotions.filter(p => p.nome && p.nome.toLowerCase().includes("the sims"));
    console.log(`The Sims games: ${sims.length}`);

    const chess = promotions.filter(p => p.nome && p.nome.toLowerCase().includes("chess ultra"));
    console.log(`Chess Ultra games: ${chess.length}`);

} catch (err) {
    console.error(err);
}
