-- CreateEnum
CREATE TYPE "ShareScope" AS ENUM ('user', 'group', 'everyone');

-- CreateTable
CREATE TABLE "entry_shares" (
    "id" SERIAL NOT NULL,
    "entry_id" INTEGER NOT NULL,
    "scope" "ShareScope" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entry_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entry_share_recipients" (
    "share_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "entry_share_recipients_pkey" PRIMARY KEY ("share_id","user_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entry_shares_entry_id_key" ON "entry_shares"("entry_id");

-- CreateIndex
CREATE INDEX "entry_share_recipients_user_id_idx" ON "entry_share_recipients"("user_id");

-- AddForeignKey
ALTER TABLE "entry_shares" ADD CONSTRAINT "entry_shares_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_share_recipients" ADD CONSTRAINT "entry_share_recipients_share_id_fkey" FOREIGN KEY ("share_id") REFERENCES "entry_shares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_share_recipients" ADD CONSTRAINT "entry_share_recipients_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
