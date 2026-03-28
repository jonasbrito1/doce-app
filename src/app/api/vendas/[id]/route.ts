import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateSaleSchema = z.object({
  status: z.enum(["PENDING", "PAID", "CANCELLED"]).optional(),
  paymentMethod: z.enum(["CASH", "CREDIT_CARD", "DEBIT_CARD", "PIX", "TRANSFER"]).optional(),
})

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { id } = await params

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            name: true,
          },
        },
        delivery: true,
      },
    })

    if (!sale) {
      return NextResponse.json(
        { error: "Venda não encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json(sale)
  } catch (error) {
    console.error("Erro ao buscar venda:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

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
    const data = updateSaleSchema.parse(body)

    const existingSale = await prisma.sale.findUnique({
      where: { id },
      include: { items: true },
    })

    if (!existingSale) {
      return NextResponse.json(
        { error: "Venda não encontrada" },
        { status: 404 }
      )
    }

    const sale = await prisma.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = {}

      if (data.status) {
        updateData.status = data.status

        if (data.status === "PAID" && existingSale.status !== "PAID") {
          updateData.paidAt = new Date()
          updateData.paymentMethod = data.paymentMethod

          await tx.financialTransaction.create({
            data: {
              type: "INCOME",
              amount: existingSale.total,
              description: `Venda #${existingSale.saleNumber}`,
              saleId: existingSale.id,
            },
          })
        }

        if (data.status === "CANCELLED" && existingSale.status !== "CANCELLED") {
          for (const item of existingSale.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: {
                stock: {
                  increment: item.quantity,
                },
              },
            })

            await tx.stockMovement.create({
              data: {
                productId: item.productId,
                type: "ENTRY",
                quantity: item.quantity,
                reason: `Cancelamento Venda #${existingSale.saleNumber}`,
              },
            })
          }
        }
      }

      return tx.sale.update({
        where: { id },
        data: updateData,
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      })
    })

    return NextResponse.json(sale)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error("Erro ao atualizar venda:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
