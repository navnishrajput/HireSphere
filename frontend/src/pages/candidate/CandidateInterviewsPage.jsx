import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Clock, Video, MapPin, Phone } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { fetchMyInterviews } from '../../features/interviews/interviewSlice';

export default function CandidateInterviewsPage() {
  const dispatch = useDispatch();
  const { items: interviews, loading } = useSelector((state) => state.interviews);

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">My Interviews</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            All scheduled, rescheduled, and completed interview rounds.
          </p>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 flex justify-center">
            <LoadingSpinner label="Loading interview schedule..." />
          </div>
        ) : interviews.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 text-center text-sm text-[#475569]">
            No interviews scheduled yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviews.map((iv) => (
              <div
                key={iv._id}
                className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-[#4F46E5] uppercase">
                      Round {iv.roundNumber}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#0F172A]">
                      {iv.roundTitle}
                    </h3>
                    <p className="text-xs text-[#475569]">
                      {iv.job?.title} • {iv.application?.company?.name}
                    </p>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="space-y-1.5 text-xs text-[#475569] pt-2 border-t border-[#E2E8F0]">
                  <p className="flex items-center gap-2 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {new Date(iv.scheduledAt).toLocaleString()}
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {iv.durationMinutes} minutes • {iv.interviewType}
                  </p>
                  <p className="flex items-center gap-2 text-[#4F46E5] font-medium">
                    {iv.interviewType === 'Video' ? (
                      <Video className="w-3.5 h-3.5" />
                    ) : iv.interviewType === 'Phone' ? (
                      <Phone className="w-3.5 h-3.5" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5" />
                    )}
                    <span className="break-all">{iv.meetingLinkOrLocation}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
