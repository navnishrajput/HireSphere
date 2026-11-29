import { LayoutDashboard, FileText, Bookmark, Calendar, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../common/DashboardLayout';

const candidateNav = [
  { to: '/candidate/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/candidate/applications', label: 'My Applications', icon: FileText },
  { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { to: '/candidate/interviews', label: 'Interviews', icon: Calendar },
  { to: '/candidate/profile', label: 'Profile & Resume', icon: UserCheck },
];

export default function CandidateShell({ children }) {
  return (
    <DashboardLayout
      navItems={candidateNav}
      roleBadge="CANDIDATE PORTAL"
      headerActions={
        <Link
          to="/"
          className="h-8 px-3 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold inline-flex items-center"
        >
          Find Roles
        </Link>
      }
    >
      {children}
    </DashboardLayout>
  );
}
