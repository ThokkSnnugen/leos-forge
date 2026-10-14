export function NotFound({ message = 'Página não encontrada.' }: { message?: string }) {
  return (
    <section className="panel not-found">
      <h2>{message}</h2>
      <a className="btn" href="#/">
        Voltar ao início
      </a>
    </section>
  );
}
