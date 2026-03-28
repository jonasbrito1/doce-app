"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ProductForm } from "@/components/forms/product-form"
import { ArrowLeft, Loader2 } from "lucide-react"

interface Product {
  id: string
  name: string
  description: string | null
  sku: string | null
  costPrice: number
  salePrice: number
  stock: number
  minStock: number
  categoryId: string
  active: boolean
}

export default function EditarProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/produtos/${id}`)
        const data = await response.json()
        setProduct(data)
      } catch (error) {
        console.error("Erro ao buscar produto:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Produto não encontrado</p>
        <Link href="/produtos">
          <Button className="mt-4">Voltar para Produtos</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/produtos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Editar Produto</h1>
          <p className="text-muted-foreground">{product.name}</p>
        </div>
      </div>

      <ProductForm initialData={product} />
    </div>
  )
}
