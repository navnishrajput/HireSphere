import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Calendar,
  Award,
  FileText,
  MessageSquare,
  Download,
  AlertTriangle,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI, jobAPI, applicationAPI, interviewAPI } from '../../services/api';

const ATS_STAGES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export default function RecruiterOverviewPage() {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');

  // Modals
  const [noteModal, setNoteModal] = useState({ open: false, app: null, note: '' });
  const [scheduleModal, setScheduleModal] = useState({
    open: false,
    app: null,
    roundTitle: 'Technical Round 1',
    scheduledAt: '',
    durationMinutes: 45,
    interviewType: 'Video',
    meetingLinkOrLocation: '',
  });
  const [resumeModal, setResumeModal] = useState({ open: false, url: '', name: '' });

  useEffect(() => {
    Promise.all([companyAPI.getMy(), jobAPI.getMyRecruiterJobs(), interviewAPI.getMy()])
      .then(([compRes, jobsRes, ivRes]) => {
        setCompany(compRes.data.data);
        const myJobs = jobsRes.data.data || [];
        setJobs(myJobs);
        if (myJobs[0]) setSelectedJobId(myJobs[0]._id);
        setInterviews(ivRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const loadApplicants = async (jobId) => {
    if (!jobId) {
      setApplicants([]);
      return;
    }
    const { data } = await applicationAPI.getByJob(jobId, {
      status: statusFilter,
      search: searchFilter || undefined,
    });
    setApplicants(data.data || []);
  };

  useEffect(() => {
    loadApplicants(selectedJobId);
  }, [selectedJobId, statusFilter, searchFilter]);

  const handleStatusChange = async (appId, newStatus) => {
    await applicationAPI.updateStatus(appId, { status: newStatus });
    loadApplicants(selectedJobId);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteModal.app || !noteModal.note.trim()) return;
    await applicationAPI.addNote(noteModal.app._id, { note: noteModal.note });
    setNoteModal({ open: false, app: null, note: '' });
    loadApplicants(selectedJobId);
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    await interviewAPI.schedule({
      applicationId: scheduleModal.app._id,
      roundTitle: scheduleModal.roundTitle,
      scheduledAt: scheduleModal.scheduledAt,
      durationMinutes: Number(scheduleModal.durationMinutes),
      interviewType: scheduleModal.interviewType,
      meetingLinkOrLocation: scheduleModal.meetingLinkOrLocation,
    });
    setScheduleModal({
      open: false,
      app: null,
      roundTitle: 'Technical Round 1',
      scheduledAt: '',
      durationMinutes: 45,
      interviewType: 'Video',
      meetingLinkOrLocation: '',
    });
    loadApplicants(selectedJobId);
    interviewAPI.getMy().then((res) => setInterviews(res.data.data || []));
  };

  const handleDownloadOffer = async (appId) => {
    const { data } = await applicationAPI.downloadOfferLetter(appId);
    const blob = new Blob([data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Offer_${appId.slice(-6)}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalApplicantsCount = jobs.reduce((sum, j) => sum + (j.applicantsCount || 0), 0);
  const activeJobsCount = jobs.filter((j) => j.status === 'open').length;

  if (loading) {
    return (
      <RecruiterShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading ATS workspace..." />
        </div>
      </RecruiterShell>
    );
  }

  return (
    <RecruiterShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            Recruitment Overview &amp; Candidate Screening
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Evaluate applicants, manage ATS pipeline transitions, and schedule interview rounds.
          </p>
        </div>

        {/* Company Gate Banner */}
        {!company ? (
          <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-[#B45309]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                <strong>Action Required:</strong> Register your company profile before publishing job
                postings.
              </span>
            </div>
            <Link
              to="/recruiter/company"
              className="h-8 px-3 rounded-[6px] bg-[#4F46E5] text-white text-xs font-semibold inline-flex items-center shrink-0"
            >
              Setup Company
            </Link>
          </div>
        ) : company.verificationStatus !== 'approved' ? (
          <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-between gap-4 text-xs text-[#B45309]">
            <span>
              Company <strong>{company.name}</strong> status:{' '}
              <strong className="uppercase">{company.verificationStatus}</strong>.{' '}
              {company.verificationStatus === 'pending'
                ? 'Awaiting Admin approval before job publishing is unlocked.'
                : company.rejectionReason}
            </span>
            <Link to="/recruiter/company" className="font-semibold underline shrink-0">
              View Company
            </Link>
          </div>
        ) : null}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'ACTIVE JOBS', value: activeJobsCount, icon: Briefcase, color: 'text-[#4F46E5]' },
            { label: 'TOTAL APPLICANTS', value: totalApplicantsCount, icon: Users, color: 'text-[#4F46E5]' },
            {
              label: 'SHORTLISTED',
              value: applicants.filter((a) => a.status === 'Shortlisted').length,
              icon: CheckCircle2,
              color: 'text-[#F59E0B]',
            },
            { label: 'INTERVIEWS', value: interviews.length, icon: Calendar, color: 'text-[#4F46E5]' },
            {
              label: 'SELECTED',
              value: applicants.filter((a) => a.status === 'Selected').length,
              icon: Award,
              color: 'text-[#10B981]',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-level1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                  <span>{kpi.label}</span>
                  <Icon className={`w-4 h-4 ${kpi.color}`} />
                </div>
                <p className="font-display text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Job Selector & Filters */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-level1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] bg-white"
              >
                {jobs.length === 0 ? (
                  <option value="">No jobs posted yet</option>
                ) : (
                  jobs.map((j) => (
                    <option key={j._id} value={j._id}>
                      {j.title} ({j.applicantsCount || 0} applicants)
                    </option>
                  ))
                )}
              </select>

              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search applicant..."
                className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-xs w-52"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-[6px]">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`h-7 px-2.5 rounded text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'table' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" /> Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`h-7 px-2.5 rounded text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'kanban' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Kanban
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['all', ...ATS_STAGES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-7 px-2.5 rounded-[6px] text-xs font-medium capitalize ${
                  statusFilter === st
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Pipeline View */}
          {applicants.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#475569]">
              No applicants match the selected job or filter.
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-[11px] font-semibold text-[#475569] uppercase border-y border-[#E2E8F0]">
                  <tr>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Skill Match</th>
                    <th className="px-4 py-3">Resume</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {applicants.map((app) => (
                    <tr key={app._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#0F172A]">{app.candidate?.name}</p>
                        <p className="text-xs text-[#475569]">
                          {app.candidateProfile?.headline || app.candidate?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} showBar />
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setResumeModal({
                              open: true,
                              url: app.resume?.url,
                              name: app.candidate?.name,
                            })
                          }
                          className="h-7 px-2.5 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-medium text-[#4F46E5] inline-flex items-center gap-1 hover:bg-[#EEF2FF]"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className="h-8 px-2 rounded-[6px] border border-[#CBD5E1] text-xs font-semibold bg-white"
                        >
                          {ATS_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setScheduleModal((prev) => ({ ...prev, open: true, app }))
                            }
                            title="Schedule Interview"
                            className="p-1.5 rounded-[6px] border border-[#E2E8F0] hover:bg-[#EEF2FF] text-[#4F46E5]"
                          >
                            <Calendar className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setNoteModal({ open: true, app, note: '' })}
                            title="Recruiter Notes"
                            className="p-1.5 rounded-[6px] border border-[#E2E8F0] hover:bg-[#F1F5F9] text-[#475569]"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          {app.status === 'Selected' && (
                            <button
                              type="button"
                              onClick={() => handleDownloadOffer(app._id)}
                              title="Download Offer Letter PDF"
                              className="p-1.5 rounded-[6px] border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {ATS_STAGES.map((stage) => {
                const stageApps = applicants.filter((a) => a.status === stage);
                return (
                  <div
                    key={stage}
                    className="w-72 shrink-0 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <StatusBadge status={stage} />
                      <span className="text-xs font-semibold text-[#475569] tabular-nums">
                        {stageApps.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {stageApps.map((app) => (
                        <div
                          key={app._id}
                          className="bg-white border border-[#E2E8F0] rounded-lg p-3 shadow-level1 space-y-2"
                        >
                          <p className="font-display text-sm font-semibold text-[#0F172A]">
                            {app.candidate?.name}
                          </p>
                          <p className="text-xs text-[#475569] truncate">
                            {app.candidateProfile?.headline || app.candidate?.email}
                          </p>
                          <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} />
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="w-full h-7 px-2 rounded border border-[#CBD5E1] text-[11px] font-medium"
                          >
                            {ATS_STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Resume Preview Modal */}
      <Modal
        isOpen={resumeModal.open}
        onClose={() => setResumeModal({ open: false, url: '', name: '' })}
        title={`Resume — ${resumeModal.name}`}
        maxWidth="max-w-3xl"
      >
        {resumeModal.url ? (
          <div className="space-y-3">
            <iframe
              src={resumeModal.url}
              title="Candidate Resume"
              className="w-full h-[65vh] border border-[#E2E8F0] rounded"
            />
            <a
              href={resumeModal.url}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Open PDF in new tab
            </a>
          </div>
        ) : (
          <p className="text-sm text-[#475569]">Resume URL unavailable.</p>
        )}
      </Modal>

      {/* Private Recruiter Notes Modal */}
      <Modal
        isOpen={noteModal.open}
        onClose={() => setNoteModal({ open: false, app: null, note: '' })}
        title={`Private Notes — ${noteModal.app?.candidate?.name || ''}`}
        subtitle="Only visible to your hiring team (never shown to candidates)."
      >
        <div className="space-y-4">
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {noteModal.app?.recruiterNotes?.length ? (
              noteModal.app.recruiterNotes.map((n, i) => (
                <div key={n._id || i} className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                  <p className="text-[#0F172A]">{n.note}</p>
                  <p className="text-[11px] text-[#94A3B8] mt-1">
                    {n.author?.name || 'Recruiter'} • {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#94A3B8]">No internal notes yet.</p>
            )}
          </div>

          <form onSubmit={handleAddNote} className="space-y-3">
            <textarea
              required
              rows={3}
              value={noteModal.note}
              onChange={(e) => setNoteModal((p) => ({ ...p, note: e.target.value }))}
              placeholder="Add screening observation or compensation note..."
              className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="h-9 px-4 rounded-[6px] bg-[#4F46E5] text-white text-xs font-semibold"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={scheduleModal.open}
        onClose={() => setScheduleModal((p) => ({ ...p, open: false }))}
        title={`Schedule Interview — ${scheduleModal.app?.candidate?.name || ''}`}
      >
        <form onSubmit={handleScheduleInterview} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Round Title</label>
            <input
              required
              value={scheduleModal.roundTitle}
              onChange={(e) => setScheduleModal((p) => ({ ...p, roundTitle: e.target.value }))}
              className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={scheduleModal.scheduledAt}
                onChange={(e) => setScheduleModal((p) => ({ ...p, scheduledAt: e.target.value }))}
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration (mins)</label>
              <input
                type="number"
                min={15}
                max={480}
                value={scheduleModal.durationMinutes}
                onChange={(e) =>
                  setScheduleModal((p) => ({ ...p, durationMinutes: e.target.value }))
                }
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Type</label>
              <select
                value={scheduleModal.interviewType}
                onChange={(e) => setScheduleModal((p) => ({ ...p, interviewType: e.target.value }))}
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm bg-white"
              >
                <option value="Video">Video</option>
                <option value="In-Person">In-Person</option>
                <option value="Phone">Phone</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Meeting Link / Location</label>
              <input
                required
                value={scheduleModal.meetingLinkOrLocation}
                onChange={(e) =>
                  setScheduleModal((p) => ({ ...p, meetingLinkOrLocation: e.target.value }))
                }
                placeholder="https://meet.google.com/..."
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="h-9 px-4 rounded-[6px] bg-[#4F46E5] text-white text-xs font-semibold"
            >
              Confirm Schedule
            </button>
          </div>
        </form>
      </Modal>
    </RecruiterShell>
  );
}
