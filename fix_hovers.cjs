const fs = require('fs');
const path = require('path');

const replacements = [
    { regex: /hover:dark:bg-gray-800 bg-gray-100/g, replacement: 'dark:hover:bg-gray-800 hover:bg-gray-100' },
    { regex: /hover:dark:bg-gray-700 bg-gray-200/g, replacement: 'dark:hover:bg-gray-700 hover:bg-gray-200' },
    { regex: /hover:dark:text-white text-gray-900/g, replacement: 'dark:hover:text-white hover:text-gray-900' },
    { regex: /hover:text-gray-200 dark:hover:bg-gray-800 hover:bg-gray-100/g, replacement: 'dark:hover:text-gray-200 hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100' },
    // Specifically looking at NavItem in Dashboard
    { regex: /hover:text-gray-200 dark:hover:bg-gray-800 hover:bg-gray-100/g, replacement: 'dark:hover:text-gray-200 hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100' }
];

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Quick fix for the NavItem in Dashboard
    content = content.replace(/hover:text-gray-200 hover:dark:bg-gray-800 bg-gray-100/g, 'dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-200');
    content = content.replace(/hover:dark:text-white text-gray-900/g, 'dark:hover:text-white hover:text-gray-900');
    content = content.replace(/hover:dark:text-gray-300 text-gray-700/g, 'dark:hover:text-gray-300 hover:text-gray-700');
    content = content.replace(/hover:dark:bg-gray-700 bg-gray-200/g, 'dark:hover:bg-gray-700 hover:bg-gray-200');
    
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
