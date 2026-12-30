import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Loader2,
  AlertCircle,
  Calendar,
  Briefcase,
  User,
  Hash,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { trackApplication, getErrorMessage } from '../services/api';

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const prefilledId = searchParams.get('id') || '';

  const [applicationId, setApplicationId] = useState(prefilledId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [application, setApplication] = useState(null);

  const performLookup = useCallback(async (idToLookup) => {
    const cleaned = idToLookup.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter your Application ID (e.g., INT-2026-A1B2C3D4).');
      setApplication(null);
      return;
    }

    if (!/^INT-\d{4}-[A-F0-9]{8}$/.test(cleaned)) {
      setError(
        'Invalid Application ID format. Expected format: INT-YYYY-XXXXXXXX.'
      );
      setApplication(null);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await trackApplication(cleaned);
      setApplication(response.data);
    } catch (err) {
      setApplication(null);
      setError(
        getErrorMessage(err, 'Unable to find an application with that ID.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (prefilledId) {
      performLookup(prefilledId);
    }
  }, [prefilledId, performLookup]);

  function handleSubmit(e) {
    e.preventDefault();
    performLookup(applicationId);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Track Your Application
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Enter the unique Application ID provided when you submitted your
              internship application.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <label
              htmlFor="applicationId"
              className="block text-sm font-medium text-slate-700"
            >
              Application ID
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="applicationId"
                type="text"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                placeholder="INT-2026-XXXXXXXX"
                className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm uppercase text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Track Application
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </form>

          {application && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Application Status
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {application.application_id}
                  </h2>
                </div>
                <StatusBadge status={application.status} />
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3.5">
                  <Hash className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Application ID
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                      {application.application_id}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3.5">
                  <User className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Applicant Name
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                      {application.full_name}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3.5">
                  <Briefcase className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Internship Domain
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                      {application.domain}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3.5">
                  <Calendar className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Submitted On
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                      {new Date(application.created_at).toLocaleDateString(
                        undefined,
                        {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        }
                      )}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          )}

          {!application && !loading && !error && (
            <p className="mt-6 text-center text-xs text-slate-500">
              Haven&apos;t applied yet?{' '}
              <Link
                to="/apply"
                className="font-semibold text-indigo-600 hover:underline"
              >
                Submit an application
              </Link>
              .
            </p>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
