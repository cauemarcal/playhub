import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'public', 'promocoes_psn.json');

try {
    const rawData = fs.readFileSync(filePath, 'utf8');
    const games = JSON.parse(rawData);

    const unos = games.filter(p => p.nome && p.nome.toLowerCase().includes("uno"));
    const witchers = games.filter(p => p.nome && p.nome.toLowerCase().includes("witcher"));
    const sims = games.filter(p => p.nome && p.nome.toLowerCase().includes("the sims"));
    const chess = games.filter(p => p.nome && p.nome.toLowerCase().includes("chess ultra"));
    const pacotes = games.filter(p => p.nome && (p.nome.toLowerCase().includes("pacote") || p.nome.toLowerCase().includes("complemento")));

    console.log(`Uno count: ${unos.length}`);
    console.log(`Witcher count: ${witchers.length}`);
    console.log(`The Sims count: ${sims.length}`); // Should be 0
    console.log(`Chess Ultra count: ${chess.length}`); // Should be 0
    console.log(`Pacotes count: ${pacotes.length}`); // Should be 0

} catch (err) {
    console.error(err);
}
