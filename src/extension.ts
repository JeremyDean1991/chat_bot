import * as vscode from 'vscode';
import * as fs from 'fs';

let botActive = false;

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Complete JS file snippets with proper formatting
const snippets = [
    `// Calculator Module
function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) {
        console.log("Cannot divide by zero");
        return null;
    }
    return a / b;
}

// Test calculator
console.log(add(5, 3));
console.log(subtract(10, 4));
console.log(multiply(3, 6));
console.log(divide(8, 2));
`,

    `// Array Utilities
function sumArray(arr) {
    return arr.reduce((acc, val) => acc + val, 0);
}

function maxArray(arr) {
    return Math.max(...arr);
}

function minArray(arr) {
    return Math.min(...arr);
}

const numbers = [5, 2, 9, 1, 7];
console.log("Sum:", sumArray(numbers));
console.log("Max:", maxArray(numbers));
console.log("Min:", minArray(numbers));
`,

    `// Random utilities
function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray(arr) {
    for(let i = arr.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

const fruits = ["apple", "banana", "orange", "mango"];
console.log("Random fruit:", randomChoice(fruits));
console.log("Shuffled fruits:", shuffleArray(fruits));
`
];

// Type a snippet human-like with typos and corrections
async function typeSnippet(editor: vscode.TextEditor, snippet: string) {
    const filePath = editor.document.fileName;

    for (let i = 0; i < snippet.length; i++) {
        if (!botActive) return;

        let char = snippet[i];

        // 10% chance of typo on letters
        if (Math.random() < 0.1 && /[a-zA-Z]/.test(char)) {
            const wrongChar = String.fromCharCode(97 + Math.floor(Math.random() * 26));

            // Add wrong char
            let content = fs.readFileSync(filePath, 'utf8');
            content += wrongChar;
            fs.writeFileSync(filePath, content);
            editor.document.save();

            await sleep(Math.random() * 150 + 50);

            // Fix typo
            content = fs.readFileSync(filePath, 'utf8');
            content = content.slice(0, -1) + char;
            fs.writeFileSync(filePath, content);
            editor.document.save();
        } else {
            let content = fs.readFileSync(filePath, 'utf8');
            content += char;
            fs.writeFileSync(filePath, content);
            editor.document.save();
        }

        // Random typing speed 50ms - 250ms
        await sleep(Math.random() * 200 + 50);
    }
}

export function activate(context: vscode.ExtensionContext) {

    // Start bot
    let startDisposable = vscode.commands.registerCommand('extension.startBot', async () => {
        if (botActive) {
            vscode.window.showInformationMessage('Bot is already running!');
            return;
        }
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showInformationMessage('Open a file first!');
            return;
        }

        botActive = true;
        vscode.window.showInformationMessage('Bot started typing a complete JS file!');

        while (botActive) {
            const snippet = snippets[Math.floor(Math.random() * snippets.length)] + '\n';
            await typeSnippet(editor, snippet);
        }
    });

    // Stop bot
    let stopDisposable = vscode.commands.registerCommand('extension.stopBot', () => {
        if (!botActive) {
            vscode.window.showInformationMessage('Bot is not running!');
            return;
        }

        botActive = false;
        vscode.window.showInformationMessage('Bot stopped!');
    });

    context.subscriptions.push(startDisposable);
    context.subscriptions.push(stopDisposable);
}

export function deactivate() {
    botActive = false;
}
