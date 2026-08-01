"use client";
import React from "react";
import { motion } from "framer-motion";
import {
  Building2, Users, CreditCard, TrendingUp,
  AlertCircle, Clock, CheckCircle2, Home,
  IndianRupee, ArrowUpRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  iconColor?: string;
  trend?: string;
  delay?: number;
}

function StatCard({ title, value, subtitle, icon: Icon, iconColor = "text-[#EF4444]", trend, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <Card className="hover:shadow-card-hover transition-shadow">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1 min-w-0 flex-1">
              <p className="text-xs font-medium text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">{title}</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white tracking-tight">{value}</p>
              {subtitle && <p className="text-xs text-[#6B7280] dark:text-gray-400">{subtitle}</p>}
              {trend && (
                <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="h-3 w-3" />
                  <span className="text-xs font-medium">{trend}</span>
                </div>
              )}
            </div>
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-gray-800", iconColor)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

const activityIcons: Record<string, { icon: React.ElementType; color: string }> = {
  PAYMENT_RECEIVED: { icon: CheckCircle2, color: "text-emerald-500" },
  PAYMENT_OVERDUE: { icon: AlertCircle, color: "text-[#EF4444]" },
  PAYMENT_PARTIAL: { icon: CreditCard, color: "text-amber-500" },
  TENANT_ADDED: { icon: Users, color: "text-blue-500" },
  TENANT_NOTICE: { icon: Clock, color: "text-amber-500" },
  LEASE_EXPIRING: { icon: AlertCircle, color: "text-orange-500" },
};

interface DashboardClientProps {
  data: {
    stats: {
      totalProperties: number;
      occupiedRooms: number;
      vacantRooms: number;
      totalRooms: number;
      totalTenants: number;
      collectedThisMonth: number;
      pendingThisMonth: number;
      overdueAmount: number;
      overdueCount: number;
      upcomingCount: number;
      collectionRate: number;
      monthlyRevenue: number;
    };
    chartData: { month: string; revenue: number; collected: number }[];
    recentActivities: {
      id: string; type: string; title: string;
      description?: string | null; tenantName?: string | null; createdAt: string;
    }[];
  };
  userName: string;
}

export function DashboardClient({ data, userName }: DashboardClientProps) {
  const { stats, chartData, recentActivities } = data;

  const statCards = [
    { title: "Total Properties", value: stats.totalProperties, subtitle: "Active properties", icon: Building2, iconColor: "text-[#EF4444]" },
    { title: "Occupancy", value: `${stats.occupiedRooms}/${stats.totalRooms}`, subtitle: `${stats.vacantRooms} vacant`, icon: Home, iconColor: "text-blue-500" },
    { title: "Active Tenants", value: stats.totalTenants, subtitle: "Across all properties", icon: Users, iconColor: "text-purple-500" },
    { title: "Monthly Revenue", value: formatCurrency(stats.monthlyRevenue), subtitle: "Total due this month", icon: IndianRupee, iconColor: "text-emerald-500" },
    { title: "Collected", value: formatCurrency(stats.collectedThisMonth), subtitle: `${stats.collectionRate}% collection rate`, icon: CheckCircle2, iconColor: "text-emerald-500" },
    { title: "Pending", value: formatCurrency(stats.pendingThisMonth), subtitle: "Yet to be collected", icon: Clock, iconColor: "text-amber-500" },
    { title: "Overdue", value: formatCurrency(stats.overdueAmount), subtitle: `${stats.overdueCount} payments`, icon: AlertCircle, iconColor: "text-[#EF4444]" },
    { title: "Upcoming (7d)", value: stats.upcomingCount, subtitle: "Payments due soon", icon: TrendingUp, iconColor: "text-blue-500" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {userName.split(" ")[0]} 👋
        </h1>
        <p className="text-[#6B7280] dark:text-gray-400 text-sm mt-1">
          Here&apos;s what&apos;s happening across your properties today.
        </p>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <StatCard key={card.title} {...card} delay={i * 0.05} />
        ))}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs Collected</CardTitle>
              <p className="text-xs text-[#6B7280]">Last 6 months</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(value, name) => [
                      formatCurrency(Number(value)),
                      name === "revenue" ? "Total Due" : "Collected",
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E5E7EB",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    formatter={(value) => (value === "revenue" ? "Total Due" : "Collected")}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#EF4444" strokeWidth={2} fill="url(#colorRevenue)" dot={false} />
                  <Area type="monotone" dataKey="collected" stroke="#10B981" strokeWidth={2} fill="url(#colorCollected)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {recentActivities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Clock className="h-8 w-8 text-[#E5E7EB] mb-2" />
                  <p className="text-sm text-[#6B7280]">No recent activity</p>
                </div>
              ) : (
                <ul className="space-y-3" role="list">
                  {recentActivities.map((activity) => {
                    const meta = activityIcons[activity.type] ?? activityIcons.PAYMENT_RECEIVED;
                    const IconComp = meta.icon;
                    return (
                      <li key={activity.id} className="flex items-start gap-3">
                        <div className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F9FAFB] dark:bg-gray-800", meta.color)}>
                          <IconComp className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#111827] dark:text-gray-100 leading-tight">{activity.title}</p>
                          {activity.description && (
                            <p className="text-[11px] text-[#6B7280] dark:text-gray-400 mt-0.5 truncate">{activity.description}</p>
                          )}
                          <p className="text-[10px] text-[#9CA3AF] mt-0.5">{formatDate(activity.createdAt)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
