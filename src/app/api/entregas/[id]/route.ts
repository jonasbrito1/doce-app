import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateDeliverySchema = z.object({
  status: z.enum(["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"]),
})

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = updateDeliverySchema.parse(body)

    const delivery = await prisma.delivery.update({
      where: { id },
      data: {
        status: data.status,
        deliveredAt: data.status === "DELIVERED" ? new Date() : undefined,
      },
    })

    return NextResponse.json(delivery)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error("Erro ao atualizar entrega:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
