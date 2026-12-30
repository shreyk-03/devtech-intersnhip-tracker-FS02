import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FileUp,
  CheckCircle2,
  Copy,
  ArrowRight,
  Loader2,
  FileText,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { INTERNSHIP_DOMAINS } from '../constants/internship';
import { registerApplication, getErrorMessage } from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export default function ApplyPage() {
  const [searchParams] = useSearchParams();
  const initialDomain = INTERNSHIP_DOMAINS.includes(searchParams.get('domain'))
    ? searchParams.get('domain')
    : '';

  const [formValues, setFormValues] = useState({
    full_name: '',
    email: '',
    phone: '',
    college_name: '',
    degree: '',
    branch: '',
    graduation_year: '',
    cgpa: '',
    domain: initialDomain,
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setResumeFile(null);
      return;
    }

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Only PDF resume files (.pdf) are allowed.',
      }));
      setResumeFile(null);
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file size must not exceed 5 MB.',
      }));
      setResumeFile(null);
      e.target.value = '';
      return;
    }

    setResumeFile(file);
    setErrors((prev) => ({ ...prev, resume: '' }));
  }

  function validateForm() {
    const nextErrors = {};

    const fullName = formValues.full_name.trim();
    if (!fullName || fullName.length < 2 || fullName.length > 120) {
      nextErrors.full_name = 'Full name must be between 2 and 120 characters.';
    }

    const email = formValues.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const normalizedPhone = formValues.phone.trim().replace(/[\s\-()]/g, '');
    if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
      nextErrors.phone = 'Phone number must contain 10 to 15 digits.';
    }

    const college = formValues.college_name.trim();
    if (!college || college.length < 2 || college.length > 180) {
      nextErrors.college_name = 'College name is required (2–180 characters).';
    }

    const degree = formValues.degree.trim();
    if (!degree || degree.length < 2 || degree.length > 80) {
      nextErrors.degree = 'Degree is required (e.g., B.Tech, B.Sc, MCA).';
    }

    const branch = formValues.branch.trim();
    if (!branch || branch.length < 2 || branch.length > 100) {
      nextErrors.branch = 'Branch / specialization is required.';
    }

    const gradYear = Number(formValues.graduation_year);
    if (!Number.isInteger(gradYear) || gradYear < 2020 || gradYear > 2035) {
      nextErrors.graduation_year =
        'Graduation year must be an integer between 2020 and 2035.';
    }

    const cgpa = Number(formValues.cgpa);
    if (
      formValues.cgpa === '' ||
      !Number.isFinite(cgpa) ||
      cgpa < 0 ||
      cgpa > 10
    ) {
      nextErrors.cgpa = 'CGPA must be a number between 0 and 10.';
    }

    if (!INTERNSHIP_DOMAINS.includes(formValues.domain)) {
      nextErrors.domain = 'Please select an internship domain.';
    }

    if (!resumeFile) {
      nextErrors.resume = 'Please upload your resume in PDF format (max 5 MB).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted form errors.');
      return;
    }

    const payload = new FormData();
    Object.entries(formValues).forEach(([key, val]) => {
      payload.append(key, val.trim());
    });
    payload.append('resume', resumeFile);

    setSubmitting(true);
    try {
      const response = await registerApplication(payload);
      setSubmittedApp(response.data);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit application.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyId() {
    if (!submittedApp?.application_id) return;
    try {
      await navigator.clipboard.writeText(submittedApp.application_id);
      toast.success('Application ID copied to clipboard.');
    } catch {
      toast.error('Could not copy automatically. Please copy the ID manually.');
    }
  }

  const inputClass = (field) =>
    `mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-colors focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {submittedApp ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-slate-900">
                Application Submitted!
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Thank you, <span className="font-semibold">{submittedApp.full_name}</span>.
                Your application for{' '}
                <span className="font-semibold">{submittedApp.domain}</span> has been
                received and is currently <span className="font-semibold">Pending</span>.
              </p>

              <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                  Your Unique Application ID
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                  <code className="rounded-lg bg-white px-4 py-2 text-lg font-bold tracking-wide text-slate-900 shadow-xs">
                    {submittedApp.application_id}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy ID
                  </button>
                </div>
                <p className="mt-2.5 text-xs text-slate-600">
                  Save this ID to track your application status anytime.
                </p>
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to={`/track?id=${encodeURIComponent(submittedApp.application_id)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 sm:w-auto"
                >
                  Track Application
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-bold text-slate-900">
                  Internship Application Form
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Complete your personal and academic details and upload a PDF resume
                  (max 5 MB).
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
                {/* Personal Details */}
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Personal Information
                  </h2>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="full_name" className="block text-sm font-medium text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="full_name"
                        name="full_name"
                        type="text"
                        value={formValues.full_name}
                        onChange={handleChange}
                        placeholder="e.g., Aarav Sharma"
                        className={inputClass('full_name')}
                      />
                      {errors.full_name && (
                        <p className="mt-1 text-xs text-rose-600">{errors.full_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formValues.email}
                        onChange={handleChange}
                        placeholder="student@college.edu"
                        className={inputClass('email')}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formValues.phone}
                        onChange={handleChange}
                        placeholder="+91 9876543210"
                        className={inputClass('phone')}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Academic Details */}
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Academic Information
                  </h2>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="college_name" className="block text-sm font-medium text-slate-700">
                        College / University Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="college_name"
                        name="college_name"
                        type="text"
                        value={formValues.college_name}
                        onChange={handleChange}
                        placeholder="e.g., National Institute of Technology"
                        className={inputClass('college_name')}
                      />
                      {errors.college_name && (
                        <p className="mt-1 text-xs text-rose-600">{errors.college_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="degree" className="block text-sm font-medium text-slate-700">
                        Degree <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="degree"
                        name="degree"
                        type="text"
                        value={formValues.degree}
                        onChange={handleChange}
                        placeholder="e.g., B.Tech"
                        className={inputClass('degree')}
                      />
                      {errors.degree && (
                        <p className="mt-1 text-xs text-rose-600">{errors.degree}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="branch" className="block text-sm font-medium text-slate-700">
                        Branch / Major <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="branch"
                        name="branch"
                        type="text"
                        value={formValues.branch}
                        onChange={handleChange}
                        placeholder="e.g., Computer Science"
                        className={inputClass('branch')}
                      />
                      {errors.branch && (
                        <p className="mt-1 text-xs text-rose-600">{errors.branch}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="graduation_year" className="block text-sm font-medium text-slate-700">
                        Graduation Year <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="graduation_year"
                        name="graduation_year"
                        type="number"
                        min="2020"
                        max="2035"
                        value={formValues.graduation_year}
                        onChange={handleChange}
                        placeholder="2027"
                        className={inputClass('graduation_year')}
                      />
                      {errors.graduation_year && (
                        <p className="mt-1 text-xs text-rose-600">{errors.graduation_year}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="cgpa" className="block text-sm font-medium text-slate-700">
                        Current CGPA (0–10) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="cgpa"
                        name="cgpa"
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={formValues.cgpa}
                        onChange={handleChange}
                        placeholder="8.50"
                        className={inputClass('cgpa')}
                      />
                      {errors.cgpa && (
                        <p className="mt-1 text-xs text-rose-600">{errors.cgpa}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Track & Resume */}
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Internship Track &amp; Resume
                  </h2>
                  <div className="mt-3 space-y-4">
                    <div>
                      <label htmlFor="domain" className="block text-sm font-medium text-slate-700">
                        Preferred Internship Domain <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="domain"
                        name="domain"
                        value={formValues.domain}
                        onChange={handleChange}
                        className={inputClass('domain')}
                      >
                        <option value="">Select a domain</option>
                        {INTERNSHIP_DOMAINS.map((dom) => (
                          <option key={dom} value={dom}>
                            {dom}
                          </option>
                        ))}
                      </select>
                      {errors.domain && (
                        <p className="mt-1 text-xs text-rose-600">{errors.domain}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="resume" className="block text-sm font-medium text-slate-700">
                        Resume (PDF only, max 5 MB) <span className="text-rose-500">*</span>
                      </label>
                      <label
                        htmlFor="resume"
                        className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                          errors.resume
                            ? 'border-rose-300 bg-rose-50/40'
                            : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/30'
                        }`}
                      >
                        {resumeFile ? (
                          <div className="flex items-center gap-2 text-sm font-medium text-indigo-700">
                            <FileText className="h-5 w-5" />
                            <span>{resumeFile.name}</span>
                            <span className="text-xs text-slate-500">
                              ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                        ) : (
                          <>
                            <FileUp className="h-7 w-7 text-slate-400" />
                            <span className="mt-2 text-sm font-medium text-slate-700">
                              Click to upload your PDF resume
                            </span>
                            <span className="mt-1 text-xs text-slate-500">
                              PDF format only, maximum 5 MB
                            </span>
                          </>
                        )}
                        <input
                          id="resume"
                          name="resume"
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      {errors.resume && (
                        <p className="mt-1 text-xs text-rose-600">{errors.resume}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
                  <Link
                    to="/"
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
