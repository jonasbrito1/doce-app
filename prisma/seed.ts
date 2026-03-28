import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import bcrypt from "bcryptjs"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding database...")

  // Criar usuário admin
  const hashedPassword = await bcrypt.hash("123456", 10)
  const admin = await prisma.user.upsert({
    where: { email: "admin@doceapp.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@doceapp.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  })
  console.log("Created admin user:", admin.email)

  // Criar categorias
  const categorias = await Promise.all([
    prisma.category.upsert({
      where: { name: "Bolos" },
      update: {},
      create: { name: "Bolos", description: "Bolos de aniversário e festas" },
    }),
    prisma.category.upsert({
      where: { name: "Doces Finos" },
      update: {},
      create: { name: "Doces Finos", description: "Doces para festas e eventos" },
    }),
    prisma.category.upsert({
      where: { name: "Brigadeiros" },
      update: {},
      create: { name: "Brigadeiros", description: "Brigadeiros gourmet" },
    }),
    prisma.category.upsert({
      where: { name: "Tortas" },
      update: {},
      create: { name: "Tortas", description: "Tortas doces e salgadas" },
    }),
  ])
  console.log("Created categories:", categorias.length)

  // Criar produtos
  const produtos = [
    { name: "Bolo de Chocolate", sku: "BOLO001", costPrice: 45, salePrice: 89.90, stock: 5, minStock: 2, categoryId: categorias[0].id },
    { name: "Bolo de Morango", sku: "BOLO002", costPrice: 50, salePrice: 99.90, stock: 3, minStock: 2, categoryId: categorias[0].id },
    { name: "Bolo Red Velvet", sku: "BOLO003", costPrice: 55, salePrice: 119.90, stock: 2, minStock: 2, categoryId: categorias[0].id },
    { name: "Bem Casado", sku: "DOCE001", costPrice: 2.5, salePrice: 5.90, stock: 100, minStock: 20, categoryId: categorias[1].id },
    { name: "Brigadeiro Tradicional", sku: "BRIG001", costPrice: 1.5, salePrice: 3.50, stock: 150, minStock: 30, categoryId: categorias[2].id },
    { name: "Brigadeiro Gourmet", sku: "BRIG002", costPrice: 2.5, salePrice: 5.00, stock: 100, minStock: 20, categoryId: categorias[2].id },
    { name: "Torta de Limão", sku: "TORT001", costPrice: 35, salePrice: 69.90, stock: 4, minStock: 2, categoryId: categorias[3].id },
    { name: "Torta Holandesa", sku: "TORT002", costPrice: 40, salePrice: 79.90, stock: 3, minStock: 2, categoryId: categorias[3].id },
  ]

  for (const produto of produtos) {
    await prisma.product.upsert({
      where: { sku: produto.sku },
      update: {},
      create: produto,
    })
  }
  console.log("Created products:", produtos.length)

  // Criar clientes
  const clientes = [
    { name: "Maria Silva", email: "maria@email.com", phone: "(11) 99999-1111", cpfCnpj: "111.111.111-11", address: "Rua das Flores, 123", city: "São Paulo", state: "SP" },
    { name: "João Santos", email: "joao@email.com", phone: "(11) 99999-2222", cpfCnpj: "222.222.222-22", address: "Av. Brasil, 456", city: "São Paulo", state: "SP" },
    { name: "Ana Oliveira", email: "ana@email.com", phone: "(11) 99999-3333", cpfCnpj: "333.333.333-33", address: "Rua Augusta, 789", city: "São Paulo", state: "SP" },
  ]

  for (const cliente of clientes) {
    await prisma.customer.upsert({
      where: { cpfCnpj: cliente.cpfCnpj },
      update: {},
      create: cliente,
    })
  }
  console.log("Created customers:", clientes.length)

  // Criar fornecedores
  const fornecedores = [
    { name: "Distribuidora de Chocolates", email: "contato@distchocolates.com", phone: "(11) 3333-1111", cnpj: "11.111.111/0001-11" },
    { name: "Laticínios São Paulo", email: "vendas@latsp.com", phone: "(11) 3333-2222", cnpj: "22.222.222/0001-22" },
    { name: "Embalagens Premium", email: "comercial@embpremium.com", phone: "(11) 3333-3333", cnpj: "33.333.333/0001-33" },
  ]

  for (const fornecedor of fornecedores) {
    await prisma.supplier.upsert({
      where: { cnpj: fornecedor.cnpj },
      update: {},
      create: fornecedor,
    })
  }
  console.log("Created suppliers:", fornecedores.length)

  console.log("Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
