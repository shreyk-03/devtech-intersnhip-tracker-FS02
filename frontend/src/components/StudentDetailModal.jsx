import { X, FileText, Download, ExternalLink, Loader2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPLICATION_STATUSES } from '../constants/internship';

export default function StudentDetailModal({
  application,
  loading,
  updatingStatus,
  onClose,
  onStatusChange,
  onViewResume,
  onDownloadResume,
}) {
  if (!application && !loading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="student-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Applicant Details
            </h2>
            {application && (
              <p className="text-xs font-medium text-slate-500">
                {application.application_id}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : (
          <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {application.full_name}
                </h3>
                <p className="text-sm text-slate-600">{application.domain}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={application.status} />
                <select
                  aria-label="Update application status"
                  value={application.status}
                  disabled={updatingStatus}
                  onChange={(e) =>
                    onStatusChange(application.id, e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60"
                >
                  {APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Email</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Phone</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.phone}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">
                  College / University
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.college_name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Degree</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.degree}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Branch</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.branch}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Graduation Year
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.graduation_year}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">CGPA</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {application.cgpa}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Applied On
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {new Date(application.created_at).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Last Updated
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {new Date(application.updated_at).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <FileText className="h-4 w-4 text-indigo-600" />
                <span>PDF Resume</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onViewResume(application.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View PDF
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onDownloadResume(application.id, application.application_id)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Resume
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
