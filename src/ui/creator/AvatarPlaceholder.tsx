export function AvatarPlaceholder({ name, raceName }: { name: string; raceName: string }) {
  return (
    <section className="panel avatar-placeholder" aria-label="Avatar">
      <div className="avatar-silhouette" aria-hidden="true" />
      <div>
        <strong>{name || 'Sem nome'}</strong>
        <small>{raceName}</small>
      </div>
    </section>
  );
}
