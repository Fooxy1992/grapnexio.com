import { Card } from '@/components/ui/card';
import { QrCode } from 'lucide-react';

const QRCodePage = () => {
  const checkinUrl = `${window.location.origin}/checkin`;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-display text-4xl text-foreground tracking-wide">QR CODE</h1>

      <Card className="bg-card border-border p-8 card-shadow max-w-md mx-auto text-center">
        <QrCode className="w-16 h-16 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-card-foreground tracking-wide mb-2">CHECK-IN QR CODE</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Imprima ou exiba este QR code na academia para os alunos fazerem check-in.
        </p>

        <div className="bg-secondary rounded-lg p-6 mb-4">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(checkinUrl)}&bgcolor=262626&color=FFFFFF`}
            alt="QR Code para check-in"
            className="mx-auto"
            width={250}
            height={250}
          />
        </div>

        <p className="text-xs text-muted-foreground break-all">{checkinUrl}</p>
      </Card>
    </div>
  );
};

export default QRCodePage;
