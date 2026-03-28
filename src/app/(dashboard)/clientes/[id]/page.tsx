"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CustomerForm } from "@/components/forms/customer-form"
import { ArrowLeft, Loader2 } from "lucide-react"

interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
  cpfCnpj: string | null
  address: string | null
  city: string | null
  state: string | null
  zipCode: string | null
  notes: string | null
}

export default function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await fetch(`/api/clientes/${id}`)
        const data = await response.json()
        setCustomer(data)
      } catch (error) {
        console.error("Erro ao buscar cliente:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCustomer()
  }, [id])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Cliente não encontrado</p>
        <Link href="/clientes">
          <Button className="mt-4">Voltar para Clientes</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clientes">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Editar Cliente</h1>
          <p className="text-muted-foreground">{customer.name}</p>
        </div>
      </div>

      <CustomerForm initialData={customer} />
    </div>
  )
}
