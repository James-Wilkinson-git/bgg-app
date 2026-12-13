import { useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <div
        id="error-page"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        role="alert"
      >
        <h1 className="text-2xl font-bold text-slate-900">Something went wrong</h1>
        <p className="mt-2 text-slate-600">
          {error instanceof Error ? error.message : "The page could not be loaded."}
        </p>
      </div>
    </div>
  );
}
