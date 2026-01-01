import { useStats, useRevenueStats } from "@/hooks/use-stats";
import { MetricCard } from "@/components/MetricCard";
import { Layout } from "@/components/Layout";
import { 
  Users, 
  CreditCard, 
  Ticket, 
  TrendingUp,
  Activity,
  CalendarCheck
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueStats();

  if (statsLoading || revenueLoading) return <DashboardSkeleton />;

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
        <p className="text-muted-foreground">Here's what's happening with your cinema today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Total Revenue" 
          value={`$${stats?.totalRevenue.toLocaleString()}`} 
          trend={12.5} 
          icon={CreditCard} 
          color="primary"
        />
        <MetricCard 
          title="Active Users" 
          value={stats?.totalUsers || 0} 
          trend={8.2} 
          icon={Users} 
          color="secondary"
        />
        <MetricCard 
          title="Tickets Sold" 
          value={stats?.activeTickets || 0} 
          trend={-2.4} 
          icon={Ticket} 
          color="accent"
        />
        <MetricCard 
          title="Growth Rate" 
          value={`${stats?.growth}%`} 
          trend={stats?.growth} 
          icon={TrendingUp} 
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Revenue Analytics</h3>
            <select className="bg-muted text-sm rounded-lg px-3 py-1 border-none focus:ring-2 focus:ring-primary/20">
              <option>This Year</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} 
                  tickFormatter={(value) => `$${value/1000}k`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6">Sales by Category</h3>
          <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground">
             {/* Simplified placeholder for pie chart, could be implemented if data existed */}
             <div className="relative flex items-center justify-center">
               <div className="absolute inset-0 flex items-center justify-center flex-col">
                 <span className="text-3xl font-bold text-foreground">85%</span>
                 <span className="text-xs uppercase font-medium">Action Movies</span>
               </div>
               <svg viewBox="0 0 100 100" className="w-48 h-48 transform -rotate-90">
                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="hsl(var(--muted))" strokeWidth="10" />
                 <circle cx="50" cy="50" r="40" fill="transparent" stroke="hsl(var(--primary))" strokeWidth="10" strokeDasharray="200 251" />
               </svg>
             </div>
          </div>
          <div className="space-y-3 mt-4">
             <div className="flex justify-between items-center text-sm">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-primary" />
                 <span>Action</span>
               </div>
               <span className="font-medium">85%</span>
             </div>
             <div className="flex justify-between items-center text-sm">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-muted" />
                 <span>Others</span>
               </div>
               <span className="font-medium">15%</span>
             </div>
          </div>
        </div>
      </div>
      
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
           <h3 className="text-lg font-bold flex items-center gap-2">
             <Activity className="w-5 h-5 text-primary" />
             Recent Activity
           </h3>
           <button className="text-sm font-medium text-primary hover:underline">View All</button>
        </div>
        
        <div className="space-y-4">
           {[1,2,3].map((i) => (
             <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                   <CalendarCheck className="w-5 h-5" />
                 </div>
                 <div>
                   <p className="font-medium text-sm">New ticket purchased</p>
                   <p className="text-xs text-muted-foreground">John Doe purchased 2 tickets for 'Inception'</p>
                 </div>
               </div>
               <span className="text-xs font-medium text-muted-foreground">2 mins ago</span>
             </div>
           ))}
        </div>
      </div>
    </Layout>
  );
}

function DashboardSkeleton() {
  return (
    <Layout>
      <Skeleton className="h-10 w-48 mb-2" />
      <Skeleton className="h-4 w-96 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="lg:col-span-2 h-[400px] rounded-2xl" />
        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
    </Layout>
  );
}
