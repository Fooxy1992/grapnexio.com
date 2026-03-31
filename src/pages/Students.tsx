import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import BeltSVG from '@/components/BeltSVG';
import { BELTS, CATEGORY_LABELS, MAX_DEGREES, type StudentCategory } from '@/lib/belt-system';

interface Student {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  category: StudentCategory;
  belt: string;
  degrees: number;
  active: boolean;
  created_at: string;
}

const Students = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', category: 'adulto' as StudentCategory, belt: 'Branca', degrees: 0 });
  const { toast } = useToast();

  useEffect(() => { loadStudents(); }, []);

  const loadStudents = async () => {
    const { data } = await supabase.from('students').select('*').order('name');
    if (data) setStudents(data as Student[]);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast({ title: 'Nome obrigatório', variant: 'destructive' }); return; }

    const payload = {
      name: form.name.trim(),
      email: form.email || null,
      phone: form.phone || null,
      category: form.category,
      belt: form.belt,
      degrees: form.degrees,
    };

    if (editing) {
      const { error } = await supabase.from('students').update(payload).eq('id', editing.id);
      if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Aluno atualizado!' });
    } else {
      const { error } = await supabase.from('students').insert(payload);
      if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Aluno adicionado!' });
    }

    setDialogOpen(false);
    setEditing(null);
    resetForm();
    loadStudents();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remover este aluno?')) return;
    await supabase.from('students').delete().eq('id', id);
    toast({ title: 'Aluno removido' });
    loadStudents();
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({ name: s.name, email: s.email || '', phone: s.phone || '', category: s.category, belt: s.belt, degrees: s.degrees });
    setDialogOpen(true);
  };

  const resetForm = () => setForm({ name: '', email: '', phone: '', category: 'adulto', belt: 'Branca', degrees: 0 });

  const handleCategoryChange = (cat: StudentCategory) => {
    const belts = BELTS[cat];
    setForm({ ...form, category: cat, belt: belts[0].name, degrees: 0 });
  };

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const currentBeltInfo = BELTS[form.category].find((b) => b.name === form.belt);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-display text-4xl text-foreground tracking-wide">ALUNOS</h1>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) { setEditing(null); resetForm(); } }}>
          <DialogTrigger asChild>
            <Button className="glow-red"><Plus className="w-4 h-4 mr-2" /> Novo Aluno</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl tracking-wide">{editing ? 'EDITAR ALUNO' : 'NOVO ALUNO'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Nome *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>E-mail</Label>
                  <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Categoria</Label>
                <Select value={form.category} onValueChange={(v) => handleCategoryChange(v as StudentCategory)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Faixa</Label>
                <Select value={form.belt} onValueChange={(v) => setForm({ ...form, belt: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BELTS[form.category].map((b) => (
                      <SelectItem key={b.name} value={b.name}>
                        <div className="flex items-center gap-2">
                          <BeltSVG color={b.color} secondaryColor={b.secondaryColor} degrees={0} category={form.category} width={60} height={12} />
                          <span>{b.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Graus (0–{MAX_DEGREES[form.category]})</Label>
                <Select value={String(form.degrees)} onValueChange={(v) => setForm({ ...form, degrees: Number(v) })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: MAX_DEGREES[form.category] + 1 }, (_, i) => (
                      <SelectItem key={i} value={String(i)}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {currentBeltInfo && (
                <div className="flex justify-center py-2">
                  <BeltSVG color={currentBeltInfo.color} secondaryColor={currentBeltInfo.secondaryColor} degrees={form.degrees} category={form.category} width={240} height={32} />
                </div>
              )}
              <Button onClick={handleSave} className="w-full glow-red">{editing ? 'Salvar' : 'Adicionar'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Buscar aluno..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 && (
          <Card className="bg-card border-border p-8 text-center text-muted-foreground">
            Nenhum aluno encontrado.
          </Card>
        )}
        {filtered.map((s) => {
          const beltInfo = BELTS[s.category]?.find((b) => b.name === s.belt);
          return (
            <Card key={s.id} className="bg-card border-border p-4 flex items-center justify-between card-shadow hover:border-primary/20 transition-colors">
              <div className="flex items-center gap-4">
                {beltInfo && (
                  <BeltSVG color={beltInfo.color} secondaryColor={beltInfo.secondaryColor} degrees={s.degrees} category={s.category} width={100} height={18} />
                )}
                <div>
                  <p className="font-medium text-card-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{CATEGORY_LABELS[s.category]} · {s.belt} · {s.degrees} grau(s)</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Students;
