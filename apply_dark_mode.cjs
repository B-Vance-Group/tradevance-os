const fs = require('fs');
const path = require('path');

const replacements = [
    { regex: /(?<!dark:)bg-\[\#070b10\]/g, replacement: 'dark:bg-[#070b10] bg-gray-50' },
    { regex: /(?<!dark:)bg-\[\#101922\]/g, replacement: 'dark:bg-[#101922] bg-white' },
    { regex: /(?<!dark:)bg-\[\#0c131b\]/g, replacement: 'dark:bg-[#0c131b] bg-white' },
    { regex: /(?<!dark:)text-white/g, replacement: 'dark:text-white text-gray-900' },
    { regex: /(?<!dark:)text-gray-400/g, replacement: 'dark:text-gray-400 text-gray-600' },
    { regex: /(?<!dark:)text-gray-300/g, replacement: 'dark:text-gray-300 text-gray-700' },
    { regex: /(?<!dark:)border-gray-800/g, replacement: 'dark:border-gray-800 border-gray-200' },
    { regex: /(?<!dark:)border-gray-700/g, replacement: 'dark:border-gray-700 border-gray-300' },
    { regex: /(?<!dark:)bg-gray-800/g, replacement: 'dark:bg-gray-800 bg-gray-100' },
    { regex: /(?<!dark:)bg-gray-700/g, replacement: 'dark:bg-gray-700 bg-gray-200' },
    { regex: /(?<!dark:)bg-\[\#151e28\]/g, replacement: 'dark:bg-[#151e28] bg-white' },
    { regex: /(?<!dark:)bg-\[\#151f2b\]/g, replacement: 'dark:bg-[#151f2b] bg-white' },
    { regex: /(?<!dark:)bg-\[\#121a24\]/g, replacement: 'dark:bg-[#121a24] bg-white' },
    { regex: /(?<!dark:)bg-\[\#1a2634\]/g, replacement: 'dark:bg-[#1a2634] bg-gray-100' },
    { regex: /(?<!dark:)bg-\[\#15202b\]\/50/g, replacement: 'dark:bg-[#15202b]/50 bg-gray-50' },
    { regex: /(?<!dark:)hover:bg-gray-800/g, replacement: 'dark:hover:bg-gray-800 hover:bg-gray-100' },
    { regex: /(?<!dark:)hover:text-white/g, replacement: 'dark:hover:text-white hover:text-gray-900' },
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
