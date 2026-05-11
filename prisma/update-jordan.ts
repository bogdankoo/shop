import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.product.updateMany({
    where: { title: "Jordan 1 Retro High OG" },
    data: {
      image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&auto=format&fit=crop",
    },
  });
  console.log("✅ Jordan image updated");
}

main().finally(() => prisma.$disconnect());
