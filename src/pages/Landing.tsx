import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, Users, QrCode, CreditCard, BarChart3, ShoppingBag } from 'lucide-react';
import heroBg from '@/assets/hero-bjj.jpg';

const features = [
  { icon: Users, title: 'Gestão de Alunos', desc: 'Cadastro completo com faixas, graus e categorias.' },
  { icon: QrCode, title: 'Check-in QR Code', desc: 'Presença rápida via QR code na academia.' },
  { icon: CreditCard, title: 'Pagamentos', desc: 'Controle de mensalidades e inadimplência.' },
  { icon: BarChart3, title: 'Dashboard', desc: 'Estatísticas e faturamento em tempo real.' },
  { icon: ShoppingBag, title: 'Loja', desc: 'Gestão de produtos e vendas na academia.' },
  { icon: Shield, title: 'Segurança', desc: 'Permissões por papel: admin, professor, aluno.' },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="font-display text-primary-foreground text-lg">B</span>
            </div>
            <span className="font-display text-2xl tracking-wider text-foreground">BJJ MANAGER</span>
          </div>
          <Link to="/login">
            <Button variant="default" size="sm">Entrar</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-30" width={1280} height={720} />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>
        <div className="container max-w-4xl text-center relative z-10">
          <h1 className="font-display text-6xl md:text-8xl leading-none tracking-wide mb-6">
            <span className="text-foreground">GERENCIE SUA</span>
            <br />
            <span className="text-gradient">ACADEMIA</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 font-body">
            Sistema completo para gestão de alunos, presenças, pagamentos e vendas.
            Simples, rápido e intuitivo.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="glow-red font-semibold text-base px-8">
                Começar Agora
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="container max-w-6xl">
          <h2 className="font-display text-4xl text-center mb-12 text-foreground tracking-wide">FUNCIONALIDADES</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-card rounded-lg p-6 border border-border card-shadow hover:border-primary/30 transition-colors">
                <f.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-display text-xl mb-2 text-card-foreground tracking-wide">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="container text-center text-muted-foreground text-sm">
          © {new Date().getFullYear()} BJJ Manager. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
