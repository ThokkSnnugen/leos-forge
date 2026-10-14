import { useMemo } from 'react';
import { deriveSheet } from '../../character/derive';
import { characterFileName, downloadText, serializeCharacter } from '../../export/json';
import { useCharacters } from '../../store/characters';
import { NotFound } from '../components/NotFound';
import { toHash } from '../router';
import { SheetView } from '../sheet/SheetView';

export function SheetScreen({ id }: { id: string }) {
  const character = useCharacters((s) => s.characters[id]);
  const sheet = useMemo(() => (character ? deriveSheet(character) : null), [character]);
  if (!character || !sheet) return <NotFound message="Personagem não encontrado." />;
  return (
    <div className="sheet-screen">
      <div className="toolbar no-print">
        <a className="btn" href={toHash({ name: 'criador', id, step: 'identidade' })}>
          Editar
        </a>
        <button type="button" className="btn" onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}>
          Exportar .json
        </button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          Imprimir / salvar PDF
        </button>
      </div>
      <p className="hint no-print">Na janela de impressão, escolha "Salvar como PDF" como destino.</p>
      <SheetView character={character} sheet={sheet} />
    </div>
  );
}
