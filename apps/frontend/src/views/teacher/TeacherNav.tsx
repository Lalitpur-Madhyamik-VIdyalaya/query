'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ClipboardList, FolderKanban, Users } from 'lucide-react';

export function TeacherNav() {
  const pathname = usePathname();
  const tabs = [
    { href: '/teacher', label: 'Analytics Overview', icon: BarChart3, exact: true },
    { href: '/teacher/classes', label: 'Classes & Access Codes', icon: FolderKanban, exact: false },
    { href: '/teacher/students', label: 'Student Accounts', icon: Users, exact: false },
    { href: '/teacher/assignments', label: 'Mission Assignments', icon: ClipboardList, exact: false },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#252D3A] pb-4">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.exact
          ? pathname === tab.href || pathname === `${tab.href}/`
          : pathname?.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-2 rounded border px-3.5 py-2 text-xs font-medium transition-colors ${
              active
                ? 'border-[#9B83FF] bg-[#9B83FF]/15 text-[#9B83FF]'
                : 'border-[#252D3A] bg-[#11151D] text-[#929BAC] hover:text-[#F1F3F8]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
