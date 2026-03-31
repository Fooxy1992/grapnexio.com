import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Users, CalendarCheck, CreditCard, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ students: 0, attendanceToday: 0, pendingPayments: 0, monthlyRevenue: 0 });
  const [chartData, setChartData] = useState<{ month: string; revenue: number }[]>([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const { count: studentCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
    
    const today = new Date().toISOString().split('T')[0];
    const { count: attendanceCount } = await supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('date', today);

    const { data: pendingData } = await supabase.from('payments').select('amount').eq('status', 'pending');
    const { data: paidData } = await supabase.from('payments').select('amount').eq('status', 'paid')
      .gte('payment_date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString());

    const monthlyRevenue = paidData?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

    setStats({
      students: studentCount || 0,
      attendanceToday: attendanceCount || 0,
      pendingPayments: pendingData?.length || 0,
      monthlyRevenue,
    });

    // Chart data - last 6 months
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString();
      const { data } = await supabase.from('payments').select('amount').eq('status', 'paid').gte('payment_date', start).lte('payment_date', end);
      const total = data?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      months.push({ month: d.toLocaleDateString('pt-BR', { month: 'short' }), revenue: total });
    }
    setChartData(months);
  };

  const statCards = [
    { label: 'Alunos', value: stats.students, icon: Users, color: 'text-primary' },
    { label: 'Presenças Hoje', value: stats.attendanceToday, icon: CalendarCheck, color: 'text-success' },
    { label: 'Pagamentos Pendentes', value: stats.pendingPayments, icon: CreditCard, color: 'text-warning' },
    { label: 'Receita Mensal', value: `R$ ${stats.monthlyRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-primary' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="font-display text-4xl text-foreground tracking-wide">DASHBOARD</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="bg-card border-border p-5 card-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border p-6 card-shadow">
        <h2 className="font-display text-2xl text-card-foreground mb-4 tracking-wide">FATURAMENTO</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,18%)" />
              <XAxis dataKey="month" stroke="hsl(0,0%,55%)" fontSize={12} />
              <YAxis stroke="hsl(0,0%,55%)" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(0,0%,10%)', border: '1px solid hsl(0,0%,18%)', borderRadius: '8px' }}
                labelStyle={{ color: 'hsl(0,0%,95%)' }}
                itemStyle={{ color: 'hsl(0,72%,51%)' }}
              />
              <Bar dataKey="revenue" fill="hsl(0,72%,51%)" radius={[4, 4, 0, 0]} name="Receita (R$)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
