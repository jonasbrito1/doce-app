import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const purchaseItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
})

const purchaseSchema = z.object({
  supplierId: z.string(),
  items: z.array(purchaseItemSchema).min(1),
  notes: z.string().optional(),
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const purchases = await prisma.purchase.findMany({
      include: {
        supplier: true,
        items: true,
        user: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(purchases)
  } catch (error) {
    console.error("Erro ao buscar compras:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const data = purchaseSchema.parse(body)

    const total = data.items.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0
    )

    const purchase = await prisma.$transaction(async (tx) => {
      const newPurchase = await tx.purchase.create({
        data: {
          supplierId: data.supplierId,
          total,
          notes: data.notes,
          userId: session.user.id,
          status: "COMPLETED",
          items: {
            create: data.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.unitPrice * item.quantity,
            })),
          },
        },
        include: {
          supplier: true,
          items: true,
        },
      })

      await tx.financialTransaction.create({
        data: {
          type: "EXPENSE",
          amount: total,
          description: `Compra - ${newPurchase.supplier.name}`,
          purchaseId: newPurchase.id,
        },
      })

      return newPurchase
    })

    return NextResponse.json(purchase, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error("Erro ao criar compra:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
