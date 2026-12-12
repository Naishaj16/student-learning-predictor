interface StudentSectionPlaceholderPageProps {
  title: string;
  description: string;
}

export function StudentSectionPlaceholderPage({
  title,
  description,
}: StudentSectionPlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">No records yet</p>
        <p className="mt-1 text-xs text-slate-500">
          This section will populate automatically as academic data is recorded.
        </p>
      </div>
    </div>
  );
}
