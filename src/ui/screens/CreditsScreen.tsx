import { CREDITS } from '../../avatar/catalog';
import { licenseUrl, lpcSourceUrl } from '../../avatar/licenses';
import { APP_NAME, AUTHOR, COPYRIGHT, GURPS_URL } from '../about';

const LPC_URL = 'https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator';
const CC_BY_SA_URL = 'https://creativecommons.org/licenses/by-sa/3.0/deed.pt-br';
const OGA_BY_URL = 'https://static.opengameart.org/OGA-BY-3.0.txt';
const OFL_URL = 'https://openfontlicense.org';

const FONTS = [
  { name: 'Pixelify Sans', authors: 'The Pixelify Sans Project Authors', url: 'https://github.com/eifetx/Pixelify-Sans' },
  { name: 'Inter', authors: 'The Inter Project Authors', url: 'https://github.com/rsms/inter' },
  { name: 'JetBrains Mono', authors: 'The JetBrains Mono Project Authors', url: 'https://github.com/JetBrains/JetBrainsMono' },
];

export function CreditsScreen() {
  return (
    <section className="credits">
      <h2>Créditos</h2>
      <section aria-labelledby="credits-authorship">
        <h3 id="credits-authorship">Autoria</h3>
        <p>
          O {APP_NAME} é um projeto de {AUTHOR}. {COPYRIGHT} A arte do avatar e as fontes de letra são de terceiros e
          seguem as licenças listadas abaixo.
        </p>
        <p>
          <a href={GURPS_URL} target="_blank" rel="noreferrer">
            GURPS
          </a>{' '}
          é marca registrada da Steve Jackson Games, e suas regras pertencem a ela. Este é um projeto de fã, não oficial:
          não tem vínculo com a Steve Jackson Games e não é aprovado pela Steve Jackson Games.
        </p>
      </section>
      <section aria-labelledby="credits-fonts">
        <h3 id="credits-fonts">Fontes de letra</h3>
        <p>
          As fontes vêm junto com o app e são usadas sob a{' '}
          <a href={OFL_URL} target="_blank" rel="noreferrer">
            SIL Open Font License 1.1
          </a>
          .
        </p>
        <ul>
          {FONTS.map((font) => (
            <li key={font.name}>
              <a href={font.url} target="_blank" rel="noreferrer">
                {font.name}
              </a>
              , © {font.authors}
            </li>
          ))}
        </ul>
      </section>
      <h3>Arte do avatar</h3>
      <p>
        Os bonecos são montados com a arte do{' '}
        <a href={LPC_URL} target="_blank" rel="noreferrer">
          Universal LPC Spritesheet Character Generator
        </a>
        , do projeto Liberated Pixel Cup. Cada peça abaixo tem autores e licença próprios.
      </p>
      <p>
        O app recorta um quadro de cada imagem e troca as cores. Essas imagens modificadas continuam sob as mesmas licenças
        dos originais (por exemplo{' '}
        <a href={CC_BY_SA_URL} target="_blank" rel="noreferrer">
          CC-BY-SA 3.0
        </a>{' '}
        e{' '}
        <a href={OGA_BY_URL} target="_blank" rel="noreferrer">
          OGA-BY 3.0
        </a>
        ) e podem ser reutilizadas nas mesmas condições. Quando uma peça lista mais de uma licença, vale qualquer uma delas.
      </p>
      <ul className="credit-list" aria-label="Arte usada no avatar">
        {CREDITS.map((credit) => (
          <li key={credit.path} className="panel credit">
            <h3>{credit.usedBy.join(', ')}</h3>
            <p className="muted num">{credit.path}</p>
            <p>
              <strong>Autores:</strong> {credit.authors.join(', ')}
            </p>
            <p>
              <strong>Licença:</strong>{' '}
              {credit.licenses.map((license, index) => {
                const url = licenseUrl(license);
                return (
                  <span key={license}>
                    {index > 0 && ' ou '}
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer">
                        {license}
                      </a>
                    ) : (
                      license
                    )}
                  </span>
                );
              })}
            </p>
            {credit.notes && <p className="hint">{credit.notes}</p>}
            <ul className="credit-links">
              {credit.urls.length > 0 ? (
                [...new Set(credit.urls)].map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer">
                      {url}
                    </a>
                  </li>
                ))
              ) : (
                <li>
                  <a href={lpcSourceUrl(credit.path)} target="_blank" rel="noreferrer">
                    Arquivos no repositório do LPC
                  </a>
                </li>
              )}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
