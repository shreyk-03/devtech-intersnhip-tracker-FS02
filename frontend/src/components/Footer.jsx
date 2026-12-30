import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-slate-700">
          <Briefcase className="h-4 w-4 text-indigo-600" />
          <span className="font-semibold">InternTrack</span>
          <span className="text-slate-400">•</span>
          <span>Internship Registration &amp; Tracking Portal</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/apply" className="hover:text-indigo-600">
            Apply
          </Link>
          <Link to="/track" className="hover:text-indigo-600">
            Track Status
          </Link>
          <Link to="/admin/login" className="hover:text-indigo-600">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
