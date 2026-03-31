import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CalendarCheck, CheckCircle, AlertCircle } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

const Checkin = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'already' | 'error'>('idle');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    setLoginLoading(false);
  };

  const handleCheckin = async () => {
    if (!user) return;
    setChecking(true);

    // Find student by user email
    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('email', user.email)
      .maybeSingle();

    if (!student) {
      setStatus('error');
      toast({ title: 'Aluno não encontrado', description: 'Seu e-mail não está cadastrado.', variant: 'destructive' });
      setChecking(false);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: existing } = await supabase
      .from('attendance')
      .select('id')
      .eq('student_id', student.id)
      .eq('date', today)
      .maybeSingle();

    if (existing) {
      setStatus('already');
      setChecking(false);
      return;
    }

    const now = new Date();
    const { error } = await supabase.from('attendance').insert({
      student_id: student.id,
      date: today,
      time: now.toTimeString().split(' ')[0],
      method: 'qr',
      created_by: 'student',
    });

    if (error) {
      setStatus('error');
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    } else {
      setStatus('success');
    }
    setChecking(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center mx-auto mb-4">
          <CalendarCheck className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="font-display text-4xl text-foreground tracking-wide mb-2">CHECK-IN</h1>
        <p className="text-muted-foreground mb-8">Registre sua presença na academia</p>

        {!user ? (
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <Label>E-mail</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1" />
            </div>
            <div>
              <Label>Senha</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1" />
            </div>
            <Button type="submit" className="w-full glow-red" disabled={loginLoading}>
              {loginLoading ? 'Entrando...' : 'Entrar e Marcar Presença'}
            </Button>
          </form>
        ) : status === 'idle' ? (
          <Button onClick={handleCheckin} size="lg" className="w-full h-16 text-lg glow-red animate-pulse-glow" disabled={checking}>
            {checking ? 'Registrando...' : 'Marcar Presença'}
          </Button>
        ) : status === 'success' ? (
          <div className="space-y-4">
            <CheckCircle className="w-20 h-20 text-success mx-auto" />
            <p className="text-xl font-semibold text-foreground">Presença Registrada!</p>
            <p className="text-muted-foreground">Bom treino! 🥋</p>
          </div>
        ) : status === 'already' ? (
          <div className="space-y-4">
            <AlertCircle className="w-20 h-20 text-warning mx-auto" />
            <p className="text-xl font-semibold text-foreground">Já Registrado Hoje</p>
            <p className="text-muted-foreground">Sua presença já foi marcada hoje.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AlertCircle className="w-20 h-20 text-destructive mx-auto" />
            <p className="text-xl font-semibold text-foreground">Erro</p>
            <p className="text-muted-foreground">Não foi possível registrar. Contacte o professor.</p>
            <Button onClick={() => setStatus('idle')} variant="secondary">Tentar Novamente</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkin;
