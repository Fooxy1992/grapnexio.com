import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { CalendarCheck, Trash2 } from 'lucide-react';

interface AttendanceRecord {
  id: string;
  student_id: string;
  date: string;
  time: string;
  method: string;
  created_by: string;
  students: { name: string } | null;
}

interface StudentOption {
  id: string;
  name: string;
}

const Attendance = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { toast } = useToast();

  useEffect(() => {
    loadStudents();
    loadRecords();
  }, [dateFilter]);

  const loadStudents = async () => {
    const { data } = await supabase.from('students').select('id, name').eq('active', true).order('name');
    if (data) setStudents(data);
  };

  const loadRecords = async () => {
    const { data } = await supabase
      .from('attendance')
      .select('*, students(name)')
      .eq('date', dateFilter)
      .order('time', { ascending: false });
    if (data) setRecords(data as AttendanceRecord[]);
  };

  const markAttendance = async () => {
    if (!selectedStudent) { toast({ title: 'Selecione um aluno', variant: 'destructive' }); return; }

    // Check duplicate
    const { data: existing } = await supabase.from('attendance')
      .select('id')
      .eq('student_id', selectedStudent)
      .eq('date', dateFilter)
      .maybeSingle();

    if (existing) { toast({ title: 'Presença já registrada hoje', variant: 'destructive' }); return; }

    const now = new Date();
    const { error } = await supabase.from('attendance').insert({
      student_id: selectedStudent,
      date: dateFilter,
      time: now.toTimeString().split(' ')[0],
      method: 'manual',
      created_by: 'professor',
    });

    if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Presença registrada!' });
    setSelectedStudent('');
    loadRecords();
  };

  const deleteRecord = async (id: string) => {
    await supabase.from('attendance').delete().eq('id', id);
    toast({ title: 'Presença removida' });
    loadRecords();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-display text-4xl text-foreground tracking-wide">PRESENÇAS</h1>

      <Card className="bg-card border-border p-5 card-shadow">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-sm text-muted-foreground block mb-1">Data</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-input border border-border rounded-md px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm text-muted-foreground block mb-1">Aluno</label>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger><SelectValue placeholder="Selecione um aluno" /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={markAttendance} className="glow-red">
            <CalendarCheck className="w-4 h-4 mr-2" /> Registrar
          </Button>
        </div>
      </Card>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{records.length} presença(s) em {dateFilter}</p>
        {records.map((r) => (
          <Card key={r.id} className="bg-card border-border p-4 flex items-center justify-between card-shadow">
            <div>
              <p className="font-medium text-card-foreground">{r.students?.name || 'Aluno'}</p>
              <p className="text-xs text-muted-foreground">{r.time} · {r.method === 'qr' ? 'QR Code' : 'Manual'} · {r.created_by}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => deleteRecord(r.id)}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Attendance;
