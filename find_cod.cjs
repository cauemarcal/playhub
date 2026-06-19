const fs = require('fs');
const data = JSON.parse(fs.readFileSync('games_dump_complete.json', 'utf8'));
const games = data.filter(g => g.title.includes('Call of Duty') && g.title.includes('Cold War'));
console.log(JSON.stringify(games, null, 2));
