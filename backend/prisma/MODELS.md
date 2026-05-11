# Data models

In this project **models are defined in Prisma**, not in a separate `models/` folder.

- **Schema:** `prisma/schema.prisma` — defines tables, enums, and relations.
- **Usage:** After `prisma generate`, use `prisma.user`, `prisma.product`, etc. in controllers.

So the "model layer" is the Prisma schema; no extra model files are needed unless you add custom query helpers.
