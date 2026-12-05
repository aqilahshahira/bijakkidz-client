export default function AccountPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight">{title}</h1>
        {children}
      </div>
    </div>
  );
}
