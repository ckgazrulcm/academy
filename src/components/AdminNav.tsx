import { NavLink } from 'react-router-dom';
import { Award, BarChart3, BookOpen, FolderCheck, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function AdminNav() {
  const { t } = useLanguage();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
      isActive
        ? 'bg-navy-900 text-white dark:bg-brand-600'
        : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-800'
    }`;

  return (
    <nav aria-label="Admin navigation" className="mb-6 flex flex-wrap gap-2">
      <NavLink to="/admin" end className={linkClass}>
        <BarChart3 className="h-4 w-4" />
        {t.admin.navOverview}
      </NavLink>
      <NavLink to="/admin/users" className={linkClass}>
        <Users className="h-4 w-4" />
        {t.admin.navUsers}
      </NavLink>
      <NavLink to="/admin/courses" className={linkClass}>
        <BookOpen className="h-4 w-4" />
        {t.admin.navCourses}
      </NavLink>
      <NavLink to="/admin/projects" className={linkClass}>
        <FolderCheck className="h-4 w-4" />
        {t.admin.navProjects}
      </NavLink>
      <NavLink to="/admin/certificates" className={linkClass}>
        <Award className="h-4 w-4" />
        {t.admin.navCertificates}
      </NavLink>
    </nav>
  );
}
