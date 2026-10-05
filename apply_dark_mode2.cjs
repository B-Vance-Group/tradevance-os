const fs = require('fs');
const path = require('path');

const replacements = [
    { regex: /(?<!dark:)text-\[\#eef2f6\]/g, replacement: 'dark:text-[#eef2f6] text-gray-900' },
    { regex: /(?<!dark:)text-\[\#a0abb6\]/g, replacement: 'dark:text-[#a0abb6] text-gray-600' },
    { regex: /(?<!dark:)text-\[\#75818d\]/g, replacement: 'dark:text-[#75818d] text-gray-500' },
    { regex: /(?<!dark:)bg-black/g, replacement: 'dark:bg-black bg-white' }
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
