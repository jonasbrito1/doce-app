"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
import { Plus, Eye, Loader2 } from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/utils"

interface Sale {
  id: string
  saleNumber: number
  status: "PENDING" | "PAID" | "CANCELLED"
  paymentMethod: string | null
  total: number
  createdAt: string
  customer: {
    name: string
  } | null
  user: {
    name: string
  }
  items: {
    quantity: number
  }[]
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

export default function VendasPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [status, setStatus] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)

  const fetchSales = async () => {
    try {
      const params = status !== "all" ? `?status=${status}` : ""
      const response = await fetch(`/api/vendas${params}`)
      const data = await response.json()
      setSales(data)
    } catch (error) {
      console.error("Erro ao buscar vendas:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSales()
  }, [status])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Vendas</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Gerencie suas vendas e pedidos
          </p>
        </div>
        <Link href="/vendas/nova">
          <Button className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Nova Venda
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="p-3 sm:p-6">
          <div className="flex items-center gap-4">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="PENDING">Pendentes</SelectItem>
                <SelectItem value="PAID">Pagos</SelectItem>
                <SelectItem value="CANCELLED">Cancelados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : sales.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma venda encontrada
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pedido</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Itens</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Pagamento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium">
                          #{sale.saleNumber}
                        </TableCell>
                        <TableCell>{sale.customer?.name || "Balcão"}</TableCell>
                        <TableCell>
                          {sale.items.reduce((acc, item) => acc + item.quantity, 0)} itens
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(Number(sale.total))}
                        </TableCell>
                        <TableCell>
                          {sale.paymentMethod
                            ? paymentLabels[sale.paymentMethod]
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusVariants[sale.status]}>
                            {statusLabels[sale.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(sale.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <Link href={`/vendas/${sale.id}`}>
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden divide-y">
                {sales.map((sale) => (
                  <Link key={sale.id} href={`/vendas/${sale.id}`} className="block p-3 hover:bg-accent/50 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">#{sale.saleNumber}</span>
                          <Badge variant={statusVariants[sale.status]} className="text-[10px]">
                            {statusLabels[sale.status]}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {sale.customer?.name || "Balcão"} - {sale.items.reduce((acc, item) => acc + item.quantity, 0)} itens
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-medium text-sm">{formatCurrency(Number(sale.total))}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDateTime(sale.createdAt)}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
