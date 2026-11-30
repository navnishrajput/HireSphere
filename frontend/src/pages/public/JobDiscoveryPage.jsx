import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  ArrowRight,
  SlidersHorizontal,
  BadgeCheck,
  DollarSign,
  Users,
} from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useDebounce from '../../hooks/useDebounce';
import useAuth from '../../hooks/useAuth';
import { fetchJobs, fetchSavedJobs, toggleSaveJob } from '../../features/jobs/jobSlice';

const JOB_TYPES = ['Full-Time', 'Remote', 'Contract', 'Internship', 'Part-Time'];
const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const POPULAR_TAGS = ['React', 'Node.js', 'TypeScript', 'Python', 'DevOps'];

export default function JobDiscoveryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const { items: rawJobs, pagination, savedIds, loading, error } = useSelector((state) => state.jobs);
  const jobs = Array.isArray(rawJobs) ? rawJobs : [];

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [selectedJobTypes, setSelectedJobTypes] = useState([]);
  const [selectedExpLevels, setSelectedExpLevels] = useState([]);
  const [minSalary, setMinSalary] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);
  const debouncedLocation = useDebounce(location, 350);

  useEffect(() => {
    if (isAuthenticated && role === 'candidate') {
      dispatch(fetchSavedJobs());
    }
  }, [dispatch, isAuthenticated, role]);

  useEffect(() => {
    dispatch(
      fetchJobs({
        search: debouncedSearch || undefined,
        location: debouncedLocation || undefined,
        jobType: selectedJobTypes.length ? selectedJobTypes.join(',') : undefined,
        experienceLevel: selectedExpLevels.length ? selectedExpLevels.join(',') : undefined,
        minSalary: minSalary || undefined,
        sort,
        page,
        limit: 10,
      })
    );
  }, [
    dispatch,
    debouncedSearch,
    debouncedLocation,
    selectedJobTypes,
    selectedExpLevels,
    minSalary,
    sort,
    page,
  ]);

  const toggleItem = (setter, value) => {
    setPage(1);
    setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setSelectedJobTypes([]);
    setSelectedExpLevels([]);
    setMinSalary('');
    setSort('newest');
    setPage(1);
  };

  const handleBookmark = (e, jobId) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role === 'candidate') {
      dispatch(toggleSaveJob(jobId));
    }
  };

  const formatSalary = (range) => {
    if (!range || (!range.min && !range.max)) return null;
    const curr = range.currency || 'USD';
    return `${curr} ${Number(range.min || 0).toLocaleString()} – ${Number(
      range.max || range.min || 0
    ).toLocaleString()}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      {/* Hero Search Section */}
      <section className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-10 relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2F3FF] text-xs font-medium text-[#475569] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            Verified Employer ATS Network
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] max-w-2xl mx-auto">
            Find your next role at verified companies
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-2 max-w-xl mx-auto">
            Direct ATS integration with transparent skill matching, structured interview tracking, and
            zero recruiter spam.
          </p>

          {/* Search Box */}
          <div className="mt-7 max-w-4xl mx-auto bg-white p-2 rounded-lg border border-[#E2E8F0] shadow-level2 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] focus-within:border-[#4F46E5]">
              <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Job title, keywords, or skills (e.g. React, Backend)"
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
              />
            </div>

            <div className="w-full md:w-56 flex items-center gap-2 px-3 py-2 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] focus-within:border-[#4F46E5]">
              <MapPin className="w-4 h-4 text-[#94A3B8] shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setPage(1)}
              className="h-10 px-5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              Search Jobs
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
            <span className="text-[#94A3B8] font-medium">Popular:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearch(tag);
                  setPage(1);
                }}
                className="px-2.5 py-1 rounded-[6px] bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-medium transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content: Left Filter Rail + Job Cards */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 flex-1">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-[270px] shrink-0 bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-6 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2 font-display text-sm font-semibold text-[#0F172A]">
                <SlidersHorizontal className="w-4 h-4 text-[#4F46E5]" />
                Filter Jobs
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                Clear All
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0F172A] mb-2.5">Job Type</p>
              <div className="space-y-2">
                {JOB_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2 text-sm text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(type)}
                      onChange={() => toggleItem(setSelectedJobTypes, type)}
                      className="w-4 h-4 rounded border-[#CBD5E1] accent-[#4F46E5]"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0F172A] mb-2.5">Experience Level</p>
              <div className="space-y-2">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2 text-sm text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedExpLevels.includes(lvl)}
                      onChange={() => toggleItem(setSelectedExpLevels, lvl)}
                      className="w-4 h-4 rounded border-[#CBD5E1] accent-[#4F46E5]"
                    />
                    <span>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Minimum Salary (Annual)
              </label>
              <input
                type="number"
                min="0"
                step="5000"
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 80000"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          </aside>

          {/* Job List */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#475569] tabular-nums">
                Showing <span className="font-semibold text-[#0F172A]">{pagination.total}</span>{' '}
                verified open roles
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#475569]">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 px-3 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                >
                  <option value="newest">Most Recent</option>
                  <option value="salaryHighToLow">Salary: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            {loading ? (
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 flex justify-center">
                <LoadingSpinner label="Searching open roles..." />
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 text-center">
                <Briefcase className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  No matching jobs found
                </h3>
                <p className="text-sm text-[#475569] mt-1">
                  Try clearing some filters or searching with broader keywords.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => {
                  const isSaved = savedIds.includes(job._id);
                  const salaryText = formatSalary(job.salaryRange);

                  return (
                    <div
                      key={job._id}
                      className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg p-5 shadow-level1 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-[6px] bg-[#EEF2FF] border border-[#E2E8F0] flex items-center justify-center font-display font-bold text-[#3525CD] shrink-0 overflow-hidden">
                            {job.company?.logo?.url ? (
                              <img
                                src={job.company.logo.url}
                                alt={job.company.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              job.company?.name?.charAt(0) || 'H'
                            )}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/companies/${job.company?._id}`}
                                className="text-xs font-semibold text-[#475569] hover:text-[#4F46E5]"
                              >
                                {job.company?.name || 'Verified Employer'}
                              </Link>
                              {job.company?.verificationStatus === 'approved' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#ECFDF5] text-[#047857] text-[11px] font-medium">
                                  <BadgeCheck className="w-3 h-3" /> Verified
                                </span>
                              )}
                              {job.skillMatch && (
                                <SkillMatchBadge percentage={job.skillMatch.percentage} />
                              )}
                            </div>

                            <Link
                              to={`/jobs/${job._id}`}
                              className="block font-display text-base font-semibold text-[#0F172A] hover:text-[#4F46E5] mt-1"
                            >
                              {job.title}
                            </Link>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569] mt-1.5">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                                {job.location}
                              </span>
                              <span>{job.jobType}</span>
                              <span>{job.experienceLevel}</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                                {job.applicantsCount || 0} applicants
                              </span>
                            </div>

                            {salaryText && (
                              <div className="inline-flex items-center gap-1 mt-2.5 px-2.5 py-1 rounded-[6px] bg-[#ECFDF5] text-[#047857] text-xs font-semibold tabular-nums">
                                <DollarSign className="w-3.5 h-3.5" />
                                {salaryText}
                              </div>
                            )}

                            {job.requiredSkills?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {job.requiredSkills.slice(0, 6).map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-2 py-0.5 rounded-[6px] bg-[#F1F5F9] text-[#475569] text-[11px] font-medium"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                          {(!isAuthenticated || role === 'candidate') && (
                            <button
                              type="button"
                              onClick={(e) => handleBookmark(e, job._id)}
                              title={isSaved ? 'Remove from saved' : 'Save job'}
                              className={`p-2 rounded-[6px] border transition-colors ${
                                isSaved
                                  ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4F46E5]'
                                  : 'bg-white border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          )}

                          <Link
                            to={`/jobs/${job._id}`}
                            className="h-9 px-3.5 rounded-[6px] bg-[#EEF2FF] hover:bg-[#4F46E5] text-[#3525CD] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
