import { useStorageStatus } from '../../store/storage';

export function StorageBanner() {
  const failed = useStorageStatus((s) => s.failed);
  const rejected = useStorageStatus((s) => s.rejected);
  const corrupted = useStorageStatus((s) => s.corrupted);
  if (!failed && rejected === 0 && !corrupted) return null;
  return (
    <div className="storage-banner" role="alert">
      {failed && (
        <p>Este navegador não está salvando seus personagens. Use "Exportar" em cada um para baixar o arquivo .json.</p>
      )}
      {corrupted && (
        <p>
          Os personagens salvos neste navegador estavam ilegíveis e não foram abertos. Uma cópia de segurança ficou guardada
          no navegador; avise quem mantém o app.
        </p>
      )}
      {rejected > 0 && (
        <p>
          {rejected === 1
            ? '1 personagem salvo estava corrompido e não foi aberto.'
            : `${rejected} personagens salvos estavam corrompidos e não foram abertos.`}{' '}
          Uma cópia de segurança ficou guardada no navegador; avise quem mantém o app.
        </p>
      )}
    </div>
  );
}
