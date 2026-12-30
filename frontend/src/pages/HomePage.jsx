import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  BarChart3,
  Cpu,
  SearchCheck,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { DOMAIN_DETAILS } from '../constants/internship';

const DOMAIN_ICONS = {
  'Full Stack Development': Code2,
  'Data Analytics': BarChart3,
  'AI/ML': Cpu,
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
                2026 Internship Cohort Open
              </span>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Launch Your Engineering Career with{' '}
                <span className="text-indigo-600">InternTrack</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                Apply to hands-on internship tracks in Full Stack Development, Data
                Analytics, and AI/ML. Submit your application in minutes and track
                your review progress in real time.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link
                  to="/apply"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:w-auto"
                >
                  Apply Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 sm:w-auto"
                >
                  <SearchCheck className="h-4 w-4 text-indigo-600" />
                  Track Application
                </Link>
              </div>

              <div className="mt-6">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-600"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Recruiter / Admin Login
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Internship Domains Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Available Internship Domains
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Choose the specialization that aligns with your academic background
              and career goals.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DOMAIN_DETAILS.map((domain) => {
              const Icon = DOMAIN_ICONS[domain.title] || Code2;
              return (
                <div
                  key={domain.title}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {domain.duration}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-slate-900">
                      {domain.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {domain.summary}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {domain.skills.map((skill) => (
                        <li
                          key={skill}
                          className="flex items-center gap-2 text-xs font-medium text-slate-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/apply?domain=${encodeURIComponent(domain.title)}`}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
                  >
                    Apply for {domain.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
