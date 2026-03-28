import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ProductForm } from "@/components/forms/product-form"
import { ArrowLeft } from "lucide-react"

export default function NovoProdutoPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/produtos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Novo Produto</h1>
          <p className="text-muted-foreground">
            Adicione um novo produto ao catálogo
          </p>
        </div>
      </div>

      <ProductForm />
    </div>
  )
}
