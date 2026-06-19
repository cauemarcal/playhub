const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'styles.css');
const buffer = fs.readFileSync(filePath);

// Convert buffer to string, filtering out null bytes usually associated with bad encoding append
let content = buffer.toString('utf8').replace(/\0/g, '');

// Removing the bad block if it exists in a readable form (or close to it)
// It seems the append added: "/* Discount Badge Style */ ..." but with nulls.
// We'll just strip everything after the known good end and re-append.
const knownGoodEnd = ".account-type-card-secondary:hover {";
const lastIndex = content.lastIndexOf(knownGoodEnd);

if (lastIndex !== -1) {
    // Keep up to the closing brace of the known good block
    const closingBrace = content.indexOf('}', lastIndex);
    if (closingBrace !== -1) {
        content = content.substring(0, closingBrace + 1);
    }
}

// Append the new correct CSS
const newCss = `

/* Discount Badge Style */
.discount-badge {
    position: absolute;
    top: 0.5rem;
    left: 0.5rem;
    background: #22c55e; /* Green color for discount */
    color: white;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.75rem;
    z-index: 10;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    border: 2px solid white;
}
`;

fs.writeFileSync(filePath, content + newCss, 'utf8');
console.log('Fixed styles.css encoding and appended new styles.');
