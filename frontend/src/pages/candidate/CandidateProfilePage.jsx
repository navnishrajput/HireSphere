import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Upload, Plus, Trash2, FileText, Save } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { candidateAPI } from '../../services/api';
import { setProfile } from '../../features/auth/authSlice';

export default function CandidateProfilePage() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    headline: '',
    phone: '',
    location: '',
    bio: '',
    skillsText: '',
    socialLinks: { linkedin: '', github: '', portfolio: '' },
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    resume: null,
    completionPercentage: 0,
  });

  useEffect(() => {
    candidateAPI
      .getProfile()
      .then(({ data }) => {
        const p = data.data;
        dispatch(setProfile(p));
        setForm({
          name: p.user?.name || '',
          headline: p.headline || '',
          phone: p.phone || '',
          location: p.location || '',
          bio: p.bio || '',
          skillsText: (p.skills || []).join(', '),
          socialLinks: p.socialLinks || { linkedin: '', github: '', portfolio: '' },
          experience: p.experience || [],
          education: p.education || [],
          projects: p.projects || [],
          certifications: p.certifications || [],
          resume: p.resume || null,
          completionPercentage: p.completionPercentage || 0,
        });
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner({ type: '', text: '' });

    try {
      const payload = {
        name: form.name,
        headline: form.headline,
        phone: form.phone,
        location: form.location,
        bio: form.bio,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        socialLinks: form.socialLinks,
        experience: form.experience,
        education: form.education,
        projects: form.projects,
        certifications: form.certifications,
      };

      const { data } = await candidateAPI.updateProfile(payload);
      dispatch(setProfile(data.data));
      setForm((prev) => ({
        ...prev,
        completionPercentage: data.data.completionPercentage,
        skillsText: (data.data.skills || []).join(', '),
      }));
      setBanner({ type: 'success', text: 'Profile saved and completion score updated.' });
    } catch (err) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setBanner({ type: '', text: '' });

    try {
      const fd = new FormData();
      fd.append('resume', file);
      const { data } = await candidateAPI.uploadResume(fd);
      setForm((prev) => ({
        ...prev,
        resume: data.data.resume,
        completionPercentage: data.data.completionPercentage,
      }));
      setBanner({ type: 'success', text: 'PDF resume uploaded successfully.' });
    } catch (err) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Resume upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const addExperience = () =>
    setForm((p) => ({
      ...p,
      experience: [
        ...p.experience,
        { title: '', company: '', location: '', startDate: '2023-01-01', current: false, description: '' },
      ],
    }));

  const addEducation = () =>
    setForm((p) => ({
      ...p,
      education: [
        ...p.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: 2019, endYear: 2023 },
      ],
    }));

  const addProject = () =>
    setForm((p) => ({
      ...p,
      projects: [...p.projects, { title: '', description: '', liveUrl: '', repoUrl: '' }],
    }));

  if (loading) {
    return (
      <CandidateShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading profile..." />
        </div>
      </CandidateShell>
    );
  }

  return (
    <CandidateShell>
      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">Profile &amp; Resume</h1>
            <p className="text-sm text-[#475569]">
              Profile strength drives accurate skill matching with recruiter requisitions.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Completion Bar */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-level1">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-[#0F172A]">Profile Completion</span>
            <span className="text-[#4F46E5] tabular-nums">{form.completionPercentage}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full bg-[#4F46E5] transition-all"
              style={{ width: `${form.completionPercentage}%` }}
            />
          </div>
        </div>

        {banner.text && (
          <div
            className={`p-3 rounded-[6px] border text-xs font-medium ${
              banner.type === 'success'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Resume Upload */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">Resume (PDF, max 5MB)</h2>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#475569]">
              <FileText className="w-4 h-4 text-[#4F46E5]" />
              {form.resume?.url ? (
                <a
                  href={form.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#4F46E5] hover:underline"
                >
                  {form.resume.originalName || 'Uploaded_Resume.pdf'}
                </a>
              ) : (
                <span>No resume uploaded yet</span>
              )}
            </div>
            <label className="h-9 px-3.5 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#4F46E5]" />
              {uploading ? 'Uploading...' : 'Upload / Replace PDF'}
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleResumeUpload}
              />
            </label>
          </div>
        </div>

        {/* Basic Info & Skills */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">Basic Details &amp; Skills</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Headline</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="e.g. Senior Full-Stack Engineer"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country / Remote"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="react, typescript, node.js, mongodb, docker"
              className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Bio / Summary</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="url"
              placeholder="LinkedIn URL"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
              }
              className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
            <input
              type="url"
              placeholder="GitHub URL"
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })
              }
              className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
            <input
              type="url"
              placeholder="Portfolio URL"
              value={form.socialLinks.portfolio}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, portfolio: e.target.value } })
              }
              className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
          </div>
        </div>

        {/* Experience Section */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">Experience</h2>
            <button
              type="button"
              onClick={addExperience}
              className="text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </button>
          </div>
          {form.experience.map((exp, idx) => (
            <div key={idx} className="p-3 rounded-[6px] border border-[#E2E8F0] space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-[#475569]">Role #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, experience: p.experience.filter((_, i) => i !== idx) }))
                  }
                  className="text-[#EF4444]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
                <input
                  required
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], company: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
                <input
                  type="date"
                  required
                  value={exp.startDate ? String(exp.startDate).slice(0, 10) : ''}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], startDate: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Education & Projects */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0F172A]">Education</h2>
              <button
                type="button"
                onClick={addEducation}
                className="text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {form.education.map((edu, idx) => (
              <div key={idx} className="p-3 rounded-[6px] border border-[#E2E8F0] space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, education: p.education.filter((_, i) => i !== idx) }))
                    }
                    className="text-[#EF4444]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  required
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...form.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
                <input
                  required
                  placeholder="Degree (e.g. B.Tech CS)"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...form.education];
                    next[idx] = { ...next[idx], degree: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0F172A]">Projects</h2>
              <button
                type="button"
                onClick={addProject}
                className="text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {form.projects.map((proj, idx) => (
              <div key={idx} className="p-3 rounded-[6px] border border-[#E2E8F0] space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, projects: p.projects.filter((_, i) => i !== idx) }))
                    }
                    className="text-[#EF4444]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  required
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
                <input
                  placeholder="Repository or Live URL"
                  value={proj.repoUrl || ''}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], repoUrl: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      </form>
    </CandidateShell>
  );
}
