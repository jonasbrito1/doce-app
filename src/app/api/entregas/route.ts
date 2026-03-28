import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    const deliveries = await prisma.delivery.findMany({
      where: status ? { status: status as "PENDING" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" } : {},
      include: {
        sale: {
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        },
        customer: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(deliveries)
  } catch (error) {
    console.error("Erro ao buscar entregas:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
