"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowLeft, Loader2 } from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/utils"

interface Sale {
  id: string
  saleNumber: number
  status: "PENDING" | "PAID" | "CANCELLED"
  paymentMethod: string | null
  subtotal: number
  discount: number
  total: number
  notes: string | null
  createdAt: string
  paidAt: string | null
  customer: {
    id: string
    name: string
    phone: string | null
    address: string | null
  } | null
  user: {
    name: string
  }
  items: {
    id: string
    quantity: number
    unitPrice: number
    total: number
    product: {
      name: string
    }
  }[]
  delivery: {
    status: string
    address: string
  } | null
}

const statusLabels = {
  PENDING: "Pendente",
  PAID: "Pago",
  CANCELLED: "Cancelado",
}

const statusVariants = {
  PENDING: "warning" as const,
  PAID: "success" as const,
  CANCELLED: "destructive" as const,
}

const paymentLabels: Record<string, string> = {
  CASH: "Dinheiro",
  CREDIT_CARD: "Cartão de Crédito",
  DEBIT_CARD: "Cartão de Débito",
  PIX: "PIX",
  TRANSFER: "Transferência",
}

export default function VendaDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [sale, setSale] = useState<Sale | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchSale = async () => {
    try {
      const response = await fetch(`/api/vendas/${id}`)
      const data = await response.json()
      setSale(data)
    } catch (error) {
      console.error("Erro ao buscar venda:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSale()
  }, [id])

  const updateStatus = async (status: string, paymentMethod?: string) => {
    setIsUpdating(true)
    try {
      await fetch(`/api/vendas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentMethod }),
      })
      fetchSale()
    } catch (error) {
      console.error("Erro ao atualizar venda:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!sale) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Venda não encontrada</p>
        <Link href="/vendas">
          <Button className="mt-4">Voltar para Vendas</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/vendas">
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Pedido #{sale.saleNumber}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {formatDateTime(sale.createdAt)}
            </p>
          </div>
        </div>
        <Badge variant={statusVariants[sale.status]} className="text-sm sm:text-lg px-3 sm:px-4 py-1 self-start sm:self-auto">
          {statusLabels[sale.status]}
        </Badge>
      </div>

      <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Itens do Pedido</CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="text-center">Qtd</TableHead>
                    <TableHead className="text-right">Unitário</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sale.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.product.name}
                      </TableCell>
                      <TableCell className="text-center">{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(item.unitPrice))}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(item.total))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile items */}
            <div className="sm:hidden divide-y">
              {sale.items.map((item) => (
                <div key={item.id} className="p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity}x {formatCurrency(Number(item.unitPrice))}</p>
                  </div>
                  <p className="text-sm font-medium shrink-0 ml-2">{formatCurrency(Number(item.total))}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t pt-4 space-y-2 px-3 sm:px-0 pb-3 sm:pb-0">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatCurrency(Number(sale.subtotal))}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Desconto</span>
                <span>-{formatCurrency(Number(sale.discount))}</span>
              </div>
              <div className="flex justify-between text-base sm:text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(Number(sale.total))}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="p-3 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Cliente</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
              {sale.customer ? (
                <div className="space-y-1">
                  <p className="font-medium text-sm">{sale.customer.name}</p>
                  {sale.customer.phone && (
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {sale.customer.phone}
                    </p>
                  )}
                  {sale.customer.address && (
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {sale.customer.address}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Venda no balcão</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-3 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Pagamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-3 pt-0 sm:p-6 sm:pt-0">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Forma de Pagamento</p>
                <p className="text-sm font-medium">
                  {sale.paymentMethod
                    ? paymentLabels[sale.paymentMethod]
                    : "Não informado"}
                </p>
              </div>
              {sale.paidAt && (
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Pago em</p>
                  <p className="text-sm font-medium">{formatDateTime(sale.paidAt)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {sale.status === "PENDING" && (
            <Card>
              <CardHeader className="p-3 sm:p-6">
                <CardTitle className="text-base sm:text-lg">Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-3 pt-0 sm:p-6 sm:pt-0">
                <div className="space-y-2">
                  <p className="text-sm">Marcar como pago</p>
                  <Select
                    onValueChange={(method) => updateStatus("PAID", method)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Forma de pagamento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Dinheiro</SelectItem>
                      <SelectItem value="CREDIT_CARD">Cartão de Crédito</SelectItem>
                      <SelectItem value="DEBIT_CARD">Cartão de Débito</SelectItem>
                      <SelectItem value="PIX">PIX</SelectItem>
                      <SelectItem value="TRANSFER">Transferência</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => updateStatus("CANCELLED")}
                  disabled={isUpdating}
                >
                  Cancelar Venda
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
