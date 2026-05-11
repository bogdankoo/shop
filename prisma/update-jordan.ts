import { createPrismaForScripts } from "./prisma-scripts";

const prisma = createPrismaForScripts();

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
