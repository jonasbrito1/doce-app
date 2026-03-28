import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const saleItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
})

const saleSchema = z.object({
  customerId: z.string().optional(),
  items: z.array(saleItemSchema).min(1, "Adicione pelo menos um item"),
  paymentMethod: z.enum(["CASH", "CREDIT_CARD", "DEBIT_CARD", "PIX", "TRANSFER"]).optional(),
  discount: z.number().min(0).default(0),
  notes: z.string().optional(),
  createDelivery: z.boolean().default(false),
  deliveryAddress: z.string().optional(),
})

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const customerId = searchParams.get("customerId")

    const sales = await prisma.sale.findMany({
      where: {
        AND: [
          status ? { status: status as "PENDING" | "PAID" | "CANCELLED" } : {},
          customerId ? { customerId } : {},
        ],
      },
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
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(sales)
  } catch (error) {
    console.error("Erro ao buscar vendas:", error)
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
    const data = saleSchema.parse(body)

    const subtotal = data.items.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0
    )
    const total = subtotal - data.discount

    const sale = await prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          customerId: data.customerId || null,
          subtotal,
          discount: data.discount,
          total,
          paymentMethod: data.paymentMethod,
          notes: data.notes,
          userId: session.user.id,
          status: data.paymentMethod ? "PAID" : "PENDING",
          paidAt: data.paymentMethod ? new Date() : null,
          items: {
            create: data.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.unitPrice * item.quantity,
            })),
          },
        },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      })

      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "EXIT",
            quantity: item.quantity,
            reason: `Venda #${newSale.saleNumber}`,
          },
        })
      }

      if (data.paymentMethod) {
        await tx.financialTransaction.create({
          data: {
            type: "INCOME",
            amount: total,
            description: `Venda #${newSale.saleNumber}`,
            saleId: newSale.id,
          },
        })
      }

      if (data.createDelivery && data.customerId && data.deliveryAddress) {
        await tx.delivery.create({
          data: {
            saleId: newSale.id,
            customerId: data.customerId,
            address: data.deliveryAddress,
            status: "PENDING",
          },
        })
      }

      return newSale
    })

    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error("Erro ao criar venda:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
