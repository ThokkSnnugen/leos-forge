// Copia o LICENSE para build/license.txt em UTF-8 com BOM: sem o BOM, o instalador (NSIS)
// lê o texto como ANSI e estraga os acentos na página de licença.
// Uso: roda sozinho dentro de `npm run dist:win`.
import { readFileSync, writeFileSync } from 'node:fs';

const text = readFileSync('LICENSE', 'utf8').replace(/^﻿/, '');
writeFileSync('build/license.txt', `﻿${text.replace(/\r?\n/g, '\r\n')}`);
console.log('build/license.txt');
