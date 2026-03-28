"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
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
  DollarSign,
  ShoppingCart,
  Truck,
  AlertTriangle,
  TrendingUp,
  Loader2,
} from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/utils"

interface DashboardData {
  salesToday: { total: number; count: number }
  salesWeek: number
  salesMonth: number
  pendingDeliveries: number
  lowStockProducts: number
  recentSales: {
    id: string
    saleNumber: number
    status: string
    total: number
    createdAt: string
    customer: { name: string } | null
    items: { quantity: number }[]
  }[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/dashboard")
        if (!response.ok) throw new Error("Erro na API")
        const result = await response.json()
        setData(result)
      } catch (error) {
        console.error("Erro ao buscar dados:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Visão geral do seu negócio
        </p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Vendas Hoje</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">
              {formatCurrency(Number(data?.salesToday?.total || 0))}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              {data?.salesToday?.count || 0} pedidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Vendas do Mês</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">
              {formatCurrency(Number(data?.salesMonth || 0))}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              Semana: {formatCurrency(Number(data?.salesWeek || 0))}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Entregas Pendentes</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">{data?.pendingDeliveries || 0}</div>
            <Link href="/entregas" className="text-[10px] sm:text-xs text-primary hover:underline">
              Ver entregas
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Estoque Baixo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold text-destructive">
              {data?.lowStockProducts || 0}
            </div>
            <Link href="/estoque" className="text-[10px] sm:text-xs text-primary hover:underline">
              Ver estoque
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
              Últimas Vendas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            {data?.recentSales && data.recentSales.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pedido</TableHead>
                      <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="px-2 sm:px-4">
                          <Link
                            href={`/vendas/${sale.id}`}
                            className="font-medium hover:underline"
                          >
                            #{sale.saleNumber}
                          </Link>
                          <p className="text-xs text-muted-foreground sm:hidden">
                            {sale.customer?.name || "Balcão"}
                          </p>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{sale.customer?.name || "Balcão"}</TableCell>
                        <TableCell className="text-right px-2 sm:px-4">
                          {formatCurrency(Number(sale.total))}
                        </TableCell>
                        <TableCell className="px-2 sm:px-4">
                          <Badge
                            variant={
                              sale.status === "PAID"
                                ? "success"
                                : sale.status === "PENDING"
                                ? "warning"
                                : "destructive"
                            }
                          >
                            {sale.status === "PAID"
                              ? "Pago"
                              : sale.status === "PENDING"
                              ? "Pendente"
                              : "Cancelado"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 px-3">
                Nenhuma venda recente
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:gap-4 p-3 pt-0 sm:p-6 sm:pt-0">
            <Link
              href="/vendas/nova"
              className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="p-2 rounded-full bg-primary/10 shrink-0">
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base">Nova Venda</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Registrar uma nova venda
                </p>
              </div>
            </Link>

            <Link
              href="/produtos/novo"
              className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="p-2 rounded-full bg-primary/10 shrink-0">
                <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base">Novo Produto</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Adicionar produto ao catálogo
                </p>
              </div>
            </Link>

            <Link
              href="/clientes/novo"
              className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="p-2 rounded-full bg-primary/10 shrink-0">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base">Novo Cliente</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Cadastrar um novo cliente
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
