"use client"

import { useEffect, useState } from "react"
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
import { Truck, Clock, CheckCircle, Loader2 } from "lucide-react"
import { formatDateTime } from "@/lib/utils"

interface Delivery {
  id: string
  status: "PENDING" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED"
  address: string
  city: string | null
  scheduledDate: string | null
  deliveredAt: string | null
  createdAt: string
  customer: {
    name: string
    phone: string | null
  }
  sale: {
    saleNumber: number
    items: {
      quantity: number
      product: { name: string }
    }[]
  }
}

const statusLabels = {
  PENDING: "Aguardando",
  IN_TRANSIT: "Em Rota",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
}

const statusVariants = {
  PENDING: "warning" as const,
  IN_TRANSIT: "default" as const,
  DELIVERED: "success" as const,
  CANCELLED: "destructive" as const,
}

export default function EntregasPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [status, setStatus] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)

  const fetchDeliveries = async () => {
    try {
      const params = status !== "all" ? `?status=${status}` : ""
      const response = await fetch(`/api/entregas${params}`)
      const data = await response.json()
      setDeliveries(data)
    } catch (error) {
      console.error("Erro ao buscar entregas:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDeliveries()
  }, [status])

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await fetch(`/api/entregas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      fetchDeliveries()
    } catch (error) {
      console.error("Erro ao atualizar entrega:", error)
    }
  }

  const pendingCount = deliveries.filter((d) => d.status === "PENDING").length
  const inTransitCount = deliveries.filter((d) => d.status === "IN_TRANSIT").length

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Entregas</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Gerencie as entregas dos seus pedidos
        </p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Aguardando</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500 hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Em Rota</CardTitle>
            <Truck className="h-4 w-4 text-blue-500 hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">{inTransitCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Entregues Hoje</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500 hidden sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="text-lg sm:text-2xl font-bold">
              {
                deliveries.filter(
                  (d) =>
                    d.status === "DELIVERED" &&
                    new Date(d.deliveredAt!).toDateString() ===
                      new Date().toDateString()
                ).length
              }
            </div>
          </CardContent>
        </Card>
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
                <SelectItem value="PENDING">Aguardando</SelectItem>
                <SelectItem value="IN_TRANSIT">Em Rota</SelectItem>
                <SelectItem value="DELIVERED">Entregues</SelectItem>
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
          ) : deliveries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma entrega encontrada
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden lg:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pedido</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Endereço</TableHead>
                      <TableHead>Itens</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deliveries.map((delivery) => (
                      <TableRow key={delivery.id}>
                        <TableCell className="font-medium">
                          #{delivery.sale.saleNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p>{delivery.customer.name}</p>
                            {delivery.customer.phone && (
                              <p className="text-sm text-muted-foreground">
                                {delivery.customer.phone}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {delivery.address}
                        </TableCell>
                        <TableCell>
                          {delivery.sale.items.reduce((acc, i) => acc + i.quantity, 0)} itens
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusVariants[delivery.status]}>
                            {statusLabels[delivery.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(delivery.createdAt)}</TableCell>
                        <TableCell>
                          {delivery.status !== "DELIVERED" &&
                            delivery.status !== "CANCELLED" && (
                              <Select
                                value={delivery.status}
                                onValueChange={(value) =>
                                  updateStatus(delivery.id, value)
                                }
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="PENDING">Aguardando</SelectItem>
                                  <SelectItem value="IN_TRANSIT">Em Rota</SelectItem>
                                  <SelectItem value="DELIVERED">Entregue</SelectItem>
                                  <SelectItem value="CANCELLED">Cancelar</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile card list */}
              <div className="lg:hidden divide-y">
                {deliveries.map((delivery) => (
                  <div key={delivery.id} className="p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">#{delivery.sale.saleNumber}</span>
                          <Badge variant={statusVariants[delivery.status]} className="text-[10px]">
                            {statusLabels[delivery.status]}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {delivery.customer.name}{delivery.customer.phone && ` - ${delivery.customer.phone}`}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {delivery.sale.items.reduce((acc, i) => acc + i.quantity, 0)} itens
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{delivery.address}</p>
                    {delivery.status !== "DELIVERED" &&
                      delivery.status !== "CANCELLED" && (
                        <Select
                          value={delivery.status}
                          onValueChange={(value) => updateStatus(delivery.id, value)}
                        >
                          <SelectTrigger className="w-full h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">Aguardando</SelectItem>
                            <SelectItem value="IN_TRANSIT">Em Rota</SelectItem>
                            <SelectItem value="DELIVERED">Entregue</SelectItem>
                            <SelectItem value="CANCELLED">Cancelar</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
