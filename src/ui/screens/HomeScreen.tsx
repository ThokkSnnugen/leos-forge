import { useMemo, useState, type ChangeEvent } from 'react';
import { deriveSheet } from '../../character/derive';
import type { Character } from '../../character/types';
import { characterFileName, downloadText, parseCharacterFile, readFileText, serializeCharacter } from '../../export/json';
import { useCharacters } from '../../store/characters';
import { AvatarImage } from '../avatar/AvatarImage';
import { navigate, toHash } from '../router';

type Message = { kind: 'ok' | 'erro'; text: string };

export function HomeScreen() {
  const charactersById = useCharacters((s) => s.characters);
  const order = useCharacters((s) => s.order);
  const createCharacter = useCharacters((s) => s.createCharacter);
  const duplicateCharacter = useCharacters((s) => s.duplicateCharacter);
  const removeCharacter = useCharacters((s) => s.removeCharacter);
  const addImported = useCharacters((s) => s.addImported);
  const [message, setMessage] = useState<Message | null>(null);
  const [pasted, setPasted] = useState('');

  const list = useMemo(
    () => order.map((id) => charactersById[id]).filter((c): c is Character => c !== undefined),
    [order, charactersById],
  );

  const onNew = () => {
    const id = createCharacter();
    navigate({ name: 'criador', id, step: 'identidade' });
  };

  const importText = (text: string): boolean => {
    const result = parseCharacterFile(text);
    if (!result.ok) {
      setMessage({ kind: 'erro', text: result.error });
      return false;
    }
    addImported(result.character);
    setMessage({
      kind: 'ok',
      text: `${result.character.identity.name} importado${result.legacy ? ' do gerador antigo' : ''}.`,
    });
    return true;
  };

  const onImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      importText(await readFileText(file));
    } catch {
      setMessage({ kind: 'erro', text: 'Não foi possível ler o arquivo.' });
    }
  };

  const onPasteImport = () => {
    if (importText(pasted)) setPasted('');
  };

  const onDelete = (c: Character) => {
    if (window.confirm(`Excluir ${c.identity.name}? Isso não pode ser desfeito.`)) removeCharacter(c.id);
  };

  return (
    <section className="home">
      <header className="home-head">
        <div>
          <h2>Seus personagens</h2>
          <p className="hint">Tudo fica salvo neste computador. Exporte o arquivo .json para guardar ou mandar ao mestre.</p>
        </div>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={onNew}>
            Novo personagem
          </button>
          <label className="btn">
            Importar arquivo
            <input className="sr-only" type="file" accept=".json,.txt,application/json,text/plain" onChange={onImport} />
          </label>
        </div>
      </header>
      <details className="paste-import">
        <summary>Colar JSON</summary>
        <p className="hint">
          No gerador antigo, use "Exportar JSON", copie o texto e cole aqui. Também aceita o conteúdo de um .gurps.json.
        </p>
        <label className="field field-wide">
          JSON do personagem
          <textarea rows={5} value={pasted} onChange={(e) => setPasted(e.target.value)} />
        </label>
        <button type="button" className="btn" disabled={pasted.trim() === ''} onClick={onPasteImport}>
          Importar texto
        </button>
      </details>
      {message && (
        <p role={message.kind === 'erro' ? 'alert' : 'status'} className={`banner banner-${message.kind}`}>
          {message.text}
        </p>
      )}
      {list.length === 0 ? (
        <p className="empty">Nenhum personagem ainda. Clique em "Novo personagem" para começar.</p>
      ) : (
        <ul className="character-grid">
          {list.map((c) => (
            <CharacterCard
              key={c.id}
              character={c}
              onDuplicate={() => duplicateCharacter(c.id)}
              onDelete={() => onDelete(c)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function CharacterCard({
  character,
  onDuplicate,
  onDelete,
}: {
  character: Character;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const sheet = useMemo(() => deriveSheet(character), [character]);
  const name = character.identity.name || 'Sem nome';
  return (
    <li className="panel character-card">
      <div className="character-card-head">
        <AvatarImage source={character} label={`Avatar de ${name}`} scale={1.5} className="card-avatar" />
        <div>
          <h3>{name}</h3>
          <p className="hint">
            {sheet.race.name}
            {character.identity.concept ? ` · ${character.identity.concept}` : ''}
          </p>
          <p className="num">
            {sheet.points.total} / {sheet.points.budget} pts
          </p>
        </div>
      </div>
      <span className={`badge ${character.finalizedAt ? 'badge-good' : 'badge-muted'}`}>
        {character.finalizedAt ? 'Finalizado' : 'Rascunho'}
      </span>
      <div className="card-actions">
        <a className="btn btn-primary" href={toHash({ name: 'criador', id: character.id, step: 'identidade' })}>
          Editar
        </a>
        <a className="btn" href={toHash({ name: 'ficha', id: character.id })}>
          Ficha
        </a>
        <button type="button" className="btn" onClick={onDuplicate}>
          Duplicar
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}
        >
          Exportar
        </button>
        <button type="button" className="btn btn-danger" onClick={onDelete}>
          Excluir
        </button>
      </div>
    </li>
  );
}
