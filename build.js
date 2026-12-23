// node build.js — 将无依赖的模板、内核、界面逻辑打包成单文件。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const template = read('template.html');
const result = template.replace('/*__CORE__*/', () => read('core.js')).replace('/*__UI__*/', () => read('ui.js'));
if (result.includes('/*__CORE__*/') || result.includes('/*__UI__*/')) throw new Error('未完成构建');
fs.writeFileSync(path.join(__dirname, 'index.html'), result, 'utf8');
console.log('Built index.html');
