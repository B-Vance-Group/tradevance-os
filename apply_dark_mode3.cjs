const fs = require('fs');
const path = require('path');

const replacements = [
    { regex: /(?<!dark:)bg-\[\#000000\]/g, replacement: 'dark:bg-[#000000] bg-gray-100' },
    { regex: /(?<!dark:)bg-\[\#0a0f14\]/g, replacement: 'dark:bg-[#0a0f14] bg-white' },
    { regex: /(?<!dark:)bg-\[\#0b1016\]/g, replacement: 'dark:bg-[#0b1016] bg-gray-50' },
    { regex: /(?<!dark:)bg-\[\#0c131a\]/g, replacement: 'dark:bg-[#0c131a] bg-white' },
    { regex: /(?<!dark:)bg-\[\#0d141c\]/g, replacement: 'dark:bg-[#0d141c] bg-white' },
    { regex: /(?<!dark:)bg-\[\#1e2936\]/g, replacement: 'dark:bg-[#1e2936] bg-gray-100' },
    { regex: /(?<!dark:)from-\[\#0c131b\]/g, replacement: 'dark:from-[#0c131b] from-gray-50' },
    { regex: /(?<!dark:)via-\[\#070b10\]/g, replacement: 'dark:via-[#070b10] via-gray-100' },
    { regex: /(?<!dark:)to-\[\#000000\]/g, replacement: 'dark:to-[#000000] to-gray-200' },
];

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    for (const r of replacements) {
        content = content.replace(r.regex, r.replacement);
    }
    
    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            processFile(fullPath);
        }
    }
}

walk(path.join(__dirname, 'src'));
