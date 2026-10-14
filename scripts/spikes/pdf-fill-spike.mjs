import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PDFDocument, PDFName } from 'pdf-lib';

const SRC = 'fontes/GURPS 4ed Planilha Personagem Editavel v2.6.pdf';
const OUT_DIR = 'spikes-out';
const FLATTEN = process.argv.includes('--flatten');

const VALUES = {
  'GURPS[0].Page1[0].Nome[0]': 'Kael',
  'GURPS[0].Page1[0].Jogador[0]': 'Teste',
  'GURPS[0].Page1[0].ST[0]': '12',
  'GURPS[0].Page1[0].DX[0]': '13',
  'GURPS[0].Page1[0].IQ[0]': '10',
  'GURPS[0].Page1[0].HT[0]': '11',
  'GURPS[0].Page1[0].PV[0]': '12',
  'GURPS[0].Page1[0].Esquiva[0]': '9',
  'GURPS[0].Page1[0].Vel_Basica[0]': '6,00',
  'GURPS[0].Page1[0].Dano_GdP[0]': '1d-1',
  'GURPS[0].Page1[0].Dano_GeB[0]': '1d+2',
  'GURPS[0].Page1[0].Vantagem1[0]': 'Reflexos em Combate',
  'GURPS[0].Page1[0].Pericia1[0]': 'Espadas de Lâmina Larga',
  'GURPS[0].Page1[0].NH1[0]': '14',
};

const pdf = await PDFDocument.load(await readFile(SRC));
const form = pdf.getForm();
console.log('XFA antes:', form.hasXFA());
form.deleteXFA();
pdf.catalog.delete(PDFName.of('NeedsRendering'));
console.log('XFA depois:', form.hasXFA());
console.log('total de campos:', form.getFields().length);

const failures = [];
for (const [name, value] of Object.entries(VALUES)) {
  try {
    form.getTextField(name).setText(value);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
  }
}
form.updateFieldAppearances();
if (FLATTEN) form.flatten();

await mkdir(OUT_DIR, { recursive: true });
const bytes = await pdf.save();
const outFile = `${OUT_DIR}/planilha-preenchida${FLATTEN ? '-achatada' : ''}.pdf`;
await writeFile(outFile, bytes);
console.log('salvo em', outFile);

if (!FLATTEN) {
  const reread = (await PDFDocument.load(bytes)).getForm();
  for (const name of Object.keys(VALUES)) {
    console.log(name, '=>', JSON.stringify(reread.getTextField(name).getText()));
  }
}
console.log('falhas:', failures.length ? failures : 'nenhuma');
