import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Package, ShoppingCart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface Sale {
  id: string;
  product_id: string;
  quantity: number;
  total: number;
  created_at: string;
  products: { name: string } | null;
}

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [productDialog, setProductDialog] = useState(false);
  const [saleDialog, setSaleDialog] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', price: '', stock: '' });
  const [saleForm, setSaleForm] = useState({ product_id: '', quantity: '1' });
  const { toast } = useToast();

  useEffect(() => { loadProducts(); loadSales(); }, []);

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('name');
    if (data) setProducts(data);
  };

  const loadSales = async () => {
    const { data } = await supabase.from('sales').select('*, products(name)').order('created_at', { ascending: false });
    if (data) setSales(data as Sale[]);
  };

  const addProduct = async () => {
    if (!productForm.name || !productForm.price) { toast({ title: 'Preencha nome e preço', variant: 'destructive' }); return; }
    const { error } = await supabase.from('products').insert({
      name: productForm.name,
      price: parseFloat(productForm.price),
      stock: parseInt(productForm.stock) || 0,
    });
    if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Produto adicionado!' });
    setProductDialog(false);
    setProductForm({ name: '', price: '', stock: '' });
    loadProducts();
  };

  const addSale = async () => {
    if (!saleForm.product_id) { toast({ title: 'Selecione um produto', variant: 'destructive' }); return; }
    const product = products.find((p) => p.id === saleForm.product_id);
    if (!product) return;
    const qty = parseInt(saleForm.quantity) || 1;
    if (product.stock < qty) { toast({ title: 'Stock insuficiente', variant: 'destructive' }); return; }

    const { error } = await supabase.from('sales').insert({
      product_id: saleForm.product_id,
      quantity: qty,
      total: product.price * qty,
    });
    if (error) { toast({ title: 'Erro', description: error.message, variant: 'destructive' }); return; }

    await supabase.from('products').update({ stock: product.stock - qty }).eq('id', product.id);

    toast({ title: 'Venda registrada!' });
    setSaleDialog(false);
    setSaleForm({ product_id: '', quantity: '1' });
    loadProducts();
    loadSales();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-display text-4xl text-foreground tracking-wide">LOJA</h1>

      <Tabs defaultValue="products">
        <TabsList className="bg-secondary">
          <TabsTrigger value="products"><Package className="w-4 h-4 mr-2" /> Produtos</TabsTrigger>
          <TabsTrigger value="sales"><ShoppingCart className="w-4 h-4 mr-2" /> Vendas</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4 mt-4">
          <Dialog open={productDialog} onOpenChange={setProductDialog}>
            <DialogTrigger asChild>
              <Button className="glow-red"><Plus className="w-4 h-4 mr-2" /> Novo Produto</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-sm">
              <DialogHeader><DialogTitle className="font-display text-2xl tracking-wide">NOVO PRODUTO</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Nome *</Label><Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="mt-1" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Preço (R$) *</Label><Input type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} className="mt-1" /></div>
                  <div><Label>Stock</Label><Input type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} className="mt-1" /></div>
                </div>
                <Button onClick={addProduct} className="w-full glow-red">Adicionar</Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="grid gap-3">
            {products.length === 0 && <Card className="bg-card border-border p-8 text-center text-muted-foreground">Nenhum produto.</Card>}
            {products.map((p) => (
              <Card key={p.id} className="bg-card border-border p-4 flex items-center justify-between card-shadow">
                <div>
                  <p className="font-medium text-card-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">Stock: {p.stock}</p>
                </div>
                <span className="font-bold text-primary">R$ {p.price.toFixed(2)}</span>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sales" className="space-y-4 mt-4">
          <Dialog open={saleDialog} onOpenChange={setSaleDialog}>
            <DialogTrigger asChild>
              <Button className="glow-red"><Plus className="w-4 h-4 mr-2" /> Nova Venda</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-sm">
              <DialogHeader><DialogTitle className="font-display text-2xl tracking-wide">NOVA VENDA</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Produto *</Label>
                  <Select value={saleForm.product_id} onValueChange={(v) => setSaleForm({ ...saleForm, product_id: v })}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {products.filter((p) => p.stock > 0).map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name} (stock: {p.stock})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Quantidade</Label><Input type="number" min="1" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} className="mt-1" /></div>
                <Button onClick={addSale} className="w-full glow-red">Registrar Venda</Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="grid gap-3">
            {sales.length === 0 && <Card className="bg-card border-border p-8 text-center text-muted-foreground">Nenhuma venda.</Card>}
            {sales.map((s) => (
              <Card key={s.id} className="bg-card border-border p-4 flex items-center justify-between card-shadow">
                <div>
                  <p className="font-medium text-card-foreground">{s.products?.name}</p>
                  <p className="text-xs text-muted-foreground">Qtd: {s.quantity} · {new Date(s.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
                <span className="font-bold text-primary">R$ {Number(s.total).toFixed(2)}</span>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Shop;
