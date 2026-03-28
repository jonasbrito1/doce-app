import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())

    const [
      salesToday,
      salesWeek,
      salesMonth,
      pendingDeliveries,
      lowStockProducts,
      recentSales,
      monthlySales,
    ] = await Promise.all([
      prisma.sale.aggregate({
        where: {
          createdAt: { gte: today },
          status: "PAID",
        },
        _sum: { total: true },
        _count: true,
      }),
      prisma.sale.aggregate({
        where: {
          createdAt: { gte: startOfWeek },
          status: "PAID",
        },
        _sum: { total: true },
      }),
      prisma.sale.aggregate({
        where: {
          createdAt: { gte: startOfMonth },
          status: "PAID",
        },
        _sum: { total: true },
      }),
      prisma.delivery.count({
        where: {
          status: { in: ["PENDING", "IN_TRANSIT"] },
        },
      }),
      prisma.product.findMany({
        where: { active: true },
        select: { stock: true, minStock: true },
      }).then(products => products.filter(p => p.stock <= p.minStock).length),
      prisma.sale.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true } },
          items: { select: { quantity: true } },
        },
      }),
      prisma.sale.findMany({
        where: { status: "PAID", createdAt: { gte: startOfMonth } },
        select: { createdAt: true, total: true },
        orderBy: { createdAt: "asc" },
      }),
    ])

    // Agrupar vendas por dia para o gráfico
    const revenueByDay = monthlySales.reduce<Record<string, number>>((acc, sale) => {
      const dateKey = sale.createdAt.toISOString().split("T")[0]
      acc[dateKey] = (acc[dateKey] || 0) + Number(sale.total)
      return acc
    }, {})

    const revenueByDayArray = Object.entries(revenueByDay).map(([date, total]) => ({
      date,
      total,
    }))

    return NextResponse.json({
      salesToday: {
        total: salesToday._sum.total || 0,
        count: salesToday._count,
      },
      salesWeek: salesWeek._sum.total || 0,
      salesMonth: salesMonth._sum.total || 0,
      pendingDeliveries,
      lowStockProducts,
      recentSales,
      revenueByDay: revenueByDayArray,
    })
  } catch (error) {
    console.error("Erro ao buscar dados do dashboard:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
