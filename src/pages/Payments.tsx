import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';

interface Payment {
  id: string;
  student_id: string;
  amount: number;
  status: string;
  due_date: string;
  payment_date: string | null;
  description: string | null;
  students: { name: string } | null;
}

const statusColors: Record<string, string> = {
  paid: 'bg-success text-success-foreground',
  pending: 'bg-warning text-warning-foreground',
  overdue: 'bg-destructive text-destructive-foreground',
};

const statusLabels: Record<string, string> = {
  paid: 'Pago',
  pending: 'Pendente',
  overdue: 'Atrasado',
};

const Payments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ student_id: '', amount: '', due_date: '', description: '', status: 'pending' });
  const { toast } = useToast();

  useEffect(() => { loadPayments(); loadStudents(); }, [filter]);

  const loadStudents = async () => {
    const { data } = await supabase.from('students').select('id, name').order('name');
    if (data) setStudents(data);
  };

  const loadPayments = async () => {
    let query = supabase.from('payments').select('*, students(name)').order('due_date', { ascending: false });
    if (filter !== 'all') query = query.eq('status', filter);
    const { data } = await query;
    if (data) setPayments(data as Payment[]);
  };

  const handleSave = async () => {
    if (!form.student_id || !form.amount || !form.due_date) {
      toast({ title: 'Preencha todos os campos obrigatórios', variant: 'destructive' }); return;
    }
    const { error } = await supabase.from('payments').insert({
      student_id: form.student_id,
      amount: parseFloat(form.amount),
      due_date: form.due_date,
      description: form.description || null,
      status: form.status,
      payment_date: form.status === 'paid' ? new Date().toISOString() : null,
    });
    if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Pagamento adicionado!' });
    setDialogOpen(false);
    setForm({ student_id: '', amount: '', due_date: '', description: '', status: 'pending' });
    loadPayments();
  };

  const togglePaid = async (p: Payment) => {
    const newStatus = p.status === 'paid' ? 'pending' : 'paid';
    await supabase.from('payments').update({
      status: newStatus,
      payment_date: newStatus === 'paid' ? new Date().toISOString() : null,
    }).eq('id', p.id);
    loadPayments();
  };

  const summary = {
    total: payments.reduce((s, p) => s + Number(p.amount), 0),
    paid: payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0),
    pending: payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + Number(p.amount), 0),
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-display text-4xl text-foreground tracking-wide">PAGAMENTOS</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="glow-red"><Plus className="w-4 h-4 mr-2" /> Novo Pagamento</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl tracking-wide">NOVO PAGAMENTO</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Aluno *</Label>
                <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Valor (R$) *</Label>
                  <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Vencimento *</Label>
                  <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Descrição</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" placeholder="Ex: Mensalidade Janeiro" />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                    <SelectItem value="overdue">Atrasado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSave} className="w-full glow-red">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-card border-border p-4 card-shadow text-center">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-xl font-bold text-card-foreground">R$ {summary.total.toFixed(2)}</p>
        </Card>
        <Card className="bg-card border-border p-4 card-shadow text-center">
          <p className="text-xs text-muted-foreground">Recebido</p>
          <p className="text-xl font-bold text-success">R$ {summary.paid.toFixed(2)}</p>
        </Card>
        <Card className="bg-card border-border p-4 card-shadow text-center">
          <p className="text-xs text-muted-foreground">Pendente</p>
          <p className="text-xl font-bold text-warning">R$ {summary.pending.toFixed(2)}</p>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'paid', 'pending', 'overdue'].map((f) => (
          <Button key={f} variant={filter === f ? 'default' : 'secondary'} size="sm" onClick={() => setFilter(f)}>
            {f === 'all' ? 'Todos' : statusLabels[f]}
          </Button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2">
        {payments.length === 0 && <Card className="bg-card border-border p-8 text-center text-muted-foreground">Nenhum pagamento.</Card>}
        {payments.map((p) => (
          <Card key={p.id} className="bg-card border-border p-4 flex items-center justify-between card-shadow cursor-pointer hover:border-primary/20 transition-colors" onClick={() => togglePaid(p)}>
            <div>
              <p className="font-medium text-card-foreground">{p.students?.name}</p>
              <p className="text-xs text-muted-foreground">{p.description} · Vencimento: {p.due_date}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-card-foreground">R$ {Number(p.amount).toFixed(2)}</span>
              <Badge className={statusColors[p.status]}>{statusLabels[p.status]}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Payments;
