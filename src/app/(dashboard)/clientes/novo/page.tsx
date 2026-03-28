import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CustomerForm } from "@/components/forms/customer-form"
import { ArrowLeft } from "lucide-react"

export default function NovoClientePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clientes">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Novo Cliente</h1>
          <p className="text-muted-foreground">
            Adicione um novo cliente à sua base
          </p>
        </div>
      </div>

      <CustomerForm />
    </div>
  )
}
