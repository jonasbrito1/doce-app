import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const stockAdjustmentSchema = z.object({
  productId: z.string(),
  type: z.enum(["ENTRY", "EXIT", "ADJUSTMENT"]),
  quantity: z.number().int().positive(),
  reason: z.string().optional(),
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const products = await prisma.product.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        minStock: true,
        category: {
          select: { name: true },
        },
        stockMovements: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
      orderBy: { name: "asc" },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error("Erro ao buscar estoque:", error)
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
    const data = stockAdjustmentSchema.parse(body)

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: data.productId },
      })

      if (!product) {
        throw new Error("Produto não encontrado")
      }

      let newStock = product.stock
      if (data.type === "ENTRY") {
        newStock += data.quantity
      } else if (data.type === "EXIT") {
        newStock -= data.quantity
        if (newStock < 0) {
          throw new Error("Estoque insuficiente")
        }
      } else {
        newStock = data.quantity
      }

      await tx.product.update({
        where: { id: data.productId },
        data: { stock: newStock },
      })

      const movement = await tx.stockMovement.create({
        data: {
          productId: data.productId,
          type: data.type,
          quantity: data.type === "ADJUSTMENT" ? newStock - product.stock : data.quantity,
          reason: data.reason,
        },
      })

      return movement
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error("Erro ao ajustar estoque:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
