import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Building2, Upload } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI } from '../../services/api';
import { setCompany } from '../../features/auth/authSlice';

export default function RecruiterCompanyPage() {
  const dispatch = useDispatch();
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    industry: '',
    location: '',
    website: '',
    description: '',
  });

  useEffect(() => {
    companyAPI
      .getMy()
      .then(({ data }) => {
        const comp = data.data;
        if (comp) {
          setExisting(comp);
          dispatch(setCompany(comp));
          setForm({
            name: comp.name || '',
            industry: comp.industry || '',
            location: comp.location || '',
            website: comp.website || '',
            description: comp.description || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (logoFile) fd.append('logo', logoFile);

      const { data } = existing
        ? await companyAPI.update(existing._id, fd)
        : await companyAPI.create(fd);

      setExisting(data.data);
      dispatch(setCompany(data.data));
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save company' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <RecruiterShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading company..." />
        </div>
      </RecruiterShell>
    );
  }

  return (
    <RecruiterShell>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">Company Profile</h1>
            <p className="text-sm text-[#475569]">
              Admin verification is required before publishing open roles.
            </p>
          </div>
          {existing && <StatusBadge status={existing.verificationStatus} />}
        </div>

        {existing?.verificationStatus === 'rejected' && existing.rejectionReason && (
          <div className="p-3 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
            <strong>Rejection Reason:</strong> {existing.rejectionReason}
          </div>
        )}

        {msg.text && (
          <div
            className={`p-3 rounded-[6px] border text-xs font-medium ${
              msg.type === 'success'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
            }`}
          >
            {msg.text}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E8F0] rounded-lg p-6 shadow-level1 space-y-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-[#EEF2FF] border border-[#E2E8F0] flex items-center justify-center overflow-hidden">
              {existing?.logo?.url ? (
                <img src={existing.logo.url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-6 h-6 text-[#4F46E5]" />
              )}
            </div>
            <label className="h-9 px-3.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F8FAFC]">
              <Upload className="w-3.5 h-3.5 text-[#4F46E5]" />
              {logoFile ? logoFile.name : 'Upload Company Logo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Industry</label>
              <input
                required
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="e.g. Cloud SaaS, FinTech"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="San Francisco, CA"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Website</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://company.com"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">About Company</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="h-9 px-5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold"
          >
            {saving ? 'Saving...' : existing ? 'Update Company' : 'Register Company'}
          </button>
        </form>
      </div>
    </RecruiterShell>
  );
}
